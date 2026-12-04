"""斷詞與中英術語正規化（與主線 exams.py 相同的規則，讓兩套系統的搜尋行為一致）。"""
import re

_WORD = re.compile(r"[a-z0-9]+|[一-鿿]+")
_STOP = {"the", "of", "and", "to", "in", "is", "a", "an", "for", "on", "by", "be", "are", "which", "what", "following",
         "show", "using", "use", "find", "give", "your", "with", "this", "that", "from", "as", "or", "it", "its",
         "write", "draw", "following", "statement", "statements", "correct", "answer", "order", "how", "many", "vs"}


_ZH_STOP = set("的是什麼嗎怎請問為何呢了在有和與及或我你他這那個要會能可以到把被一下")

# 學生常用中文問，考題多是英文：中文術語補上英文關鍵字
SYNONYMS = {
    "合併排序": "merge sort", "快速排序": "quick sort", "堆積排序": "heap sort", "氣泡排序": "bubble sort",
    "插入排序": "insertion sort", "選擇排序": "selection sort", "基數排序": "radix sort", "排序": "sort sorting",
    "二元搜尋樹": "binary search tree bst", "二元樹": "binary tree", "堆積": "heap", "雜湊": "hash hashing",
    "碰撞": "collision", "溢位": "overflow", "最小生成樹": "minimum spanning tree kruskal prim",
    "生成樹": "spanning tree", "最短路徑": "shortest path dijkstra", "拓樸": "topological", "堆疊": "stack",
    "佇列": "queue", "鏈結串列": "linked list", "串列": "list", "遞迴": "recursion recursive",
    "時間複雜度": "time complexity", "前序": "preorder prefix", "後序": "postorder postfix",
    "中序": "inorder infix", "走訪": "traversal", "稀疏矩陣": "sparse matrix", "多項式": "polynomial",
    "平面圖": "planar graph", "深度優先": "depth first dfs", "廣度優先": "breadth first bfs",
    "引線": "threaded", "陣列": "array", "環狀": "circular", "霍夫曼": "huffman", "穩定": "stable",
    "三角矩陣": "triangular matrix", "位址": "address", "漸進": "asymptotic", "反轉": "invert",
    "費氏": "fibonacci", "河內塔": "hanoi", "最大公因數": "gcd", "圖形": "graph", "相鄰矩陣": "adjacency matrix",
}


def expand(text):
    t = (text or "").lower()
    t = re.sub(r"big[\s\-]*o\b", " bigo ", t)
    t = re.sub(r"\bo\s*\(", " oparen (", t)   # O(n) 很常見，跟「Big-O 這個觀念」分開
    t = re.sub(r"\bb[\s\-+]*(tree|樹)", " btree ", t)
    t = re.sub(r"\b2[\s\-]*3[\s\-]*4[\s\-]*(tree|樹)", " 234tree ", t)
    t = re.sub(r"\b2[\s\-]*3[\s\-]*(tree|樹)", " 23tree btree ", t)
    hit = [zh for zh in SYNONYMS if zh in t]
    # 「合併排序」已經命中時，不要再加泛用的「排序」，以免所有排序主題都被拉高
    hit = [zh for zh in hit if not any(zh != o and zh in o for o in hit)]
    return t + " " + " ".join(SYNONYMS[zh] for zh in hit)


def tokenize(text):
    toks = []
    for w in _WORD.findall(expand(text)):
        if w[0].isascii():
            if (len(w) >= 2 or w.isdigit()) and w not in _STOP:
                toks.append(w)
        elif len(w) == 1:
            if w not in _ZH_STOP:
                toks.append(w)
        else:   # 中文二字詞；含虛字的詞（的時、是什、什麼…）沒有意義，丟掉
            toks.extend(bg for bg in (w[i:i + 2] for i in range(len(w) - 1)) if not (set(bg) & _ZH_STOP))
    return toks
