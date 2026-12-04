"""學習行為分析：卡關指數、搜尋分析、同學匿名卡關榜。

卡關指數（0–100）＝ (按「看不懂」的人數 + 0.5 × 停留超過 LONG_DWELL 秒的人數) ÷ 看過的人數 ÷ 1.5 × 100
  - 用「人數」而不是「次數」：同一個人狂按不會灌高分數
  - 停留久不一定是卡住，所以只算半分
"""
import math
import random
from datetime import datetime, timedelta
from collections import Counter, defaultdict

from db import EXAM_KEY

LONG_DWELL = 90       # 秒
K_ANON = 3            # 學生端「大家卡在哪」至少要幾個人才顯示


def stuck_index(viewers, stuck_users, long_users):
    if not viewers:
        return 0.0
    return round(min(100.0, (stuck_users + 0.5 * long_users) / viewers / 1.5 * 100), 1)


def since(days, col="e.created_at"):
    """時間篩選：days=None 表示全部；否則只看最近 N 天。"""
    if not days:
        return ""
    return f" AND {col} >= datetime('now','localtime','-{int(days)} days')"


def _user_page_stats(con, include_demo=True, days=None):
    demo = ("" if include_demo else "AND u.is_demo = 0") + since(days)
    rows = con.execute(f"""
        SELECT e.user_id, e.page_id,
               SUM(e.type='view')                         AS views,
               SUM(CASE WHEN e.type='dwell' THEN e.seconds ELSE 0 END) AS dwell,
               SUM(e.type='stuck')                        AS stuck,
               SUM(e.type='understood')                   AS understood
        FROM events e JOIN users u ON u.id = e.user_id
        WHERE e.page_id IS NOT NULL AND u.role='student' {demo}
        GROUP BY e.user_id, e.page_id""").fetchall()
    return rows


def page_table(con, days=None, topic_id=None):
    pages = {r["id"]: dict(r) for r in con.execute(
        "SELECT p.id, p.chapter_id, p.page_no, p.title, p.topic_id, p.image, t.name AS topic "
        "FROM pages p LEFT JOIN topics t ON t.id=p.topic_id WHERE p.duplicate_of IS NULL"
        + (f" AND p.topic_id={int(topic_id)}" if topic_id else ""))}
    agg = defaultdict(lambda: {"viewers": 0, "views": 0, "dwell": 0.0, "stuck_users": 0, "long_users": 0})
    for r in _user_page_stats(con, days=days):
        if r["page_id"] not in pages:
            continue
        a = agg[r["page_id"]]
        a["viewers"] += 1
        a["views"] += r["views"] or 0
        a["dwell"] += r["dwell"] or 0
        a["stuck_users"] += 1 if r["stuck"] else 0
        a["long_users"] += 1 if (r["dwell"] or 0) >= LONG_DWELL else 0
    out = []
    for pid, a in agg.items():
        p = pages[pid]
        out.append({**p, **a,
                    "avg_dwell": round(a["dwell"] / a["viewers"], 1) if a["viewers"] else 0,
                    "index": stuck_index(a["viewers"], a["stuck_users"], a["long_users"])})
    out.sort(key=lambda x: (-x["index"], -x["viewers"]))
    return out


def topic_table(con, days=None):
    topics = {r["id"]: dict(r) for r in con.execute(
        "SELECT t.id, t.chapter_id, t.name, c.title AS chapter, "
        "(SELECT COUNT(*) FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id "
        " WHERE x.topic_id=t.id AND e.source='course') AS exams, "
        "(SELECT COUNT(*) FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id "
        " WHERE x.topic_id=t.id AND e.source<>'course') AS grad_exams, "
        "(SELECT COUNT(*) FROM pages p WHERE p.topic_id=t.id) AS pages "
        "FROM topics t JOIN chapters c ON c.id=t.chapter_id")}
    page_topic = dict(con.execute("SELECT id, topic_id FROM pages WHERE duplicate_of IS NULL").fetchall())
    per = defaultdict(lambda: defaultdict(lambda: {"views": 0, "dwell": 0.0, "stuck": 0, "long": False}))
    for r in _user_page_stats(con, days=days):
        tid = page_topic.get(r["page_id"])
        if not tid:
            continue
        u = per[tid][r["user_id"]]
        u["views"] += r["views"] or 0
        u["dwell"] += r["dwell"] or 0
        u["stuck"] += r["stuck"] or 0
        u["long"] = u["long"] or (r["dwell"] or 0) >= LONG_DWELL
    practice = practice_by_topic(con, days)
    out = []
    for tid, t in topics.items():
        users = per.get(tid, {})
        viewers = len(users)
        stuck_users = sum(1 for u in users.values() if u["stuck"])
        long_users = sum(1 for u in users.values() if u["long"])
        dwell = sum(u["dwell"] for u in users.values())
        pr = practice.get(tid, {"know": 0, "dont_know": 0})
        out.append({**t, "viewers": viewers, "stuck_users": stuck_users, "long_users": long_users,
                    "practice_know": pr["know"], "practice_dont_know": pr["dont_know"],
                    "stuck_clicks": sum(u["stuck"] for u in users.values()),
                    "minutes": round(dwell / 60, 1),
                    "avg_minutes": round(dwell / 60 / viewers, 1) if viewers else 0,
                    "index": stuck_index(viewers, stuck_users, long_users)})
    out.sort(key=lambda x: (-x["index"], -x["viewers"]))
    return out


def crowd_stuck(con, limit=5):
    """學生端：只顯示至少 K_ANON 人卡住的主題，不顯示任何個人資訊。"""
    rows = [t for t in topic_table(con) if t["stuck_users"] >= K_ANON]
    rows.sort(key=lambda t: -t["stuck_users"])
    return [{"topic_id": t["id"], "chapter_id": t["chapter_id"], "name": t["name"],
             "chapter": t["chapter"], "stuck_users": t["stuck_users"]} for t in rows[:limit]]


def practice_by_topic(con, days=None):
    """練習模式：每個主題有幾個人自評「會／不會」（一題考多個主題時都算）。"""
    out = defaultdict(lambda: {"know": 0, "dont_know": 0})
    for tid, result, n in con.execute(f"""
            SELECT x.topic_id, a.result, COUNT(DISTINCT a.user_id)
            FROM exam_attempts a JOIN exam_questions e ON {EXAM_KEY} = a.exam_key
            JOIN exam_topics x ON x.exam_id = e.id
            WHERE 1=1 {since(days, 'a.created_at')} GROUP BY x.topic_id, a.result"""):
        out[tid][result] = n
    return out


def overview(con, days=None):
    q = lambda sql: con.execute(sql).fetchone()[0] or 0  # noqa: E731
    w = since(days)
    return {
        "students": q(f"SELECT COUNT(DISTINCT e.user_id) FROM events e JOIN users u ON u.id=e.user_id WHERE u.role='student'{w}"),
        "minutes": round(q(f"SELECT SUM(seconds) FROM events e WHERE type='dwell'{w}") / 60, 1),
        "views": q(f"SELECT COUNT(*) FROM events e WHERE type='view'{w}"),
        "stuck": q(f"SELECT COUNT(*) FROM events e WHERE type='stuck'{w}"),
        "searches": q(f"SELECT COUNT(*) FROM events e WHERE type='search'{w}"),
        "practiced": q(f"SELECT COUNT(*) FROM exam_attempts a WHERE 1=1{since(days, 'a.created_at')}"),
        "dont_know": q(f"SELECT COUNT(*) FROM exam_attempts a WHERE result='dont_know'{since(days, 'a.created_at')}"),
        "demo_users": q("SELECT COUNT(*) FROM users WHERE is_demo=1"),
    }


def chapter_table(con, days=None):
    rows = con.execute(f"""
        SELECT c.id, c.title,
               COUNT(DISTINCT CASE WHEN e.type='view' THEN e.user_id END) AS viewers,
               ROUND(COALESCE(SUM(CASE WHEN e.type='dwell' THEN e.seconds END),0)/60.0, 1) AS minutes,
               COALESCE(SUM(e.type='stuck'),0) AS stuck,
               (SELECT COUNT(*) FROM exam_questions x WHERE x.chapter_id=c.id AND x.source='course') AS exams
        FROM chapters c
        LEFT JOIN pages p ON p.chapter_id=c.id
        LEFT JOIN events e ON e.page_id=p.id {since(days)}
        GROUP BY c.id ORDER BY c.id""").fetchall()
    return [dict(r) for r in rows]


def exam_open_table(con, limit=15, days=None):
    """學生最常點開的考題（可以看出大家在準備哪些題型）。"""
    return [dict(r) for r in con.execute(f"""
        SELECT q.id, q.exam_title, q.question_no, q.source, t.name AS topic,
               COUNT(*) AS opens, COUNT(DISTINCT e.user_id) AS students
        FROM events e JOIN exam_questions q ON q.id=e.exam_id LEFT JOIN topics t ON t.id=q.topic_id
        WHERE e.type='exam_open' {since(days)} GROUP BY q.id ORDER BY students DESC, opens DESC LIMIT ?""", (limit,))]


def practice_table(con, limit=15, days=None, topic_id=None):
    """練習模式：最多人自評「不會」的考題。"""
    topic = f"AND e.id IN (SELECT exam_id FROM exam_topics WHERE topic_id={int(topic_id)})" if topic_id else ""
    return [dict(r) for r in con.execute(f"""
        SELECT e.id, e.source, e.exam_title, e.question_no, e.label, t.name AS topic,
               SUM(a.result='dont_know') AS dont_know, SUM(a.result='know') AS know
        FROM exam_attempts a JOIN exam_questions e ON {EXAM_KEY} = a.exam_key
        LEFT JOIN topics t ON t.id = e.topic_id
        WHERE 1=1 {since(days, 'a.created_at')} {topic}
        GROUP BY e.id HAVING dont_know > 0 ORDER BY dont_know DESC, know ASC LIMIT ?""", (limit,))]


def search_table(con, limit=30, days=None):
    rows = con.execute(f"SELECT query, hits FROM events e WHERE type='search' AND query<>''{since(days)}").fetchall()
    cnt, zero = Counter(), Counter()
    for r in rows:
        k = r["query"].strip().lower()
        cnt[k] += 1
        if not r["hits"]:
            zero[k] += 1
    return {"top": cnt.most_common(limit), "no_result": zero.most_common(limit)}


def student_table(con, days=None):
    rows = con.execute(f"""
        SELECT u.student_no, u.name, u.is_demo,
               COUNT(DISTINCT CASE WHEN e.type='view' THEN e.page_id END) AS pages,
               ROUND(COALESCE(SUM(CASE WHEN e.type='dwell' THEN e.seconds END),0)/60.0,1) AS minutes,
               COALESCE(SUM(e.type='stuck'),0) AS stuck,
               (SELECT COUNT(*) FROM exam_attempts a WHERE a.user_id=u.id) AS practiced,
               (SELECT COUNT(*) FROM exam_attempts a WHERE a.user_id=u.id AND a.result='dont_know') AS dont_know,
               MAX(e.created_at) AS last_seen
        FROM users u LEFT JOIN events e ON e.user_id=u.id {since(days)}
        WHERE u.role='student' GROUP BY u.id ORDER BY minutes DESC""").fetchall()
    return [dict(r) for r in rows]


def topic_detail(con, topic_id, days=None):
    """老師點開一個主題：每頁的卡關狀況、這個主題的考題與練習結果。"""
    t = con.execute("SELECT t.*, c.title AS chapter FROM topics t JOIN chapters c ON c.id=t.chapter_id WHERE t.id=?",
                    (topic_id,)).fetchone()
    if not t:
        return None
    row = next((r for r in topic_table(con, days) if r["id"] == topic_id), {})
    pages = sorted(page_table(con, days, topic_id), key=lambda p: p["page_no"])
    return {"topic": {**dict(t), **row}, "pages": pages, "hard_exams": practice_table(con, 10, days, topic_id)}


def suggestions(con, days=None):
    """規則式教學建議（不需要 AI）。"""
    tips = []
    for t in topic_table(con, days)[:5]:
        if t["viewers"] < 3 or t["index"] < 20:
            continue
        s = f"「{t['name']}」卡關指數 {t['index']}：{t['stuck_users']}/{t['viewers']} 人按了看不懂"
        if t["practice_dont_know"]:
            s += f"，練習時 {t['practice_dont_know']} 人自評不會"
        if t["exams"]:
            s += f"；這個主題本課程考過 {t['exams']} 題，建議課堂上多帶一題例題"
        else:
            s += "；建議補充圖解或逐步範例"
        tips.append({"topic_id": t["id"], "chapter_id": t["chapter_id"], "text": s + "。"})
    for q, n in search_table(con, days=days)["no_result"][:3]:
        if n >= 2:
            tips.append({"topic_id": None, "text": f"有 {n} 次搜尋「{q}」找不到講義內容，可能是講義沒涵蓋或用詞不同。"})
    return tips


def student_home(con, user_id):
    """學生首頁：上次讀到哪、考前該讀的主題、各章進度。"""
    last = con.execute("""SELECT p.id, p.chapter_id, p.page_no, p.title, t.name AS topic, c.title AS chapter
                          FROM events e JOIN pages p ON p.id=e.page_id LEFT JOIN topics t ON t.id=p.topic_id
                          JOIN chapters c ON c.id=p.chapter_id
                          WHERE e.user_id=? AND e.type='view' ORDER BY e.id DESC LIMIT 1""", (user_id,)).fetchone()
    seen = defaultdict(int)
    for tid, n in con.execute("""SELECT p.topic_id, COUNT(DISTINCT p.id) FROM events e JOIN pages p ON p.id=e.page_id
                                 WHERE e.user_id=? AND e.type='view' GROUP BY p.topic_id""", (user_id,)):
        seen[tid] = n
    mine = defaultdict(lambda: {"know": 0, "dont_know": 0})
    for tid, result, n in con.execute(f"""
            SELECT x.topic_id, a.result, COUNT(*) FROM exam_attempts a
            JOIN exam_questions e ON {EXAM_KEY} = a.exam_key JOIN exam_topics x ON x.exam_id=e.id
            WHERE a.user_id=? GROUP BY x.topic_id, a.result""", (user_id,)):
        mine[tid][result] = n
    topics = [dict(r) for r in con.execute("""
        SELECT t.id, t.chapter_id, t.name, c.title AS chapter,
               (SELECT COUNT(*) FROM pages p WHERE p.topic_id=t.id) AS pages,
               (SELECT COUNT(*) FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id
                 WHERE x.topic_id=t.id AND e.source='course') AS exams
        FROM topics t JOIN chapters c ON c.id=t.chapter_id""")]
    focus = []
    for t in topics:
        if not t["exams"]:
            continue
        t["seen"] = seen.get(t["id"], 0)
        t["know"], t["dont_know"] = mine[t["id"]]["know"], mine[t["id"]]["dont_know"]
        read_done = t["pages"] == 0 or t["seen"] >= t["pages"] * 0.8
        practice_done = t["know"] >= t["exams"] and not t["dont_know"]
        t["status"] = "done" if read_done and practice_done else ("weak" if t["dont_know"] else ("todo" if not t["seen"] and not t["know"] else "doing"))
        focus.append(t)
    rank = {"weak": 0, "todo": 1, "doing": 2, "done": 3}
    focus.sort(key=lambda t: (rank[t["status"]], -t["exams"]))
    stats = con.execute("""SELECT
          (SELECT COUNT(DISTINCT page_id) FROM events WHERE user_id=? AND type='view') AS pages,
          (SELECT ROUND(COALESCE(SUM(seconds),0)/60.0) FROM events WHERE user_id=? AND type='dwell') AS minutes,
          (SELECT COUNT(*) FROM exam_attempts WHERE user_id=?) AS practiced,
          (SELECT COUNT(*) FROM exam_attempts WHERE user_id=? AND result='know') AS know""",
                        (user_id,) * 4).fetchone()
    return {"last": dict(last) if last else None, "focus": focus[:6], "stats": dict(stats),
            "total_course_exams": con.execute("SELECT COUNT(*) FROM exam_questions WHERE source='course'").fetchone()[0]}


# ---------------- 搜尋（BM25，中文用二字詞） ----------------
# 斷詞：英文字詞＋中文二字詞，中文術語補上英文關鍵字（規則與主線 exams.py 相同，見 textnorm.py）
from textnorm import tokenize  # noqa: E402


class SearchIndex:
    def __init__(self, con):
        self.docs = []
        for r in con.execute("""SELECT p.id, p.chapter_id, p.page_no, p.title, p.text_clean, p.kind,
                                       t.name AS topic, c.title AS chapter
                                FROM pages p LEFT JOIN topics t ON t.id=p.topic_id
                                JOIN chapters c ON c.id=p.chapter_id
                                WHERE p.duplicate_of IS NULL"""):
            d = dict(r)
            d["tf"] = Counter(tokenize(f"{d['title']} {d['topic'] or ''} {d['topic'] or ''} {d['text_clean']}"))
            d["len"] = sum(d["tf"].values()) or 1
            self.docs.append(d)
        for r in con.execute("""SELECT e.id, e.chapter_id, e.exam_title, e.question_no, e.text, e.source,
                                       t.name AS topic, c.title AS chapter
                                FROM exam_questions e LEFT JOIN topics t ON t.id=e.topic_id
                                LEFT JOIN chapters c ON c.id=e.chapter_id WHERE e.source<>'slides'"""):
            d = dict(r)
            d.update({"exam_id": d.pop("id"), "id": None, "page_no": None, "kind": "exam_q",
                      "title": f"{d['exam_title']} 第 {d['question_no']} 題" if d["source"] == "course"
                      else f"{d['exam_title']} {d['question_no']}", "text_clean": d.pop("text") or ""})
            d["tf"] = Counter(tokenize(f"{d['topic'] or ''} {d['text_clean']}"))
            d["len"] = sum(d["tf"].values()) or 1
            self.docs.append(d)
        self.df = Counter(t for d in self.docs for t in d["tf"])
        self.avg = sum(d["len"] for d in self.docs) / max(1, len(self.docs))

    def search(self, query, limit=12):
        q = list(dict.fromkeys(tokenize(query)))
        if not q:
            return []
        N, k1, b = len(self.docs), 1.4, 0.75
        scored = []
        for d in self.docs:
            s = 0.0
            for t in q:
                f = d["tf"].get(t)
                if f:
                    idf = math.log(1 + (N - self.df[t] + 0.5) / (self.df[t] + 0.5))
                    s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * d["len"] / self.avg))
            if s > 0:
                scored.append((s, d))
        scored.sort(key=lambda x: -x[0])
        out = []
        for s, d in scored[:limit]:
            lines = d["text_clean"].splitlines()
            snip = next((l for l in lines if any(t in l.lower() for t in q)), lines[0] if lines else "")
            out.append({"page_id": d["id"], "exam_id": d.get("exam_id"), "chapter_id": d["chapter_id"], "page_no": d["page_no"],
                        "chapter": d["chapter"], "topic": d["topic"], "title": d["title"],
                        "kind": d["kind"], "snippet": snip[:120], "score": round(s, 2)})
        return out


# ---------------- 示範資料（給 demo 用，可一鍵清除） ----------------
HARD_TOPICS = {904: 0.55, 906: 0.5, 202: 0.45, 105: 0.45, 902: 0.4, 505: 0.35, 507: 0.3, 803: 0.3, 107: 0.3}
DEMO_SEARCHES = ["AVL 旋轉", "B tree 刪除", "row major", "big o", "heapify", "huffman", "circular queue 滿",
                 "threaded", "LR rotation", "postfix", "red black tree", "splay tree", "AVL 旋轉", "row major"]


def make_demo(con, n_students=30, seed=7):
    rnd = random.Random(seed)
    # 練習紀錄與時間戳記用另一個亂數來源，讓「閱讀行為」的模擬與專題報告實驗三完全一致、可重現
    rnd2 = random.Random(seed + 1000)
    pages = con.execute("SELECT id, topic_id FROM pages WHERE duplicate_of IS NULL AND page_no>1").fetchall()
    exam_ids = [r[0] for r in con.execute("SELECT id FROM exam_questions WHERE source='course'")]
    exam_ids = exam_ids[:25] * 2 + exam_ids     # 前面幾份考卷比較多人看
    exam_keys = [tuple(r) for r in con.execute(f"SELECT {EXAM_KEY}, e.topic_id FROM exam_questions e WHERE e.source='course'")]
    by_topic = defaultdict(list)
    for p in pages:
        by_topic[p["topic_id"]].append(p["id"])
    with con:
        for i in range(1, n_students + 1):
            no = f"demo{i:02d}"
            con.execute("INSERT OR IGNORE INTO users(role, student_no, name, is_demo) VALUES ('student',?,?,1)",
                        (no, f"示範學生{i:02d}"))
            uid = con.execute("SELECT id FROM users WHERE student_no=?", (no,)).fetchone()[0]
            skill = rnd.random()
            for tid, pids in by_topic.items():
                if rnd.random() < 0.25:
                    continue
                ts = (datetime.now() - timedelta(days=rnd2.uniform(0, 21))).strftime("%Y-%m-%d %H:%M:%S")
                hard = HARD_TOPICS.get(tid, 0.06)
                for pid in pids:
                    if rnd.random() < 0.15:
                        continue
                    base = rnd.uniform(8, 40) * (1 + hard * 3 * (1.2 - skill))
                    con.execute("INSERT INTO events(user_id,type,page_id,created_at) VALUES (?,?,?,?)", (uid, "view", pid, ts))
                    con.execute("INSERT INTO events(user_id,type,page_id,seconds,created_at) VALUES (?,?,?,?,?)",
                                (uid, "dwell", pid, round(base, 1), ts))
                    if rnd.random() < hard * 0.07 * (1.3 - skill):
                        con.execute("INSERT INTO events(user_id,type,page_id,created_at) VALUES (?,?,?,?)", (uid, "stuck", pid, ts))
            for ex in rnd.sample(exam_ids, min(6, len(exam_ids))):
                con.execute("INSERT INTO events(user_id,type,exam_id) VALUES (?,?,?)", (uid, "exam_open", ex))
            for key, tid in exam_keys:
                if rnd2.random() < 0.35:
                    hard = HARD_TOPICS.get(tid, 0.06)
                    res = "dont_know" if rnd2.random() < hard * 1.4 * (1.3 - skill) else "know"
                    ts = (datetime.now() - timedelta(days=rnd2.uniform(0, 21))).strftime("%Y-%m-%d %H:%M:%S")
                    con.execute("INSERT OR REPLACE INTO exam_attempts(user_id, exam_key, result, created_at) VALUES (?,?,?,?)",
                                (uid, key, res, ts))
            for q in rnd.sample(DEMO_SEARCHES, 3):
                con.execute("INSERT INTO events(user_id,type,query,hits) VALUES (?,?,?,?)",
                            (uid, "search", q, 0 if q in ("red black tree", "splay tree") else 5))


def clear_demo(con):
    with con:
        con.execute("DELETE FROM events WHERE user_id IN (SELECT id FROM users WHERE is_demo=1)")
        con.execute("DELETE FROM exam_attempts WHERE user_id IN (SELECT id FROM users WHERE is_demo=1)")
        con.execute("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE is_demo=1)")
        con.execute("DELETE FROM users WHERE is_demo=1")
