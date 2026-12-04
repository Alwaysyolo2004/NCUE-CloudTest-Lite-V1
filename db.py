"""資料庫 schema 與連線工具（只用 Python 標準函式庫）。

ID 設計成「可重現」：重新匯入講義後，學生的瀏覽紀錄不會對不上頁面。
  page_id  = 章號 * 1000 + 原始頁碼      例：第 5 章第 12 頁 → 5012
  topic_id = 章號 * 100  + 主題序號      例：第 5 章第 3 個主題 → 503
"""
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "kewen.db")

SCHEMA = """
PRAGMA journal_mode=WAL;

-- ===== 講義內容（由 tools/clean_ingest.py 產生，可重建）=====
CREATE TABLE IF NOT EXISTS chapters (
    id          INTEGER PRIMARY KEY,          -- 章號
    title       TEXT NOT NULL,
    source_file TEXT,
    page_count  INTEGER,                      -- 原始 PDF 頁數
    note        TEXT                          -- 清洗備註（例如重複頁合併）
);

CREATE TABLE IF NOT EXISTS topics (
    id          INTEGER PRIMARY KEY,
    chapter_id  INTEGER NOT NULL REFERENCES chapters(id),
    seq         INTEGER NOT NULL,
    name        TEXT NOT NULL,
    first_page  INTEGER,
    last_page   INTEGER
);

CREATE TABLE IF NOT EXISTS pages (
    id            INTEGER PRIMARY KEY,
    chapter_id    INTEGER NOT NULL REFERENCES chapters(id),
    page_no       INTEGER NOT NULL,           -- 原始 PDF 頁碼
    topic_id      INTEGER REFERENCES topics(id),
    title         TEXT,
    kind          TEXT,                       -- cover / content / code / practice / exam
    text_clean    TEXT,
    text_raw      TEXT,
    text_quality  TEXT,                       -- ok / image_first（公式或圖形被拆碎，前端以圖片為主）
    duplicate_of  INTEGER,                    -- 若為重複頁，指向保留的那一頁
    image         TEXT                        -- data/pages/ 底下的檔名
);
CREATE INDEX IF NOT EXISTS idx_pages_chapter ON pages(chapter_id, page_no);

CREATE TABLE IF NOT EXISTS key_points (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id    INTEGER NOT NULL REFERENCES topics(id),
    content     TEXT NOT NULL,
    source      TEXT NOT NULL DEFAULT 'curated',   -- curated（整理）/ teacher（老師新增）
    created_at  TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS exam_questions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    source      TEXT NOT NULL,                -- slides（講義內研究所題）/ course（本課程考古題）/ bank（分類題庫）
    exam_title  TEXT,                         -- 例如「112 期中考」「分類題庫 第7章」
    kind        TEXT,                         -- 期中考 / 期末考 / 小考1 / 小考2 / 研究所
    label       TEXT,                         -- 原始標籤，例如「台大資工87」
    school      TEXT,
    dept        TEXT,
    year_roc    INTEGER,                      -- 民國年（可能為空）
    question_no TEXT,
    chapter_id  INTEGER,
    topic_id    INTEGER,                      -- 主要主題
    page_id     INTEGER,                      -- 對應的講義頁（講義內題目才有）
    text        TEXT,
    answer      TEXT,                         -- 老師／題庫提供的解答
    image       TEXT,                         -- data/exams/ 底下的試卷頁面圖
    note        TEXT
);
CREATE TABLE IF NOT EXISTS exam_topics (      -- 一題可能考到多個主題
    exam_id     INTEGER NOT NULL,
    topic_id    INTEGER NOT NULL,
    is_primary  INTEGER DEFAULT 0,
    PRIMARY KEY (exam_id, topic_id)
);

CREATE TABLE IF NOT EXISTS exam_links (       -- 本課程考題 a 與題庫/講義題 b 很像
    a INTEGER, b INTEGER, score REAL, PRIMARY KEY (a, b)
);

-- ===== 使用紀錄（不會因重新匯入而刪除）=====
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    role        TEXT NOT NULL,                -- student / teacher
    student_no  TEXT UNIQUE,
    name        TEXT,
    is_demo     INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS sessions (
    token       TEXT PRIMARY KEY,
    user_id     INTEGER NOT NULL,
    created_at  TEXT DEFAULT (datetime('now','localtime'))
);

-- type: view（翻到某頁）/ dwell（在某頁停留秒數）/ stuck（按「看不懂」）/
--       understood（按「懂了」）/ search（搜尋）/ exam_open（點開歷屆題）
CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    type        TEXT NOT NULL,
    page_id     INTEGER,
    exam_id     INTEGER,
    seconds     REAL,
    query       TEXT,
    hits        INTEGER,
    created_at  TEXT DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_events_type_page ON events(type, page_id);
CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id);

-- 練習模式的自評「會／不會」。exam_key 不用 id：重新匯入考題時 id 會變，key 不會
CREATE TABLE IF NOT EXISTS exam_attempts (
    user_id     INTEGER NOT NULL,
    exam_key    TEXT NOT NULL,
    result      TEXT NOT NULL CHECK (result IN ('know', 'dont_know')),
    created_at  TEXT DEFAULT (datetime('now','localtime')),
    PRIMARY KEY (user_id, exam_key)
);

CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT
);
"""

# 考題的穩定識別碼（來源｜考卷｜題號；講義內的題目沒有題號，用頁碼）
EXAM_KEY = "(e.source || '|' || COALESCE(e.exam_title,'') || '|' || COALESCE(e.question_no, e.page_id, e.id))"

CONTENT_TABLES = ["exam_topics", "exam_questions", "key_points", "pages", "topics", "chapters"]


def connect(path=DB_PATH):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    con = sqlite3.connect(path, check_same_thread=False)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=OFF")
    # 舊版 exam_questions 沒有 source 欄位：它是可重建的內容表，直接換新結構
    cols = [r[1] for r in con.execute("PRAGMA table_info(exam_questions)")]
    if cols and "source" not in cols:
        con.execute("DROP TABLE exam_questions")
    con.executescript(SCHEMA)
    return con
