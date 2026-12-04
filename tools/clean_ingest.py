"""講義 PDF → 清洗 → SQLite。

用法：
    python tools/clean_ingest.py [PDF 資料夾]      （預設：專案底下的「講義」資料夾）

需要 PyMuPDF：pip install pymupdf（「匯入講義.bat」會自動裝）
平常使用不需要跑這支，data/kewen.db 已經是清洗好的版本。

清洗步驟
  1. 逐頁抽文字（保留原文 text_raw）
  2. 移除每頁頁尾「Data Structure by D.J. Deng…」、頁碼、重複的「CHAPTER n」頁首
  3. 修復 Symbol 字型亂碼（PowerPoint 公式符號被抽成私用區字元，例如  → ≥）
  4. 去掉大括號／中括號的拼接碎片、合併多餘空白、修正常見拼字錯誤（只改清洗後文字）
  5. 標記公式被拆成單字元的頁面（text_quality = math_fragmented，前端改顯示圖片為主）
  6. 偵測跨章節重複頁（完全相同或相似度 ≥ 0.9），保留章號較大且較新的版本
  7. 判斷頁面類型：cover / content / code / practice（Ex、Question）/ exam（歷屆）
  8. 解析歷屆題標籤「台大資工87)」→ 學校、系所、民國年
  9. 依 curation.json 的頁碼範圍切主題並寫入重點；沒設定的章節依投影片標題自動切
 10. 每頁轉成 JPG 給前端顯示
"""
import difflib
import glob
import hashlib
import json
import os
import re
import sys

import fitz  # PyMuPDF

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
import db  # noqa: E402

PAGES_DIR = os.path.join(db.DATA_DIR, "pages")
CURATION = os.path.join(HERE, "curation.json")
REPORT = os.path.join(ROOT, "資料清洗報告.md")

# ---------- 3. Symbol 字型（Adobe Symbol encoding）私用區對照 ----------
SYMBOL_MAP = {
    0x3C: "<", 0x3E: ">", 0x5B: "[", 0x5D: "]", 0x5C: "∴",
    0x51: "Θ", 0x57: "Ω", 0x53: "Σ", 0x61: "α", 0x62: "β", 0x66: "φ",
    0x6C: "λ", 0x6D: "μ", 0x70: "π", 0x71: "θ", 0x78: "ξ",
    0x9F: "•", 0xA3: "≤", 0xA5: "∞", 0xAE: "→", 0xB1: "±", 0xB3: "≥",
    0xB4: "×", 0xB8: "÷", 0xB9: "≠", 0xBA: "≡", 0xBB: "≈", 0xCE: "∈",
    0xD6: "√", 0xD7: "·", 0xD8: "¬", 0xD9: "∧", 0xDA: "∨", 0xDE: "⇒",
    0xE5: "Σ",
}
# 0xE6–0xEF、0xF6–0xFE 是大括號/中括號的上中下拼接片段，直接移除
BRACKET_PIECES = set(range(0xE6, 0xF0)) | set(range(0xF0, 0xFF))

TYPO_FIXES = {
    "Extened": "Extended", "Martix": "Matrix", "Alogrithm": "Algorithm",
    "asceding": "ascending", "occurance": "occurrence", "matrix transport": "matrix transpose",
}

FOOTER_RE = re.compile(r"^\s*Data Structure by D\.J\. Deng.*$")

KNOWN_SCHOOLS = ["屏科大", "雲科大", "高科大", "北科大", "台科大", "台大", "交大", "清大", "成大",
                 "政大", "中央", "中山", "中興", "中正", "中原", "輔大", "淡江", "逢甲", "元智", "東吳",
                 "彰師大", "師大", "暨南", "海洋", "高考", "普考", "特考"]
KNOWN_DEPTS = ["資工", "資科", "資管", "電機", "通訊", "電子", "資訊", "電信", "資電"]
EXAM_LABEL_RE = re.compile(r"^\s*(?P<label>(?P<school>" + "|".join(KNOWN_SCHOOLS) +
                           r")(?P<dept>[一-鿿]{0,4}?)(?P<year>\d{2,3})?)\s*\)")

GENERIC_TITLES = re.compile(r"^(ex\)|example|examples|question|exercise|time complexity|summary|"
                            r"theorem|definition|analysis|insert|delete)\b", re.I)
CODE_HINT = re.compile(r"(typedef|#define|void |int |float |element |list_pointer|poly_pointer|"
                       r"procedure|[{};]|::=|->)")


def fix_symbols(text):
    out = []
    for ch in text:
        o = ord(ch)
        if 0xF000 <= o <= 0xF0FF:
            low = o - 0xF000
            if low in BRACKET_PIECES:
                continue
            out.append(SYMBOL_MAP.get(low, ""))
        else:
            out.append(ch)
    return "".join(out).replace("−", "-")


def clean_text(raw, chapter_no):
    lines = []
    for line in raw.splitlines():
        s = line.strip()
        if not s or FOOTER_RE.match(s):
            continue
        if re.fullmatch(r"\d{1,3}", s):          # 頁碼
            continue
        if re.fullmatch(rf"CHAPTER\s*{chapter_no}(\s+\d+)?", s, re.I):   # 第 4 章每頁的頁首
            continue
        lines.append(fix_symbols(s))
    text = "\n".join(lines)
    for bad, good in TYPO_FIXES.items():
        text = text.replace(bad, good)
    text = re.sub(r"[ \t　]+", " ", text)
    text = re.sub(r"\n{2,}", "\n", text).strip()
    return text


def is_math_fragmented(text):
    lines = [l for l in text.splitlines() if l.strip()]
    if len(lines) < 8:
        return False
    short = sum(1 for l in lines if len(l.strip()) <= 3)
    return short / len(lines) > 0.45


def norm_for_dup(text):
    return re.sub(r"\s+", "", text).lower()


def page_title(text):
    for line in text.splitlines():
        s = line.strip(" -–•*")
        if len(s) >= 2 and re.search(r"[A-Za-z一-鿿]", s):
            return s[:80]
    return ""


def parse_exam(text):
    for line in text.splitlines()[:3]:
        m = EXAM_LABEL_RE.match(line)
        if m:
            dept = m.group("dept") or ""
            year = int(m.group("year")) if m.group("year") else None
            return {"label": m.group("label"), "school": m.group("school"),
                    "dept": dept or None, "year_roc": year}
    return None


def classify(text, title, page_no):
    if page_no == 1:
        return "cover"
    if parse_exam(text):
        return "exam"
    if re.match(r"^(ex\)|question|exercise)", title, re.I) or re.search(r"\bQuestion:|^Ex\)", text, re.M):
        return "practice"
    code_lines = sum(1 for l in text.splitlines() if CODE_HINT.search(l))
    if code_lines >= max(4, len(text.splitlines()) * 0.4):
        return "code"
    return "content"


def auto_topics(pages):
    """沒有人工設定的章節：依投影片標題自動切主題。"""
    topics, current = [], None
    for p in pages:
        t = re.sub(r"\(continued\)|\(\d+\)|^\d+(\.\d+)*\s*|:$", "", p["title"], flags=re.I).strip()
        generic = (not t or GENERIC_TITLES.match(t) or CODE_HINT.search(t) or len(t) <= 3
                   or p["kind"] in ("exam", "practice"))
        if current is None or (not generic and t.lower() != current["name"].lower()):
            current = {"name": t or f"第 {p['page_no']} 頁起", "start": p["page_no"], "points": []}
            topics.append(current)
    return topics


def render_image(doc_page, path):
    zoom = 960 / doc_page.rect.width
    pix = doc_page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    pix.save(path, jpg_quality=72)


def main(pdf_dir):
    curation = json.load(open(CURATION, encoding="utf-8"))
    pdfs = sorted(glob.glob(os.path.join(pdf_dir, "*.pdf")))
    if not pdfs:
        sys.exit(f"找不到 PDF：{pdf_dir}")
    os.makedirs(PAGES_DIR, exist_ok=True)

    chapters = {}
    for f in pdfs:
        m = re.search(r"(?:chapter|ch|第)\s*0*(\d+)", os.path.basename(f), re.I)
        if not m:
            print("略過（檔名看不出章號）：", f)
            continue
        chapters[int(m.group(1))] = f

    report = ["# 資料清洗報告\n", f"來源：{len(chapters)} 個 PDF（{', '.join('第%d章' % c for c in sorted(chapters))}）\n"]
    stats = {"pages": 0, "symbols": 0, "fragmented": [], "dups": [], "exams": [], "typos": 0}
    all_pages = []   # dict per page
    docs = {}
    for ch in sorted(chapters):
        doc = fitz.open(chapters[ch])
        docs[ch] = doc
        for i, pg in enumerate(doc):
            raw = pg.get_text()
            stats["symbols"] += sum(1 for c in raw if 0xF000 <= ord(c) <= 0xF0FF)
            stats["typos"] += sum(raw.count(k) for k in TYPO_FIXES)
            text = clean_text(raw, ch)
            title = page_title(text)
            p = {"id": ch * 1000 + i + 1, "chapter": ch, "page_no": i + 1, "raw": raw, "text": text,
                 "title": title, "kind": classify(text, title, i + 1),
                 "quality": "image_first" if is_math_fragmented(text) else "ok",
                 "dup_of": None, "image": f"ch{ch:02d}_p{i+1:03d}.jpg"}
            if p["quality"] != "ok":
                stats["fragmented"].append(p["id"])
            all_pages.append(p)
            stats["pages"] += 1

    # ---------- 6. 跨章重複頁 ----------
    by_hash = {}
    for p in all_pages:
        if p["page_no"] == 1:
            continue
        by_hash.setdefault(hashlib.md5(norm_for_dup(p["text"]).encode()).hexdigest(), []).append(p)
    later = {}
    for p in all_pages:
        later.setdefault(p["chapter"], []).append(p)
    for p in all_pages:
        if p["page_no"] == 1 or p["dup_of"]:
            continue
        h = hashlib.md5(norm_for_dup(p["text"]).encode()).hexdigest()
        cands = [q for q in by_hash[h] if q["chapter"] > p["chapter"]]
        if not cands and len(p["text"]) > 30:
            # 近似重複：只比對其他章節、長度相近的頁
            for ch2, ps in later.items():
                if ch2 <= p["chapter"]:
                    continue
                for q in ps:
                    if abs(len(q["text"]) - len(p["text"])) < 40 and \
                            difflib.SequenceMatcher(None, p["text"], q["text"]).quick_ratio() > 0.95 and \
                            difflib.SequenceMatcher(None, p["text"], q["text"]).ratio() > 0.9:
                        cands.append(q)
                        break
                if cands:
                    break
        if cands:
            keep = max(cands, key=lambda q: q["chapter"])
            p["dup_of"] = keep["id"]
            stats["dups"].append((p["id"], keep["id"], p["text"] == keep["text"]))

    # 6b. 補洞：重複頁通常是一整段連續頁。若前後頁都對到同一個位移，中間沒對到的
    #     （多半是圖形頁、文字抽不全）也視為重複；段落頭尾則要求相似度 ≥ 0.6。
    by_id = {p["id"]: p for p in all_pages}
    changed = True
    while changed:
        changed = False
        for p in all_pages:
            if p["dup_of"] or p["page_no"] == 1:
                continue
            prev, nxt = by_id.get(p["id"] - 1), by_id.get(p["id"] + 1)
            offs = [q["dup_of"] - q["id"] for q in (prev, nxt) if q and q["dup_of"]]
            if not offs:
                continue
            target = by_id.get(p["id"] + offs[0])
            if not target:
                continue
            both = len(offs) == 2 and offs[0] == offs[1]
            sim = difflib.SequenceMatcher(None, p["text"], target["text"]).ratio()
            if both or sim >= 0.6:
                p["dup_of"] = target["id"]
                stats["dups"].append((p["id"], target["id"], p["text"] == target["text"]))
                changed = True
    stats["dups"].sort()
    dup_ids = {a for a, _, _ in stats["dups"]}
    stats["fragmented"] = [x for x in stats["fragmented"] if x not in dup_ids]

    # ---------- 9. 主題 ----------
    con = db.connect()
    with con:
        con.execute("DELETE FROM exam_topics WHERE exam_id IN (SELECT id FROM exam_questions WHERE source='slides')")
        con.execute("DELETE FROM exam_questions WHERE source='slides'")
        con.execute("DELETE FROM key_points WHERE source='curated'")
        con.execute("DELETE FROM pages")
        con.execute("DELETE FROM topics")
        con.execute("DELETE FROM chapters")
        virtual = [int(k) for k, v in curation["chapters"].items() if v.get("virtual") and int(k) not in chapters]
        for ch in virtual:   # 沒有講義、只有考題的章節
            cfg = curation["chapters"][str(ch)]
            con.execute("INSERT INTO chapters VALUES (?,?,?,?,?)", (ch, cfg["title"], None, 0, cfg.get("note")))
            for idx, t in enumerate(cfg["topics"]):
                tid = ch * 100 + idx + 1
                con.execute("INSERT INTO topics VALUES (?,?,?,?,?,?)", (tid, ch, idx + 1, t["name"], None, None))
                for pt in t.get("points", []):
                    con.execute("INSERT INTO key_points(topic_id, content, source) VALUES (?,?, 'curated')", (tid, pt))
        for ch in sorted(chapters):
            cfg = curation["chapters"].get(str(ch), {})
            pages = [p for p in all_pages if p["chapter"] == ch]
            title = cfg.get("title") or page_title(pages[0]["text"]) or f"Chapter {ch}"
            note = cfg.get("dedupe_note")
            ndup = sum(1 for p in pages if p["dup_of"])
            if ndup and not note:
                note = f"有 {ndup} 頁與其他章節重複，已合併。"
            con.execute("INSERT INTO chapters VALUES (?,?,?,?,?)",
                        (ch, title, os.path.basename(chapters[ch]), len(pages), note))
            canon = [p for p in pages if not p["dup_of"]]
            all_topics = cfg.get("topics") or auto_topics(canon)
            topics = [t for t in all_topics if t.get("start")]          # 有投影片的主題
            extra = [t for t in all_topics if not t.get("start")]       # 只有考題、沒有投影片的主題
            overrides = cfg.get("page_topic_overrides", {})
            last_canon = max(p["page_no"] for p in canon)
            name_to_id = {}
            for idx, t in enumerate(topics):
                tid = ch * 100 + idx + 1
                end = (topics[idx + 1]["start"] - 1) if idx + 1 < len(topics) else last_canon
                con.execute("INSERT INTO topics VALUES (?,?,?,?,?,?)", (tid, ch, idx + 1, t["name"], t["start"], end))
                name_to_id[t["name"]] = tid
                for pt in t.get("points", []):
                    con.execute("INSERT INTO key_points(topic_id, content, source) VALUES (?,?, 'curated')", (tid, pt))
            for j, t in enumerate(extra):
                tid = ch * 100 + len(topics) + j + 1
                con.execute("INSERT INTO topics VALUES (?,?,?,?,?,?)", (tid, ch, len(topics) + j + 1, t["name"], None, None))
                for pt in t.get("points", []):
                    con.execute("INSERT INTO key_points(topic_id, content, source) VALUES (?,?, 'curated')", (tid, pt))
            for p in pages:
                tid = None
                if str(p["page_no"]) in overrides:
                    tid = name_to_id[overrides[str(p["page_no"])]]
                else:
                    for idx, t in enumerate(topics):
                        if p["page_no"] >= t["start"]:
                            tid = ch * 100 + idx + 1
                if p["dup_of"]:
                    tid = None
                p["topic"] = tid
                con.execute("INSERT INTO pages VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                            (p["id"], ch, p["page_no"], tid, p["title"], p["kind"], p["text"], p["raw"],
                             p["quality"], p["dup_of"], None if p["dup_of"] else p["image"]))
                if p["kind"] == "exam" and not p["dup_of"]:
                    e = parse_exam(p["text"])
                    body = re.sub(r"^\s*" + re.escape(e["label"]) + r"\s*\)\s*", "", p["text"])
                    cur = con.execute(
                        "INSERT INTO exam_questions(source, exam_title, kind, label, school, dept, year_roc, "
                        "chapter_id, topic_id, page_id, text) VALUES ('slides',?,?,?,?,?,?,?,?,?,?)",
                        (f"{e['school']}{e['dept'] or ''}" + (f" {e['year_roc']}" if e['year_roc'] else ""), "研究所",
                         e["label"], e["school"], e["dept"], e["year_roc"], ch, tid, p["id"], body))
                    con.execute("INSERT INTO exam_topics VALUES (?,?,1)", (cur.lastrowid, tid))
                    stats["exams"].append((p["id"], e))
                if not p["dup_of"]:
                    out = os.path.join(PAGES_DIR, p["image"])
                    if not os.path.exists(out):
                        render_image(docs[ch][p["page_no"] - 1], out)
    con.close()

    # ---------- 報告 ----------
    canon_n = stats["pages"] - len(stats["dups"])
    report += [
        "## 總覽\n",
        f"| 項目 | 數量 |\n|---|---|\n| 原始頁數 | {stats['pages']} |\n| 重複頁（已合併） | {len(stats['dups'])} |\n"
        f"| 保留頁數 | {canon_n} |\n| 修復的 Symbol 字型亂碼字元 | {stats['symbols']} |\n"
        f"| 修正拼字（只改清洗後文字） | {stats['typos']} 處 |\n| 公式或圖形被拆碎、以圖片為主的頁 | {len(stats['fragmented'])} |\n"
        f"| 歷屆試題 | {len(stats['exams'])} 題 |\n",
        "## 每頁固定移除的內容\n",
        "- 頁尾「Data Structure by D.J. Deng, Dept. CSIE, NCUE」與頁碼\n- 第 4 章每頁頁首的「CHAPTER 4 + 頁碼」\n",
        "## 重複頁\n",
    ]
    if stats["dups"]:
        groups = {}
        for a, b, same in stats["dups"]:
            groups.setdefault((a // 1000, b // 1000), []).append((a % 1000, b % 1000, same))
        for (ca, cb), items in groups.items():
            diff = [f"第{ca}章 p{x} ≈ 第{cb}章 p{y}" for x, y, s in items if not s]
            report.append(f"- 第 {ca} 章 p{items[0][0]}–p{items[-1][0]}（{len(items)} 頁）與第 {cb} 章 "
                          f"p{items[0][1]}–p{items[-1][1]} 相同，保留第 {cb} 章版本。")
            if diff:
                report.append(f"  - 其中內容略有差異（第 {cb} 章為修正版）：{'、'.join(diff)}")
        report.append("")
    else:
        report.append("無\n")
    report.append("## 歷屆試題\n\n| 章 | 頁 | 標籤 | 學校 | 系所 | 民國年 |\n|---|---|---|---|---|---|")
    for pid, e in stats["exams"]:
        report.append(f"| {pid // 1000} | {pid % 1000} | {e['label']} | {e['school']} | {e['dept'] or '—'} | {e['year_roc'] or '未標'} |")
    report.append("\n## 公式或圖形被拆碎的頁（前端以投影片圖片為主、文字只供搜尋）\n")
    report.append("、".join(f"第{x // 1000}章 p{x % 1000}" for x in stats["fragmented"]) or "無")
    missing = [c for c in range(1, max(chapters) + 1) if c not in chapters]
    if missing:
        report.append(f"\n## 注意\n\n- 缺少第 {'、'.join(map(str, missing))} 章的 PDF。")
    open(REPORT, "w", encoding="utf-8").write("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "講義"))
