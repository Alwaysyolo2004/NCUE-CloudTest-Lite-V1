"""考古題 / 分類題庫 → 清洗 → SQLite。

用法：python tools/ingest_exams.py [考古題資料夾]     （預設：專案底下的「考古題」）
需要 PyMuPDF。

1. 本課程考古題：題目文字、章節主題是人工轉錄在 tools/exams.json（有 5 份是手機掃描檔，抽不到文字）
   → 程式自動找出每題在第幾頁、把試卷頁轉成圖片
2. 分類題庫講義：自動切「例題 N」，拆出題目／解答，解析【95 台大資工】出處，用關鍵字分到主題
3. 比對相似題：本課程考題 vs 題庫／講義題目，找出「老師可能從這裡出題」的對應
"""
import json
import os
import re
import sys

import fitz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import analytics  # noqa: E402
import db  # noqa: E402

IMG_DIR = os.path.join(db.DATA_DIR, "exams")
REPORT = os.path.join(ROOT, "考古題整理報告.md")

SCHOOLS = ["台師大", "北科大", "台科大", "雲科", "嘉大", "中技", "宜大", "東華", "淡大", "淡江", "元智", "台大", "交大",
           "清大", "成大", "政大", "中央", "中山", "中興", "中正", "中原", "輔大", "暨南", "高科大", "屏科大", "海洋"]
DEPTS = ["資工", "資科", "資管", "電機", "通訊", "資訊", "工工", "科管", "電工", "資應", "生物資訊", "軟體"]

# 題庫自動分主題：關鍵字 → topic id（分數最高者為主要主題）
TOPIC_KEYWORDS = {
    601: ["adjacency", "planar", "euler", "degree", "multilist", "complete graph", "hamilton", "相鄰", "表示法", "incidence"],
    602: ["depth first", "depth-first", "breadth first", "breadth-first", "dfs", "bfs", "biconnected", "articulation",
          "connected component", "strongly connected", "bridge", "min-cut", "cut"],
    603: ["minimum spanning", "minimum cost spanning", "spanning tree", "kruskal", "prim", "sollin", "mst"],
    604: ["shortest path", "dijkstra", "bellman", "floyd", "all pairs", "all-pairs", "transitive closure", "warshall",
          "negative weight", "single source", "最短"],
    605: ["topological", "aov", "aoe", "critical path", "activity", "拓樸"],
    701: ["stable", "stability", "穩定", "worst case", "best case", "average"],
    702: ["quick sort", "quicksort", "pivot"],
    703: ["insertion sort", "selection sort", "bubble sort", "bubblesort", "insertionsort", "shell sort"],
    704: ["merge sort", "mergesort", "merging"],
    705: ["heap sort", "heapsort", "heapify"],
    706: ["radix", "bucket", "counting sort", "bin sort", "lsd", "msd"],
    707: ["binary search", "sequential search", "lower bound", "decision tree", "interpolation", "search"],
}
SORT_NAMES = ["quick", "heap", "merge", "insertion", "selection", "bubble", "radix", "shell"]


def render(doc, n, name):
    os.makedirs(IMG_DIR, exist_ok=True)
    out = os.path.join(IMG_DIR, name)
    if not os.path.exists(out):
        pg = doc[n - 1]
        z = 1000 / pg.rect.width
        pg.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(out, jpg_quality=70)
    return name


def classify(text, chapter, question=None):
    t = text.lower()
    qt = (question or text).lower()
    scores = {}
    for tid, kws in TOPIC_KEYWORDS.items():
        if tid // 100 != chapter:
            continue
        s = sum(t.count(k) for k in kws)
        if s:
            scores[tid] = s
    if chapter == 7 and sum(1 for n in SORT_NAMES if n in qt) >= 3:
        return [701] + [k for k in sorted(scores, key=lambda k: -scores[k]) if k != 701][:3]
    ranked = sorted(scores, key=lambda k: -scores[k])
    if chapter == 7 and 707 in ranked and len(ranked) > 1:   # "search" 太常見，只當補充
        ranked.remove(707)
        ranked.append(707)
    return ranked[:4] or [chapter * 100 + 1]


def parse_label(raw):
    m = re.search(r"【\s*(\d{2,3})\s*([^】\n]{2,40})】?", raw)
    if not m:
        return None
    rest = m.group(2).strip()
    school = next((s for s in SCHOOLS if rest.startswith(s)), rest[:2])
    dept = next((d for d in DEPTS if d in rest), None)
    return {"label": f"{m.group(1)} {rest}", "year": int(m.group(1)), "school": school, "dept": dept, "span": m.span()}


def clean_bank_text(t):
    out = []
    for line in t.splitlines():
        s = line.strip()
        if not s or re.search(r"第[一二三四五六七八九十]+章.*\d+-\d+$", s) or "最新資料結構分類題庫講義" in s \
                or re.fullmatch(r"\d+-\d+", s):
            continue
        out.append(s)
    return re.sub(r"[ \t]+", " ", "\n".join(out)).replace("¼", "").strip()


def ingest_bank(con, folder, b, stats):
    path = os.path.join(folder, b["file"])
    doc = fitz.open(path)
    stem = os.path.splitext(b["file"])[0]
    # 每頁找「例題 N」的位置
    marks, texts = [], []
    for i, pg in enumerate(doc):
        t = pg.get_text(sort=True)   # sort=True 才會照閱讀順序，否則題目和解答會交錯
        texts.append(t)
        for m in re.finditer(r"例\s*題\s*([0-9０-９]+)", t):
            marks.append((i, m.start(), m.end(), int(m.group(1).translate(str.maketrans("０１２３４５６７８９", "0123456789")))))
    for k, (pi, s, e, no) in enumerate(marks):
        if k + 1 < len(marks):
            npi, ns = marks[k + 1][0], marks[k + 1][1]
        else:
            npi, ns = len(texts) - 1, len(texts[-1])
        if npi == pi:
            raw = texts[pi][e:ns]
        else:
            raw = texts[pi][e:] + "".join(texts[pi + 1:npi]) + texts[npi][:ns]
        raw = clean_bank_text(raw)
        q, _, ans = raw.partition("解：")
        lab = parse_label(q)
        if lab:
            q = (q[:lab["span"][0]] + q[lab["span"][1]:]).strip()
        else:   # 出處有時被抽到解答後面
            lab = parse_label(ans)
            if lab:
                ans = ans[:lab["span"][0]] + ans[lab["span"][1]:]
        topics = classify(q + " " + ans[:300], b["chapter"], q)
        cur = con.execute(
            "INSERT INTO exam_questions(source, exam_title, kind, label, school, dept, year_roc, question_no, "
            "chapter_id, topic_id, text, answer, image) VALUES ('bank',?,?,?,?,?,?,?,?,?,?,?,?)",
            (b["title"], "研究所", lab["label"] if lab else None, lab["school"] if lab else None,
             lab["dept"] if lab else None, lab["year"] if lab else None, f"例題{no}", b["chapter"], topics[0],
             q[:1500], ans.strip()[:2500] or None, render(doc, pi + 1, f"{stem}_p{pi + 1:02d}.jpg")))
        for j, t in enumerate(topics):
            con.execute("INSERT OR IGNORE INTO exam_topics VALUES (?,?,?)", (cur.lastrowid, t, int(j == 0)))
        stats["bank"].append((b["title"], no, lab["label"] if lab else "—", topics))


def find_page(doc, no, default):
    pat = re.compile(rf"^\s*{no}\s*[\.、．]", re.M)
    for i, pg in enumerate(doc):
        if pat.search(pg.get_text()):
            return i + 1
    return default


def ingest_course(con, folder, ex, stats):
    path = os.path.join(folder, ex["file"])
    doc = fitz.open(path)
    stem = os.path.splitext(ex["file"])[0]
    allowed = ex.get("only_pages") or list(range(1, len(doc) + 1))
    for q in ex["questions"]:
        page = q.get("page") or find_page(doc, q["no"], ex.get("default_page", 1))
        if page not in allowed:
            page = allowed[0]
        topics = q["topics"]
        cur = con.execute(
            "INSERT INTO exam_questions(source, exam_title, kind, year_roc, question_no, chapter_id, topic_id, "
            "text, answer, image, note, label, school) VALUES ('course',?,?,?,?,?,?,?,?,?,?,?,?)",
            (ex["title"], ex["kind"], ex["year"], str(q["no"]), topics[0] // 100, topics[0], q["text"],
             q.get("answer"), render(doc, page, f"{stem}_p{page}.jpg"), ex.get("header_note"),
             ex["title"], "本課程"))
        for j, t in enumerate(topics):
            con.execute("INSERT OR IGNORE INTO exam_topics VALUES (?,?,?)", (cur.lastrowid, t, int(j == 0)))
        stats["course"] += 1


def link_similar(con, stats):
    """本課程考題 ↔ 題庫／講義題目：token Jaccard 相似度。"""
    con.execute("CREATE TABLE IF NOT EXISTS exam_links (a INTEGER, b INTEGER, score REAL, PRIMARY KEY(a,b))")
    con.execute("DELETE FROM exam_links")
    rows = con.execute("SELECT id, source, exam_title, question_no, text FROM exam_questions").fetchall()
    toks = {r["id"]: {t for t in analytics.tokenize(r["text"] or "") if len(t) > 1 and not t.isdigit()} for r in rows}
    nums = {r["id"]: set(re.findall(r"\d{2,}", r["text"] or "")) for r in rows}
    tps = {}
    for eid, tid in con.execute("SELECT exam_id, topic_id FROM exam_topics"):
        tps.setdefault(eid, set()).add(tid)
    course = [r for r in rows if r["source"] == "course"]
    others = [r for r in rows if r["source"] != "course"]
    for a in course:
        for b in others:
            A, B = toks[a["id"]], toks[b["id"]]
            if len(A) < 4 or len(B) < 4 or not (tps.get(a["id"], set()) & tps.get(b["id"], set())):
                continue   # 不同主題就不算相似
            j = len(A & B) / len(A | B)
            # 同一組數字（例如 30, 9, 87, 6, 73…）幾乎可以確定是同一題
            shared = nums[a["id"]] & nums[b["id"]]
            small = min(len(nums[a["id"]]), len(nums[b["id"]])) or 1
            if len(shared) >= 4 and len(shared) / small >= 0.7:
                j = max(j, 0.6 + 0.02 * len(shared))
            if j >= 0.3:
                con.execute("INSERT OR REPLACE INTO exam_links VALUES (?,?,?)", (a["id"], b["id"], round(j, 2)))
                stats["links"].append((a["exam_title"], a["question_no"], b["exam_title"], b["question_no"], round(j, 2)))


def main(folder):
    cfg = json.load(open(os.path.join(HERE, "exams.json"), encoding="utf-8"))
    con = db.connect()
    stats = {"course": 0, "bank": [], "links": [], "missing": []}
    with con:
        con.execute("DELETE FROM exam_topics WHERE exam_id IN (SELECT id FROM exam_questions WHERE source IN ('course','bank'))")
        con.execute("DELETE FROM exam_questions WHERE source IN ('course','bank')")
        for ex in cfg["exams"]:
            if os.path.exists(os.path.join(folder, ex["file"])):
                ingest_course(con, folder, ex, stats)
            else:
                stats["missing"].append(ex["file"])
        for b in cfg["banks"]:
            if os.path.exists(os.path.join(folder, b["file"])):
                ingest_bank(con, folder, b, stats)
            else:
                stats["missing"].append(b["file"])
        link_similar(con, stats)
    names = dict(con.execute("SELECT id, name FROM topics").fetchall())

    rep = ["# 考古題整理報告\n",
           f"- 本課程考古題：{len(cfg['exams'])} 份、{stats['course']} 題（人工轉錄，見 tools/exams.json）",
           f"- 分類題庫：{len(stats['bank'])} 題（自動切題、自動分主題）",
           f"- 本課程考題與題庫／講義題目的相似對應：{len(stats['links'])} 組\n"]
    if stats["missing"]:
        rep.append("**找不到的檔案：** " + "、".join(stats["missing"]) + "\n")
    rep.append("## 各主題被考次數（本課程考古題）\n\n| 章 | 主題 | 次數 |\n|---|---|---|")
    for r in con.execute("""SELECT t.chapter_id, t.name, COUNT(*) n FROM exam_topics x JOIN exam_questions e ON e.id=x.exam_id
                            JOIN topics t ON t.id=x.topic_id WHERE e.source='course' GROUP BY t.id ORDER BY n DESC"""):
        rep.append(f"| {r[0]} | {r[1]} | {r[2]} |")
    rep.append("\n## 題庫自動分類結果（請抽查）\n\n| 題庫 | 例題 | 出處 | 主題 |\n|---|---|---|---|")
    for title, no, lab, tps in stats["bank"]:
        rep.append(f"| {title} | {no} | {lab} | {'、'.join(names.get(t, str(t)) for t in tps)} |")
    rep.append("\n## 本課程考題 ↔ 相似題\n\n| 本課程 | 題號 | 相似來源 | 題號 | 相似度 |\n|---|---|---|---|---|")
    for a, an, b, bn, s in sorted(stats["links"], key=lambda x: -x[4]):
        rep.append(f"| {a} | {an} | {b} | {bn or ''} | {s} |")
    open(REPORT, "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("\n".join(rep[:4]))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "考古題"))
