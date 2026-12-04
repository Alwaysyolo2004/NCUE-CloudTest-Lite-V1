"""實驗三：卡關指數能不能找出真正難的主題？（模擬學生）

    python eval/eval_stuck.py

用 analytics.make_demo 產生 30 位模擬學生，每個主題有預設的「難度」（HARD_TOPICS），
難度越高：停留越久、越常按「看不懂」。比較三種排名方式找出最難 5 個主題的能力：
  (a) 本系統卡關指數（以人數計）  (b) 「看不懂」點擊次數  (c) 總停留時間
情境 2 再加入 1 位「洗版學生」：在簡單主題（Stack）每一頁都按看不懂、每頁停留 10 分鐘。
"""
import json
import os
import sqlite3
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import analytics  # noqa: E402
import db  # noqa: E402

TRUTH = sorted(analytics.HARD_TOPICS, key=lambda t: -analytics.HARD_TOPICS[t])[:5]
SPAM_TOPIC = 301


def fresh():
    src = sqlite3.connect(db.DB_PATH)
    mem = sqlite3.connect(":memory:", check_same_thread=False)
    src.backup(mem)
    mem.row_factory = sqlite3.Row
    for t in ("events", "sessions", "users"):
        mem.execute(f"DELETE FROM {t}")
    mem.commit()
    return mem


def rankings(con):
    tt = analytics.topic_table(con)
    by_index = [t["id"] for t in sorted(tt, key=lambda t: (-t["index"], -t["viewers"]))]
    by_clicks = [t["id"] for t in sorted(tt, key=lambda t: -t["stuck_clicks"])]
    by_minutes = [t["id"] for t in sorted(tt, key=lambda t: -t["minutes"])]
    return {"卡關指數（本系統）": by_index, "看不懂點擊次數": by_clicks, "總停留時間": by_minutes}


def add_spammer(con):
    with con:
        con.execute("INSERT INTO users(role, student_no, name, is_demo) VALUES ('student','spam','洗版',1)")
        uid = con.execute("SELECT id FROM users WHERE student_no='spam'").fetchone()[0]
        for (pid,) in con.execute("SELECT id FROM pages WHERE topic_id=? AND duplicate_of IS NULL", (SPAM_TOPIC,)).fetchall():
            con.execute("INSERT INTO events(user_id,type,page_id) VALUES (?,?,?)", (uid, "view", pid))
            con.execute("INSERT INTO events(user_id,type,page_id,seconds) VALUES (?,?,?,?)", (uid, "dwell", pid, 600))
            con.execute("INSERT INTO events(user_id,type,page_id) VALUES (?,?,?)", (uid, "stuck", pid))


def main(seeds=range(1, 21)):
    out = {}
    for scenario in ("一般", "加入 1 位洗版學生"):
        p5 = {}
        spam_in_top5 = {}
        for seed in seeds:
            con = fresh()
            analytics.make_demo(con, n_students=30, seed=seed)
            if scenario != "一般":
                add_spammer(con)
            for name, rank in rankings(con).items():
                p5.setdefault(name, []).append(len(set(rank[:5]) & set(TRUTH)) / 5)
                spam_in_top5.setdefault(name, []).append(SPAM_TOPIC in rank[:5])
            con.close()
        out[scenario] = {n: {"precision_at_5": round(statistics.mean(v), 3), "sd": round(statistics.pstdev(v), 3),
                             "spam_topic_in_top5": round(statistics.mean(spam_in_top5[n]), 3)} for n, v in p5.items()}
    res = {"truth_top5": TRUTH, "seeds": len(list(seeds)), "results": out}
    json.dump(res, open(os.path.join(os.path.dirname(__file__), "stuck_results.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
