"""課問 KeWen Lite — 本機伺服器（只用 Python 標準函式庫，不需要 pip install）。

    python server.py            只有這台電腦能用（預設）
    python server.py --lan      同一個 Wi-Fi 的手機／同學電腦也能連
"""
import argparse
import csv
import hashlib
import io
import json
import mimetypes
import os
import secrets
import socket
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

import analytics
import db

STATIC = os.path.join(db.BASE_DIR, "static")
PAGES = os.path.join(db.DATA_DIR, "pages")
EXAM_IMG = os.path.join(db.DATA_DIR, "exams")
DEFAULT_TEACHER_PW = "teacher"

LOCK = threading.Lock()
CON = None
INDEX = None


def hash_pw(pw, salt=None):
    salt = salt or secrets.token_hex(8)
    return salt + "$" + hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 120_000).hex()


def check_pw(pw, stored):
    salt = stored.split("$", 1)[0]
    return secrets.compare_digest(hash_pw(pw, salt), stored)


def setup():
    global CON, INDEX
    if not os.path.exists(db.DB_PATH):
        sys.exit("找不到 data/kewen.db，請先執行「匯入講義.bat」。")
    CON = db.connect()
    if not CON.execute("SELECT 1 FROM settings WHERE key='teacher_pw'").fetchone():
        with CON:
            CON.execute("INSERT INTO settings VALUES ('teacher_pw', ?)", (hash_pw(DEFAULT_TEACHER_PW),))
            CON.execute("INSERT INTO settings VALUES ('teacher_pw_default', '1')")
    INDEX = analytics.SearchIndex(CON)


def rows(sql, args=()):
    return [dict(r) for r in CON.execute(sql, args).fetchall()]


def exam_rows(where="", args=()):
    """考題 + 所有相關主題 + 相似題（本課程考題 ↔ 題庫／講義題）。"""
    data = rows(f"""SELECT e.*, {db.EXAM_KEY} AS key, c.title AS chapter, t.name AS topic, p.page_no, p.text_quality
                    FROM exam_questions e LEFT JOIN chapters c ON c.id=e.chapter_id
                    LEFT JOIN topics t ON t.id=e.topic_id LEFT JOIN pages p ON p.id=e.page_id {where}
                    ORDER BY CASE e.source WHEN 'course' THEN 0 WHEN 'slides' THEN 1 ELSE 2 END,
                             e.year_roc DESC, e.exam_title, CAST(e.question_no AS INTEGER), e.id""", args)
    ids = [d["id"] for d in data]
    if not ids:
        return data
    marks = ",".join("?" * len(ids))
    tmap = {}
    for r in CON.execute(f"""SELECT x.exam_id, t.id, t.name, t.chapter_id FROM exam_topics x JOIN topics t ON t.id=x.topic_id
                             WHERE x.exam_id IN ({marks}) ORDER BY x.is_primary DESC""", ids):
        tmap.setdefault(r[0], []).append({"id": r[1], "name": r[2], "chapter_id": r[3]})
    lmap = {}
    for r in CON.execute(f"""SELECT l.a, l.b, l.score, e.source, e.exam_title, e.question_no, e.label FROM exam_links l
                             JOIN exam_questions e ON e.id = CASE WHEN l.a IN ({marks}) THEN l.b ELSE l.a END
                             WHERE l.a IN ({marks}) OR l.b IN ({marks}) ORDER BY l.score DESC""", ids * 3):
        a, b = r[0], r[1]
        for me, other in ((a, b), (b, a)):
            if me in ids:
                lmap.setdefault(me, []).append({"id": other, "score": r[2], "source": r[3],
                                                "title": r[4], "no": r[5], "label": r[6]})
    for d in data:
        d["topics"] = tmap.get(d["id"], [])
        d["links"] = [l for l in lmap.get(d["id"], []) if l["id"] != d["id"]]
    return data


class Handler(BaseHTTPRequestHandler):
    server_version = "KeWenLite/2.0"

    def log_message(self, fmt, *args):  # 安靜一點
        pass

    # ---------- 工具 ----------
    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path, cache=False):
        if not os.path.isfile(path):
            return self.send_error(404)
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype.endswith("javascript"):
            ctype += "; charset=utf-8"
        with open(path, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "max-age=86400" if cache else "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if not n:
            return {}
        try:
            return json.loads(self.rfile.read(n).decode("utf-8"))
        except ValueError:
            return {}

    def user(self):
        tok = self.headers.get("X-Token") or parse_qs(urlparse(self.path).query).get("token", [None])[0]
        if not tok:
            return None
        r = CON.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?", (tok,)).fetchone()
        return dict(r) if r else None

    # ---------- 路由 ----------
    def do_GET(self):
        url = urlparse(self.path)
        path, qs = unquote(url.path), parse_qs(url.query)
        if path == "/" or path == "/index.html":
            return self.send_file(os.path.join(STATIC, "index.html"))
        if path.startswith("/static/"):
            return self.send_file(os.path.join(STATIC, os.path.basename(path)))
        if path.startswith("/pages/"):
            return self.send_file(os.path.join(PAGES, os.path.basename(path)), cache=True)
        if path.startswith("/exams/"):
            return self.send_file(os.path.join(EXAM_IMG, os.path.basename(path)), cache=True)
        if not path.startswith("/api/"):
            return self.send_error(404)
        with LOCK:
            return self.api_get(path, qs)

    def do_POST(self):
        path = urlparse(self.path).path
        data = self.body()
        with LOCK:
            return self.api_post(path, data)

    def api_get(self, path, qs):
        u = self.user()
        if path == "/api/me":
            if not u:
                return self.send_json({"user": None})
            extra = {}
            if u["role"] == "teacher":
                extra["default_pw"] = bool(CON.execute(
                    "SELECT 1 FROM settings WHERE key='teacher_pw_default'").fetchone())
            return self.send_json({"user": {k: u[k] for k in ("role", "student_no", "name")}, **extra})
        if not u:
            return self.send_json({"error": "請先登入"}, 401)

        if path == "/api/home":
            return self.send_json(analytics.student_home(CON, u["id"]))
        if path == "/api/attempts":
            return self.send_json({"attempts": dict(CON.execute(
                "SELECT exam_key, result FROM exam_attempts WHERE user_id=?", (u["id"],)).fetchall())})
        if path == "/api/chapters":
            data = rows("""SELECT c.*,
                (SELECT COUNT(*) FROM pages p WHERE p.chapter_id=c.id AND p.duplicate_of IS NULL) AS pages,
                (SELECT COUNT(DISTINCT x.exam_id) FROM exam_topics x JOIN topics t ON t.id=x.topic_id
                   JOIN exam_questions e ON e.id=x.exam_id WHERE t.chapter_id=c.id AND e.source='course') AS course_exams,
                (SELECT COUNT(DISTINCT x.exam_id) FROM exam_topics x JOIN topics t ON t.id=x.topic_id
                   JOIN exam_questions e ON e.id=x.exam_id WHERE t.chapter_id=c.id AND e.source<>'course') AS grad_exams,
                (SELECT COUNT(*) FROM topics t WHERE t.chapter_id=c.id) AS topics,
                (SELECT COUNT(DISTINCT e.page_id) FROM events e JOIN pages p ON p.id=e.page_id
                   WHERE e.user_id=? AND e.type='view' AND p.chapter_id=c.id) AS seen
                FROM chapters c ORDER BY c.id""", (u["id"],))
            return self.send_json({"chapters": data, "crowd": analytics.crowd_stuck(CON),
                                   "k": analytics.K_ANON})
        if path.startswith("/api/chapter/"):
            cid = int(path.rsplit("/", 1)[1])
            ch = rows("SELECT * FROM chapters WHERE id=?", (cid,))
            if not ch:
                return self.send_json({"error": "沒有這一章"}, 404)
            topics = rows("""SELECT t.*,
                (SELECT COUNT(*) FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id WHERE x.topic_id=t.id AND e.source='course') AS course_exams,
                (SELECT COUNT(*) FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id WHERE x.topic_id=t.id AND e.source<>'course') AS grad_exams
                FROM topics t WHERE chapter_id=? ORDER BY seq""", (cid,))
            kp = rows("""SELECT k.* FROM key_points k JOIN topics t ON t.id=k.topic_id
                         WHERE t.chapter_id=? ORDER BY k.source DESC, k.id""", (cid,))
            for t in topics:
                t["points"] = [k for k in kp if k["topic_id"] == t["id"]]
            pages = rows("""SELECT id, page_no, topic_id, title, kind, text_quality, image FROM pages
                            WHERE chapter_id=? AND duplicate_of IS NULL ORDER BY page_no""", (cid,))
            mine = {r["page_id"]: r for r in rows(
                """SELECT page_id, MAX(type='stuck') AS stuck, MAX(type='understood') AS understood,
                          MAX(type='view') AS seen
                   FROM events WHERE user_id=? AND page_id BETWEEN ? AND ? GROUP BY page_id""",
                (u["id"], cid * 1000, cid * 1000 + 999))}
            for p in pages:
                m = mine.get(p["id"], {})
                p["seen"], p["stuck"], p["understood"] = bool(m.get("seen")), bool(m.get("stuck")), bool(m.get("understood"))
            exams = exam_rows("WHERE e.id IN (SELECT x.exam_id FROM exam_topics x JOIN topics t ON t.id=x.topic_id WHERE t.chapter_id=?)", (cid,))
            return self.send_json({"chapter": ch[0], "topics": topics, "pages": pages, "exams": exams})
        if path.startswith("/api/page/"):
            pid = int(path.rsplit("/", 1)[1])
            return self.send_json({"page": (rows("SELECT id, chapter_id, page_no, title, kind, text_clean, text_quality, image FROM pages WHERE id=?", (pid,)) or [None])[0]})
        if path.startswith("/api/exam/"):
            eid = int(path.rsplit("/", 1)[1])
            return self.send_json({"exam": (exam_rows("WHERE e.id=?", (eid,)) or [None])[0]})
        if path == "/api/exams":
            return self.send_json({"exams": exam_rows()})
        if path == "/api/search":
            q = (qs.get("q") or [""])[0][:100]
            res = INDEX.search(q)
            if q.strip() and u["role"] == "student":
                with CON:
                    CON.execute("INSERT INTO events(user_id,type,query,hits) VALUES (?,?,?,?)",
                                (u["id"], "search", q.strip(), len(res)))
            return self.send_json({"results": res})

        # ----- 教師 -----
        if u["role"] != "teacher":
            return self.send_json({"error": "只有老師可以看"}, 403)
        days = (qs.get("days") or [""])[0]
        days = int(days) if days.isdigit() and int(days) > 0 else None
        if path == "/api/t/dashboard":
            return self.send_json({
                "days": days,
                "overview": analytics.overview(CON, days),
                "chapters": analytics.chapter_table(CON, days),
                "topics": analytics.topic_table(CON, days),
                "pages": analytics.page_table(CON, days)[:20],
                "searches": analytics.search_table(CON, days=days),
                "tips": analytics.suggestions(CON, days),
                "exam_opens": analytics.exam_open_table(CON, days=days),
                "hard_exams": analytics.practice_table(CON, days=days),
                "long_dwell": analytics.LONG_DWELL,
            })
        if path.startswith("/api/t/topic/"):
            d = analytics.topic_detail(CON, int(path.rsplit("/", 1)[1]), days)
            return self.send_json(d or {"error": "沒有這個主題"}, 200 if d else 404)
        if path == "/api/t/students":
            return self.send_json({"students": analytics.student_table(CON, days)})
        if path == "/api/t/export.csv":
            buf = io.StringIO()
            w = csv.writer(buf)
            w.writerow(["章", "主題", "看過人數", "看不懂人數", "久停人數", "看不懂次數", "總分鐘", "平均分鐘",
                        "練習自評會", "練習自評不會", "本課程考過", "卡關指數"])
            for t in analytics.topic_table(CON, days):
                w.writerow([t["chapter"], t["name"], t["viewers"], t["stuck_users"], t["long_users"],
                            t["stuck_clicks"], t["minutes"], t["avg_minutes"], t["practice_know"],
                            t["practice_dont_know"], t["exams"], t["index"]])
            data = ("﻿" + buf.getvalue()).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", "attachment; filename*=UTF-8''%E5%8D%A1%E9%97%9C%E5%88%86%E6%9E%90.csv")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            return self.wfile.write(data)
        return self.send_json({"error": "not found"}, 404)

    def api_post(self, path, d):
        if path == "/api/login":
            role = d.get("role")
            if role == "student":
                no = (d.get("student_no") or "").strip()[:20]
                if not no:
                    return self.send_json({"error": "請輸入學號"}, 400)
                name = (d.get("name") or "").strip()[:20] or None
                with CON:
                    CON.execute("INSERT OR IGNORE INTO users(role, student_no, name) VALUES ('student',?,?)", (no, name))
                    if name:
                        CON.execute("UPDATE users SET name=? WHERE student_no=?", (name, no))
                r = CON.execute("SELECT * FROM users WHERE student_no=?", (no,)).fetchone()
                if r["role"] != "student":
                    return self.send_json({"error": "這個帳號不是學生"}, 400)
            elif role == "teacher":
                stored = CON.execute("SELECT value FROM settings WHERE key='teacher_pw'").fetchone()[0]
                if not check_pw(d.get("password") or "", stored):
                    return self.send_json({"error": "密碼錯誤"}, 401)
                with CON:
                    CON.execute("INSERT OR IGNORE INTO users(role, student_no, name) VALUES ('teacher','__teacher__','老師')")
                r = CON.execute("SELECT * FROM users WHERE student_no='__teacher__'").fetchone()
            else:
                return self.send_json({"error": "role?"}, 400)
            tok = secrets.token_urlsafe(24)
            with CON:
                CON.execute("INSERT INTO sessions(token, user_id) VALUES (?,?)", (tok, r["id"]))
            return self.send_json({"token": tok, "role": r["role"]})

        u = self.user()
        if not u:
            return self.send_json({"error": "請先登入"}, 401)
        if path == "/api/logout":
            with CON:
                CON.execute("DELETE FROM sessions WHERE token=?", (self.headers.get("X-Token"),))
            return self.send_json({"ok": True})
        if path == "/api/attempt":
            if u["role"] != "student":
                return self.send_json({"ok": True, "ignored": "teacher"})
            key, result = str(d.get("key") or "")[:200], d.get("result")
            if not key or result not in ("know", "dont_know", "clear"):
                return self.send_json({"error": "參數錯誤"}, 400)
            with CON:
                if result == "clear":
                    CON.execute("DELETE FROM exam_attempts WHERE user_id=? AND exam_key=?", (u["id"], key))
                else:
                    CON.execute("INSERT OR REPLACE INTO exam_attempts(user_id, exam_key, result, created_at) "
                                "VALUES (?,?,?,datetime('now','localtime'))", (u["id"], key, result))
            return self.send_json({"ok": True})
        if path == "/api/events":
            if u["role"] != "student":
                return self.send_json({"ok": True, "ignored": "teacher"})
            ok_types = {"view", "dwell", "stuck", "understood", "unstuck", "exam_open"}
            with CON:
                for e in (d.get("events") or [])[:200]:
                    t = e.get("type")
                    if t not in ok_types:
                        continue
                    pid = e.get("page_id")
                    pid = int(pid) if isinstance(pid, (int, float, str)) and str(pid).isdigit() else None
                    if t == "unstuck":   # 取消「看不懂」
                        CON.execute("DELETE FROM events WHERE user_id=? AND page_id=? AND type='stuck'", (u["id"], pid))
                        continue
                    secs = e.get("seconds")
                    secs = max(0.0, min(float(secs), 600.0)) if isinstance(secs, (int, float)) else None
                    if t == "dwell" and (not secs or secs < 2):
                        continue
                    if t in ("stuck", "understood") and CON.execute(
                            "SELECT 1 FROM events WHERE user_id=? AND page_id=? AND type=?", (u["id"], pid, t)).fetchone():
                        continue
                    if t == "understood":
                        CON.execute("DELETE FROM events WHERE user_id=? AND page_id=? AND type='stuck'", (u["id"], pid))
                    CON.execute("INSERT INTO events(user_id,type,page_id,exam_id,seconds) VALUES (?,?,?,?,?)",
                                (u["id"], t, pid, e.get("exam_id"), secs))
            return self.send_json({"ok": True})

        if u["role"] != "teacher":
            return self.send_json({"error": "只有老師可以操作"}, 403)
        if path == "/api/t/keypoint":
            if d.get("delete"):
                with CON:
                    CON.execute("DELETE FROM key_points WHERE id=?", (int(d["delete"]),))
            else:
                text = (d.get("content") or "").strip()
                if not text or not d.get("topic_id"):
                    return self.send_json({"error": "內容不能空白"}, 400)
                with CON:
                    CON.execute("INSERT INTO key_points(topic_id, content, source) VALUES (?,?, 'teacher')",
                                (int(d["topic_id"]), text[:500]))
            return self.send_json({"ok": True})
        if path == "/api/t/password":
            new = d.get("new") or ""
            if len(new) < 6:
                return self.send_json({"error": "新密碼至少 6 個字元"}, 400)
            with CON:
                CON.execute("UPDATE settings SET value=? WHERE key='teacher_pw'", (hash_pw(new),))
                CON.execute("DELETE FROM settings WHERE key='teacher_pw_default'")
            return self.send_json({"ok": True})
        if path == "/api/t/demo":
            if d.get("clear"):
                analytics.clear_demo(CON)
            else:
                analytics.make_demo(CON)
            return self.send_json({"ok": True})
        return self.send_json({"error": "not found"}, 404)


def lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return "127.0.0.1"


def main():
    env_port = os.environ.get("PORT")
    default_port = int(env_port) if env_port and env_port.isdigit() else 8765
    is_cloud = bool(env_port and env_port.isdigit())

    ap = argparse.ArgumentParser()
    ap.add_argument("--lan", action="store_true", help="讓同一個網路的其他裝置連線")
    ap.add_argument("--port", type=int, default=default_port)
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()

    setup()
    host = "0.0.0.0" if (a.lan or is_cloud) else "127.0.0.1"
    port_candidates = [a.port] if is_cloud else range(a.port, a.port + 20)
    httpd = None
    for port in port_candidates:
        try:
            httpd = ThreadingHTTPServer((host, port), Handler)
            break
        except OSError:
            continue
    if not httpd:
        sys.exit("找不到可用的連接埠")

    url = f"http://127.0.0.1:{port}/"
    print("=" * 52)
    print("  課問 KeWen Lite 已啟動")
    print(f"  本機開啟：{url}")
    if a.lan or is_cloud:
        print(f"  同 Wi-Fi／外部連線：http://{lan_ip()}:{port}/")
    print("  關閉這個視窗就會停止")
    print("=" * 52)

    if not a.no_browser and not is_cloud:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()