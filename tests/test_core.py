"""python -m unittest  （只用標準函式庫，不需要網路或 API key）"""
import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import analytics, db


class TestAnalytics(unittest.TestCase):
    def test_stuck_index(self):
        self.assertEqual(analytics.stuck_index(0, 0, 0), 0)
        self.assertEqual(analytics.stuck_index(10, 0, 0), 0)
        self.assertEqual(analytics.stuck_index(10, 10, 10), 100)
        self.assertAlmostEqual(analytics.stuck_index(10, 3, 2), 26.7, places=1)

    def test_tokenize(self):
        t = analytics.tokenize("AVL 旋轉 row-major")
        self.assertIn("avl", t); self.assertIn("旋轉", t); self.assertIn("major", t)


class TestCleanDatabase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.con = db.connect()

    def q(self, sql):
        return self.con.execute(sql).fetchone()[0]

    def test_counts(self):
        self.assertEqual(self.q("SELECT COUNT(*) FROM chapters"), 9)          # 含只有考題的第 6 章
        self.assertEqual(self.q("SELECT COUNT(*) FROM exam_questions WHERE source='slides'"), 24)
        self.assertEqual(self.q("SELECT COUNT(*) FROM exam_questions WHERE source='course'"), 93)
        self.assertEqual(self.q("SELECT COUNT(*) FROM exam_questions WHERE source='bank'"), 38)
        self.assertEqual(self.q("SELECT COUNT(*) FROM pages WHERE duplicate_of IS NOT NULL"), 76)

    def test_no_footer_or_private_use_chars(self):
        for (t,) in self.con.execute("SELECT text_clean FROM pages"):
            self.assertNotIn("Data Structure by", t)
            self.assertFalse(any(0xF000 <= ord(c) <= 0xF0FF for c in t))

    def test_every_canonical_page_has_topic_and_image(self):
        self.assertEqual(self.q("SELECT COUNT(*) FROM pages WHERE duplicate_of IS NULL AND (topic_id IS NULL OR image IS NULL)"), 0)
        for (img,) in self.con.execute("SELECT image FROM pages WHERE image IS NOT NULL"):
            self.assertTrue(os.path.exists(os.path.join(db.DATA_DIR, "pages", img)), img)

    def test_exam_parsing(self):
        r = self.con.execute("SELECT school, dept, year_roc FROM exam_questions WHERE label='雲科大資工90'").fetchone()
        self.assertEqual(tuple(r), ("雲科大", "資工", 90))

    def test_every_exam_has_existing_topic(self):
        self.assertEqual(self.q("SELECT COUNT(*) FROM exam_topics x LEFT JOIN topics t ON t.id=x.topic_id WHERE t.id IS NULL"), 0)
        self.assertEqual(self.q("SELECT COUNT(*) FROM exam_questions e WHERE NOT EXISTS (SELECT 1 FROM exam_topics x WHERE x.exam_id=e.id)"), 0)
        for (img,) in self.con.execute("SELECT image FROM exam_questions WHERE image IS NOT NULL"):
            self.assertTrue(os.path.exists(os.path.join(db.DATA_DIR, "exams", img)), img)

    def test_quiz_copied_from_bank_is_linked(self):
        # 112 第二次小考第 4 題（merge/quick sort）與題庫第 7 章例題 19 是同一題
        r = self.con.execute("""SELECT COUNT(*) FROM exam_links l JOIN exam_questions a ON a.id=l.a JOIN exam_questions b ON b.id=l.b
                                WHERE a.exam_title='112 第二次小考' AND a.question_no='4' AND b.question_no='例題19'""").fetchone()[0]
        self.assertEqual(r, 1)

    def test_search(self):
        idx = analytics.SearchIndex(self.con)
        self.assertEqual(idx.search("AVL")[0]["chapter_id"], 9)
        self.assertEqual(idx.search("hashing function")[0]["chapter_id"], 8)


if __name__ == "__main__":
    unittest.main()


class TestPracticeAndHome(unittest.TestCase):
    """練習模式自評、學生首頁推薦、教師時間篩選（用記憶體資料庫，不動到正式資料）。"""

    def setUp(self):
        import sqlite3
        src = db.connect()
        self.con = sqlite3.connect(":memory:", check_same_thread=False)
        src.backup(self.con)
        self.con.row_factory = sqlite3.Row
        for t in ("events", "sessions", "users", "exam_attempts"):
            self.con.execute(f"DELETE FROM {t}")
        self.con.execute("INSERT INTO users(role, student_no) VALUES ('student','s1')")
        self.uid = self.con.execute("SELECT id FROM users WHERE student_no='s1'").fetchone()[0]

    def key_of_topic(self, tid):
        return self.con.execute(f"""SELECT {db.EXAM_KEY} FROM exam_questions e JOIN exam_topics x ON x.exam_id=e.id
                                    WHERE x.topic_id=? AND e.source='course' LIMIT 1""", (tid,)).fetchone()[0]

    def test_exam_keys_are_unique(self):
        n = self.con.execute("SELECT COUNT(*) FROM exam_questions").fetchone()[0]
        k = self.con.execute(f"SELECT COUNT(DISTINCT {db.EXAM_KEY}) FROM exam_questions e").fetchone()[0]
        self.assertEqual(n, k)

    def test_dont_know_topic_comes_first_on_home(self):
        self.con.execute("INSERT INTO exam_attempts(user_id, exam_key, result) VALUES (?,?, 'dont_know')",
                         (self.uid, self.key_of_topic(904)))
        home = analytics.student_home(self.con, self.uid)
        weak = [f["name"] for f in home["focus"] if f["status"] == "weak"]
        self.assertIn("AVL Tree", weak)                       # 一題可能同時考兩個主題，兩個都會標成需加強
        self.assertEqual(home["focus"][0]["status"], "weak")  # 需加強的排在最前面
        self.assertIsNone(home["last"])

    def test_practice_counts_reach_teacher(self):
        self.con.execute("INSERT INTO exam_attempts(user_id, exam_key, result) VALUES (?,?, 'dont_know')",
                         (self.uid, self.key_of_topic(904)))
        row = next(t for t in analytics.topic_table(self.con) if t["id"] == 904)
        self.assertEqual(row["practice_dont_know"], 1)
        self.assertEqual(analytics.practice_table(self.con)[0]["dont_know"], 1)
        self.assertEqual(analytics.overview(self.con)["dont_know"], 1)

    def test_time_filter(self):
        self.con.execute("INSERT INTO events(user_id,type,page_id,created_at) VALUES (?, 'view', 9035, datetime('now','localtime','-20 days'))", (self.uid,))
        self.con.execute("INSERT INTO events(user_id,type,page_id) VALUES (?, 'view', 9036)", (self.uid,))
        self.assertEqual(analytics.overview(self.con)["views"], 2)
        self.assertEqual(analytics.overview(self.con, 7)["views"], 1)

    def test_demo_data_spans_weeks_and_clears(self):
        analytics.make_demo(self.con, n_students=5)
        self.assertLess(analytics.overview(self.con, 7)["views"], analytics.overview(self.con)["views"])
        self.assertTrue(analytics.practice_table(self.con))
        analytics.clear_demo(self.con)
        self.assertEqual(self.con.execute("SELECT COUNT(*) FROM exam_attempts").fetchone()[0], 0)
