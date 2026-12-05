// 課問 KeWen Lite 2 — 前端（純 JavaScript，不需要編譯）
"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ===================== 圖示（線條風格，取代 emoji）=====================
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01"/>',
  flame: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4s.5 2 2 2.5C10 8 12 3 12 3z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', play: '<path d="M7 4v16l13-8z"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
  download: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>', plus: '<path d="M12 5v14M5 12h14"/>',
};
const ic = (n, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;

// ===================== 狀態與 API =====================
let TOKEN = null; try { TOKEN = localStorage.getItem("kw_token"); } catch (e) { }
let ME = null;
const S = { exams: null, attempts: {}, chapters: null, days: 7 };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("kw_" + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("kw_" + k, JSON.stringify(v)); } catch (e) { } } };

// ===================== 多語系（繁中 / English）=====================
let LANG = store.get("lang", "zh");
const I18N = {
  zh: {
    app_name: "課問 KeWen",
    role_student_sub: "資料結構",
    role_teacher_sub: "教師端",
    student: "學生",
    teacher: "老師",
    teacher_acc: "教師帳號",
    friend: "同學",
    guest: "訪客",
    login: "登入",
    login_hint: "第一次使用直接輸入學號就能開始，不用註冊。",
    student_no: "學號",
    student_no_ph: "例如 S1154001",
    name_opt: "姓名（選填）",
    name_ph: "顯示在首頁",
    start_use: "開始使用",
    demo_acc: "先用示範帳號看看",
    teacher_pw: "教師密碼",
    login_teacher: "登入教師端",
    default_pw_hint: "第一次使用的預設密碼是 <b>teacher</b>，登入後請到「設定」修改。",
    logging_in: "登入中…",
    logout: "登出",
    search_ph: "搜尋講義與考題，例如「AVL 旋轉」「合併排序」",
    nav_home: "首頁",
    nav_practice: "考古題練習",
    nav_exams: "歷屆題庫",
    nav_chapters: "全部章節",
    nav_dash: "卡關總覽",
    nav_students: "學生",
    nav_points: "重點管理",
    nav_lectures: "講義",
    nav_bank: "題庫",
    nav_settings: "設定",
    morning: "早安",
    afternoon: "午安",
    evening: "晚安",
    home_lead: "從考過最多次的主題開始，讀完講義再做考古題。",
    pages_read: "頁已讀",
    minutes: "分鐘",
    know_exams: "考古題會了",
    continue_read: "繼續閱讀",
    today_tip: "今天的建議",
    focus_topics: "考前重點主題",
    all_chapters: "全部章節",
    close: "關閉",
    show_ans: "看解答",
    know: "會了",
    dont_know: "不會",
    err_connect: "連不到伺服器，請確認「啟動.bat」的視窗還開著",
    err_relogin: "請重新登入",
    err_generic: "發生錯誤",
    err_load_title: "無法載入",
    retry: "重試",
    hero_title: "考前知道讀哪裡，<br>老師知道大家卡在哪。",
    hero_tag: "資料結構講義重點、歷屆考題定位與學習卡關分析",
    hero_b1: "9 章講義依主題整理，每個主題都有重點與考過的題目",
    hero_b2: "155 題考古題可直接練習，標記會與不會",
    hero_b3: "老師即時看到哪個主題最多人卡住",
    hero_school: "國立彰化師範大學 資訊工程學系 專題",
    src_course_full: "本課程考古題",
    src_slides_full: "研究所（講義內）",
    src_bank_full: "研究所（題庫）",
    src_course_short: "本課程",
    src_grad_short: "研究所",
    exam_course_title: "{title} 第 {no} 題",
    exam_bank_title: "{title}・{no}",
    exam_slides_title: "{title}（講義 p.{page}）",
    img_first_msg: "這題以公式為主，文字擷取不完整，請看原始頁面。",
    no_ans_course: "老師沒有提供這題的解答，可以看下方的相似題詳解。",
    no_ans_other: "這題沒有附解答。",
    similar_course: "出題來源與相似題",
    similar_other: "本課程考過類似的題目",
    similarity_pct: "相似度 {pct}%",
    orig_slides: "講義原頁",
    orig_exam: "原始試卷",
    jump_page: "到講義第 {page} 頁",
    practice_topic: "練習這個主題",
    toast_cleared: "已取消標記",
    toast_know: "標記為會了",
    toast_dont_know: "標記為不會，之後可以在練習模式複習",
    focus_weak: "需加強",
    focus_todo: "還沒讀",
    focus_doing: "進行中",
    focus_done: "完成",
    chapter_unit: "第 {ch} 章",
    topic_unit: "{topic}",
    page_unit: "第 {page} 頁",
    continue_page: "從第 {page} 頁繼續",
    not_started_title: "還沒開始讀",
    not_started_desc: "建議從「{name}」開始，它是本課程考最多次的主題之一。",
    start_chapter: "開始讀第 {ch} 章",
    tested_n: "本課程考過 {n} 題",
    tested_short: "考過 {n} 題",
    tip_weak: "你有 {n} 題標記不會，先回講義看重點再練一次。",
    tip_todo: "還沒讀過這個主題，先看講義再試著練習考古題。",
    tip_doing: "繼續把這個主題的考古題練完。",
    all_done: "都完成了，做得好！",
    read_slides: "讀講義",
    practice_n: "練習 {n} 題",
    practice_btn: "練習",
    focus_hint: "依本課程考過的題數排序，需加強的在前",
    topic_progress: "第 {ch} 章・讀了 {seen}/{pages} 頁・練習 會 {know}{dk}",
    topic_dk_part: "、不會 {n}",
    crowd_title: "大家最常卡在這裡",
    crowd_hint: "匿名統計，至少 {k} 人才顯示",
    stuck_people: "{n} 人卡住",
    no_course_exams: "本課程沒考過",
    grad_short_n: "研究所 {n}",
    seen_pages_n: "已讀 {seen}/{pages} 頁",
    pages_topics_n: "{pages} 頁・{topics} 個主題",
    no_slides_only_exams: "沒有講義，只有考題與重點",
    chapters_lead: "講義依主題整理；紅色標籤是本課程歷屆考卷考過的題數。",
    back_btn: "返回",
    view_stuck_pages: "看卡住的頁",
    points_heading: "重點",
    exams_count_heading: "考題（{n}）",
    no_chapter_exams: "這一章沒有考題。",
    no_points_topic: "這個主題還沒有整理重點。",
    teacher_added: "老師補充",
    no_topic_exams: "這個主題目前沒有收錄考題。",
    course_exams_n: "本課程考過 {n} 題",
    grad_exams_n: "研究所考題 {n} 題",
    n_q_short: "{n}題",
    extra_exam_topics: "延伸考題主題",
    slide_alt: "第 {page} 頁投影片",
    slide_zoom_title: "點擊放大",
    prev_page_aria: "上一頁",
    page_counter: "第 {page} 頁（{cur}/{total}）",
    next_page_aria: "下一頁",
    marked_stuck: "已標記看不懂",
    mark_stuck: "看不懂",
    marked_ok: "已懂",
    mark_ok: "懂了",
    zoom_btn: "放大",
    strip_title: "第 {page} 頁{stuck}{exam}",
    strip_stuck: "・看不懂",
    strip_exam: "・有考題",
    tab_points: "重點",
    tab_exams: "相關考題（{n}）",
    cur_topic_label: "目前主題",
    practice_topic_n: "練習這個主題（{n} 題）",
    no_page_exams: "這一頁沒有直接對應的考題。",
    toast_unstuck: "已取消「看不懂」標記",
    toast_stuck: "已標記「看不懂」，老師會在統計中看到匿名卡關",
    toast_ok: "已標記「懂了」",
    toast_ok_cancel: "已取消標記",
    no_chapter_stuck: "這一章目前沒有標記看不懂的頁面",
    lb_img_alt: "第 {page} 頁放大",
    lb_prev: "上一頁",
    lb_page_label: "第 {page} 頁{topic}",
    lb_next: "下一頁",
    pmode_all: "全部本課程考古題（{n}）",
    pmode_dont_know: "只練標記「不會」的",
    pmode_unseen: "只練還沒做過的",
    pmode_topic: "依主題練習",
    select_topic_ph: "選擇主題…",
    reshuffle_btn: "重新洗牌",
    empty_pool_title: "這個條件下沒有題目",
    empty_pool_desc: "可以切換其他練習範圍或重新洗牌。",
    round_done: "本回合完成",
    round_summary: "標記「會了」{know} 題、標記「不會」{dk} 題。",
    retry_weak_n: "重練剛才不會的（{n}）",
    practice_again: "再練一輪",
    practice_lead: "先自己想一想再看解答，並誠實標記會或不會。",
    progress_n: "進度 {cur} / {total}",
    view_orig_page: "看原始試卷／頁面",
    no_ans_hint: "這題沒有附解答，可參考相似題或回講義確認。",
    exams_lead: "共 {n} 題（本課程與研究所考題），點擊任一題可看詳解與相似題。",
    all_n: "全部（{n}）",
    course_n: "本課程（{n}）",
    bank_n: "研究所題庫（{n}）",
    all_chapters_opt: "全部章節",
    all_status_opt: "全部作答狀態",
    filter_kw_ph: "篩選關鍵字…",
    no_matching_exams: "沒有符合的考題",
    no_matching_exams_desc: "試著調整來源、章節或關鍵字條件。",
    search_heading: "搜尋「{q}」",
    search_found_n: "找到 {n} 筆相關結果",
    badge_slide: "講義",
    search_page_label: "第 {ch} 章・第 {page} 頁{title}",
    badge_topic: "主題",
    search_topic_label: "第 {ch} 章・{name}",
    no_search_title: "找不到相關內容",
    no_search_desc: "換個關鍵字試試，例如「堆積」「最短路徑」「雜湊」。",
    days_7: "近 7 天",
    days_30: "近 30 天",
    days_all: "全部",
    dash_lead: "學生閱讀、卡關與考古題作答彙整（停留超過 {sec} 秒視為久停）",
    export_csv: "匯出 CSV",
    kpi_active: "活躍學生",
    kpi_active_sub: "累計 {n} 位學生",
    kpi_stuck: "標記看不懂",
    kpi_stuck_sub: "{n} 位學生曾標記",
    kpi_mins: "總閱讀時長",
    kpi_mins_unit: "分鐘",
    kpi_att: "練習作答數",
    kpi_att_sub: "會了 {know}／不會 {dk}",
    tips_heading: "教學提醒",
    hot_topics_heading: "卡關指數最高的主題",
    hot_topics_hint: "點擊主題列可看逐頁明細與補充重點",
    th_ch_topic: "章／主題",
    th_seen: "看過",
    th_stuck: "看不懂",
    th_long: "久停",
    th_mins: "分鐘",
    th_index: "卡關指數",
    stuck_slides_heading: "最常被標記「看不懂」的投影片",
    th_slide: "投影片",
    th_avg_sec: "平均秒數",
    slide_row_title: "第 {ch} 章・第 {page} 頁",
    people_n: "{n} 人",
    topic_idx_label: "卡關指數 {idx}",
    open_slides_btn: "開啟講義",
    per_page_heading: "逐頁狀況",
    th_page_no: "頁碼",
    th_avg_s: "平均秒",
    add_note_heading: "新增老師補充重點",
    add_note_ph: "輸入補充說明…",
    add_btn: "新增",
    toast_note_added: "已新增補充重點",
    students_lead: "各學生閱讀頁數、累計時長與考古題自評狀況",
    th_sno: "學號",
    th_name: "姓名",
    th_read_pages: "已讀頁數",
    th_practice_kd: "練習（會／不會）",
    th_last_seen: "最近活動",
    points_lead: "檢視與新增各章節主題的重點提示",
    n_points: "{n} 條重點",
    del_btn_title: "刪除",
    no_points_yet: "尚無重點",
    add_point_ph: "新增重點…",
    toast_deleted: "已刪除",
    change_pw_heading: "修改教師密碼",
    pw_rule: "至少 6 個字元{def}",
    pw_default_tag: "（目前仍使用預設密碼）",
    new_pw_ph: "輸入新密碼",
    update_pw_btn: "更新密碼",
    toast_pw_updated: "密碼已更新",
    demo_heading: "示範資料",
    demo_desc: "產生或清除測試用的學生閱讀與作答紀錄。",
    mk_demo_btn: "產生示範資料",
    clr_demo_btn: "清除示範資料",
    toast_demo_mk: "已產生示範資料",
    toast_demo_clr: "已清除示範資料",
  },
  en: {
    app_name: "KeWen",
    role_student_sub: "Data Structures",
    role_teacher_sub: "Instructor",
    student: "Student",
    teacher: "Instructor",
    teacher_acc: "Instructor Account",
    friend: "Student",
    guest: "Guest",
    login: "Sign In",
    login_hint: "First-time students can enter their student ID directly—no sign-up needed.",
    student_no: "Student ID",
    student_no_ph: "e.g. S1154001",
    name_opt: "Name (optional)",
    name_ph: "Shown on home",
    start_use: "Get Started",
    demo_acc: "Try Demo Student",
    teacher_pw: "Instructor Password",
    login_teacher: "Sign In as Instructor",
    default_pw_hint: "Default password on first run is <b>teacher</b>; change it in Settings.",
    logging_in: "Signing in…",
    logout: "Sign Out",
    search_ph: 'Search slides & exams, e.g. "AVL rotation", "merge sort"',
    nav_home: "Home",
    nav_practice: "Practice",
    nav_exams: "Past Exams",
    nav_chapters: "Chapters",
    nav_dash: "Overview",
    nav_students: "Students",
    nav_points: "Key Points",
    nav_lectures: "Slides",
    nav_bank: "Question Bank",
    nav_settings: "Settings",
    morning: "Good morning",
    afternoon: "Good afternoon",
    evening: "Good evening",
    home_lead: "Start with high-frequency topics, review the slides, then practice past exams.",
    pages_read: "pages read",
    minutes: "mins",
    know_exams: "mastered",
    continue_read: "Continue Reading",
    today_tip: "Today's Pick",
    focus_topics: "Priority Topics",
    all_chapters: "All Chapters",
    close: "Close",
    show_ans: "Show Solution",
    know: "Know",
    dont_know: "Don't Know",
    err_connect: "Cannot reach the server. Please make sure the server window is still open.",
    err_relogin: "Please sign in again.",
    err_generic: "Something went wrong.",
    err_load_title: "Failed to load",
    retry: "Retry",
    hero_title: "Know where to study before exams,<br>and where students get stuck.",
    hero_tag: "Data Structures slide key points, past exam mapping & struggle analytics",
    hero_b1: "9 chapters organized by topic with key points and past exam questions",
    hero_b2: "155 past exam questions to practice and mark Know or Don't Know",
    hero_b3: "Real-time instructor view of which topics trip students up most",
    hero_school: "National Changhua University of Education · CSIE Capstone",
    src_course_full: "Course Past Exam",
    src_slides_full: "Grad Exam (In Slides)",
    src_bank_full: "Grad Exam (Bank)",
    src_course_short: "Course",
    src_grad_short: "Grad",
    exam_course_title: "{title} · Q{no}",
    exam_bank_title: "{title} · {no}",
    exam_slides_title: "{title} (Slide p.{page})",
    img_first_msg: "This question relies mainly on formulas and has incomplete extracted text. Please view the original page.",
    no_ans_course: "No solution was provided for this question. Check similar questions below for details.",
    no_ans_other: "No solution provided for this question.",
    similar_course: "Source & Similar Questions",
    similar_other: "Similar Questions in This Course",
    similarity_pct: "{pct}% match",
    orig_slides: "Original Slide",
    orig_exam: "Original Exam Sheet",
    jump_page: "Go to Slide p.{page}",
    practice_topic: "Practice This Topic",
    toast_cleared: "Mark cleared",
    toast_know: "Marked as Know",
    toast_dont_know: "Marked as Don't Know—review it anytime in Practice",
    focus_weak: "Needs Work",
    focus_todo: "Unread",
    focus_doing: "In Progress",
    focus_done: "Done",
    chapter_unit: "Ch. {ch}",
    topic_unit: "{topic}",
    page_unit: "Page {page}",
    continue_page: "Continue from Page {page}",
    not_started_title: "Not started yet",
    not_started_desc: 'Start with "{name}"—it is one of the most frequently tested topics in this course.',
    start_chapter: "Start Chapter {ch}",
    tested_n: "Ch. {ch} · {n} tested in course",
    tested_short: "{n} tested",
    tip_weak: "You marked {n} as Don't Know. Review the slide key points first, then try again.",
    tip_todo: "You haven't read this topic yet. Check the slides first, then try past exams.",
    tip_doing: "Keep going to finish the past exam questions for this topic.",
    all_done: "All caught up—great job!",
    read_slides: "Read Slides",
    practice_n: "Practice {n}",
    practice_btn: "Practice",
    focus_hint: "Sorted by course exam frequency; needs-work topics first",
    topic_progress: "Ch. {ch} · Read {seen}/{pages} pp · Practice Know {know}{dk}",
    topic_dk_part: ", Don't Know {n}",
    crowd_title: "Common Trouble Spots",
    crowd_hint: "Anonymous stats; shown when at least {k} students are affected",
    stuck_people: "{n} stuck",
    no_course_exams: "Not tested in course",
    grad_short_n: "Grad {n}",
    seen_pages_n: "Read {seen}/{pages} pp",
    pages_topics_n: "{pages} pp · {topics} topics",
    no_slides_only_exams: "No slides—exam questions & key points only",
    chapters_lead: "Slides grouped by topic; red badges show question counts from this course's past exams.",
    back_btn: "Back",
    view_stuck_pages: "Stuck Pages",
    points_heading: "Key Points",
    exams_count_heading: "Exams ({n})",
    no_chapter_exams: "No exam questions in this chapter.",
    no_points_topic: "No key points summarized for this topic yet.",
    teacher_added: "Instructor Note",
    no_topic_exams: "No exam questions mapped to this topic yet.",
    course_exams_n: "{n} tested in this course",
    grad_exams_n: "{n} graduate exam questions",
    n_q_short: "{n}Q",
    extra_exam_topics: "Additional Exam Topics",
    slide_alt: "Slide page {page}",
    slide_zoom_title: "Click to zoom",
    prev_page_aria: "Previous page",
    page_counter: "Page {page} ({cur}/{total})",
    next_page_aria: "Next page",
    marked_stuck: "Marked Stuck",
    mark_stuck: "Stuck",
    marked_ok: "Understood",
    mark_ok: "Got It",
    zoom_btn: "Zoom",
    strip_title: "Page {page}{stuck}{exam}",
    strip_stuck: " · Stuck",
    strip_exam: " · Has Exam",
    tab_points: "Key Points",
    tab_exams: "Related Exams ({n})",
    cur_topic_label: "Current Topic",
    practice_topic_n: "Practice This Topic ({n})",
    no_page_exams: "No exam questions directly linked to this page.",
    toast_unstuck: "Removed Stuck mark",
    toast_stuck: "Marked as Stuck—shown anonymously in instructor analytics",
    toast_ok: "Marked as Understood",
    toast_ok_cancel: "Mark cleared",
    no_chapter_stuck: "No pages marked Stuck in this chapter",
    lb_img_alt: "Page {page} zoomed",
    lb_prev: "Previous",
    lb_page_label: "Page {page}{topic}",
    lb_next: "Next",
    pmode_all: "All Course Exams ({n})",
    pmode_dont_know: "Don't Know Only",
    pmode_unseen: "Unattempted Only",
    pmode_topic: "By Topic",
    select_topic_ph: "Select a topic…",
    reshuffle_btn: "Shuffle",
    empty_pool_title: "No questions match this filter",
    empty_pool_desc: "Try another practice filter or shuffle again.",
    round_done: "Round Complete",
    round_summary: "Marked Know: {know}, Don't Know: {dk}.",
    retry_weak_n: "Retry Don't Know ({n})",
    practice_again: "Practice Again",
    practice_lead: "Think it through before viewing the solution, and mark honestly.",
    progress_n: "Progress {cur} / {total}",
    view_orig_page: "View Original Sheet / Page",
    no_ans_hint: "No solution attached; check similar questions or review the slides.",
    exams_lead: "{n} questions total (course & graduate exams). Click any item for solutions & similar questions.",
    all_n: "All ({n})",
    course_n: "Course ({n})",
    bank_n: "Grad Bank ({n})",
    all_chapters_opt: "All Chapters",
    all_status_opt: "All Statuses",
    filter_kw_ph: "Filter keyword…",
    no_matching_exams: "No matching exam questions",
    no_matching_exams_desc: "Try adjusting the source, chapter, or keyword filter.",
    search_heading: 'Search "{q}"',
    search_found_n: "{n} matching results",
    badge_slide: "Slide",
    search_page_label: "Ch. {ch} · Page {page}{title}",
    badge_topic: "Topic",
    search_topic_label: "Ch. {ch} · {name}",
    no_search_title: "No results found",
    no_search_desc: 'Try another keyword, such as "heap", "shortest path", or "hashing".',
    days_7: "Last 7 Days",
    days_30: "Last 30 Days",
    days_all: "All Time",
    dash_lead: "Reading, struggle, and practice summary (dwell > {sec}s counts as long dwell)",
    export_csv: "Export CSV",
    kpi_active: "Active Students",
    kpi_active_sub: "{n} total students",
    kpi_stuck: "Stuck Marks",
    kpi_stuck_sub: "{n} students marked",
    kpi_mins: "Total Study Time",
    kpi_mins_unit: "mins",
    kpi_att: "Practice Attempts",
    kpi_att_sub: "Know {know} / Don't Know {dk}",
    tips_heading: "Teaching Alerts",
    hot_topics_heading: "Highest Struggle Index Topics",
    hot_topics_hint: "Click a row for page-by-page breakdown & key points",
    th_ch_topic: "Chapter / Topic",
    th_seen: "Seen",
    th_stuck: "Stuck",
    th_long: "Long Dwell",
    th_mins: "Mins",
    th_index: "Struggle Index",
    stuck_slides_heading: "Most Frequently Marked Stuck Slides",
    th_slide: "Slide",
    th_avg_sec: "Avg Sec",
    slide_row_title: "Ch. {ch} · Page {page}",
    people_n: "{n}",
    topic_idx_label: "Struggle Index {idx}",
    open_slides_btn: "Open Slides",
    per_page_heading: "Page Breakdown",
    th_page_no: "Page",
    th_avg_s: "Avg s",
    add_note_heading: "Add Instructor Key Point",
    add_note_ph: "Enter supplementary note…",
    add_btn: "Add",
    toast_note_added: "Key point added",
    students_lead: "Pages read, study minutes, and self-assessment per student",
    th_sno: "Student ID",
    th_name: "Name",
    th_read_pages: "Pages Read",
    th_practice_kd: "Practice (Know / Don't Know)",
    th_last_seen: "Last Active",
    points_lead: "View and add key points for each chapter and topic",
    n_points: "{n} points",
    del_btn_title: "Delete",
    no_points_yet: "No key points yet",
    add_point_ph: "Add a key point…",
    toast_deleted: "Deleted",
    change_pw_heading: "Change Instructor Password",
    pw_rule: "At least 6 characters{def}",
    pw_default_tag: " (still using default password)",
    new_pw_ph: "Enter new password",
    update_pw_btn: "Update Password",
    toast_pw_updated: "Password updated",
    demo_heading: "Demo Data",
    demo_desc: "Generate or clear sample student reading and practice records.",
    mk_demo_btn: "Generate Demo Data",
    clr_demo_btn: "Clear Demo Data",
    toast_demo_mk: "Demo data generated",
    toast_demo_clr: "Demo data cleared",
  },
};

function applyLangMeta() {
  document.documentElement.lang = LANG === "zh" ? "zh-Hant" : "en";
  document.title = LANG === "zh" ? "課問 KeWen" : "KeWen";
}
applyLangMeta();
const t = (k, vars = {}) => {
  const dict = I18N[LANG] || I18N.zh;
  let s = dict[k] ?? I18N.zh[k] ?? k;
  for (const [ak, av] of Object.entries(vars)) s = s.replaceAll(`{${ak}}`, av);
  return s;
};
function toggleLang() {
  LANG = LANG === "zh" ? "en" : "zh";
  store.set("lang", LANG);
  applyLangMeta();
  $("#root").innerHTML = "";
  route();
}
const langBtnHtml = () => `<button type="button" class="lang-btn" id="langToggle" title="Switch language / 切換語言">${LANG === "zh" ? "EN" : "中文"}</button>`;

async function api(path, body) {
  const opt = { headers: { "X-Token": TOKEN || "" } };
  if (body !== undefined) { opt.method = "POST"; opt.body = JSON.stringify(body); opt.headers["Content-Type"] = "application/json"; }
  let r;
  try { r = await fetch(path, opt); } catch (e) { throw new Error(t("err_connect")); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") { setToken(null); ME = null; go("/login"); throw new Error(t("err_relogin")); }
  if (!r.ok) throw new Error(j.error || t("err_generic"));
  return j;
}
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove("show"), 2200); }
function setToken(tok) { TOKEN = tok; try { tok ? localStorage.setItem("kw_token", tok) : localStorage.removeItem("kw_token"); } catch (e) { } }
async function loadExams(force) {
  if (!S.exams || force) S.exams = (await api("/api/exams")).exams;
  if (ME && ME.role === "student") S.attempts = (await api("/api/attempts")).attempts;
  return S.exams;
}
async function setAttempt(e, result) {
  const prev = S.attempts[e.key];
  if (result === "clear") delete S.attempts[e.key]; else S.attempts[e.key] = result;
  try { await api("/api/attempt", { key: e.key, result }); } catch (err) { if (prev) S.attempts[e.key] = prev; else delete S.attempts[e.key]; toast(err.message); }
}

// ===================== 行為紀錄（停留時間、看不懂）=====================
const tracker = {
  queue: [], page: null, acc: 0, lastAct: Date.now(),
  start(pid) { this.stop(); this.page = pid; this.acc = 0; this.push({ type: "view", page_id: pid }); },
  stop() { if (this.page && this.acc >= 2) this.push({ type: "dwell", page_id: this.page, seconds: Math.round(this.acc) }); this.page = null; this.acc = 0; },
  push(e) { if (ME && ME.role === "student") this.queue.push(e); },
  async flush(beacon) {
    if (!this.queue.length || !TOKEN) return;
    const events = this.queue.splice(0);
    if (beacon && navigator.sendBeacon) { navigator.sendBeacon("/api/events?token=" + encodeURIComponent(TOKEN), JSON.stringify({ events })); return; }
    try { await api("/api/events", { events }); } catch (e) { this.queue.unshift(...events); }
  },
};
setInterval(() => { if (tracker.page && document.visibilityState === "visible" && Date.now() - tracker.lastAct < 120000) tracker.acc += 1; }, 1000);
setInterval(() => { if (tracker.page && tracker.acc >= 30) { const p = tracker.page; tracker.stop(); tracker.page = p; } tracker.flush(); }, 15000);
["mousemove", "keydown", "scroll", "touchstart", "click"].forEach(ev => addEventListener(ev, () => tracker.lastAct = Date.now(), { passive: true }));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { const p = tracker.page; tracker.stop(); tracker.page = p; tracker.flush(true); } });
addEventListener("pagehide", () => { tracker.stop(); tracker.flush(true); });

// ===================== 路由（網址 #/…，瀏覽器上一頁可用）=====================
function go(path) { if (location.hash !== "#" + path) location.hash = path; else route(); }
function parseHash() {
  const h = location.hash.slice(1) || "/";
  const [p, q] = h.split("?");
  return { path: p, parts: p.split("/").filter(Boolean), q: new URLSearchParams(q || "") };
}
let KEYHANDLER = null;
async function route() {
  const { path, parts, q } = parseHash();
  KEYHANDLER = null;
  closeOverlay();
  if (parts[0] !== "chapter") tracker.stop();
  if (!ME) { if (path !== "/login") return go("/login"); return viewLogin(); }
  if (path === "/login" || path === "/") return go(ME.role === "teacher" ? "/t/dash" : "/home");
  renderShell(parts);
  const page = $("#page");
  page.innerHTML = '<div class="skeleton" style="height:120px;margin-top:20px"></div><div class="skeleton" style="height:260px;margin-top:16px"></div>';
  scrollTo(0, 0);
  const views = {
    home: () => viewHome(page), chapter: () => viewChapter(page, +parts[1], q), practice: () => viewPractice(page, q),
    exams: () => viewExams(page, q), search: () => viewSearch(page, q.get("q") || ""), chapters: () => viewChapters(page),
    t: () => ({ dash: viewDash, students: viewStudents, points: viewPoints, settings: viewSettings }[parts[1]] || viewDash)(page),
  };
  try { await (views[parts[0]] || views.home)(); }
  catch (e) { page.innerHTML = `<div class="empty">${ic("help")}<h3>${esc(t("err_load_title"))}</h3><p>${esc(e.message)}</p><button class="btn" onclick="route()">${esc(t("retry"))}</button></div>`; }
}
addEventListener("hashchange", route);
addEventListener("keydown", e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (e.key === "Escape" && closeOverlay()) return;
  if (!typing && e.key === "/" && $("#q")) { e.preventDefault(); $("#q").focus(); return; }
  if (!typing && KEYHANDLER && !$(".overlay") && !e.ctrlKey && !e.metaKey && !e.altKey) KEYHANDLER(e);
});

// ===================== 外框 =====================
const getNav = () => ({
  student: [["/home", "home", t("nav_home")], ["/practice", "target", t("nav_practice")], ["/exams", "list", t("nav_exams")], ["/chapters", "book", t("nav_chapters")]],
  teacher: [["/t/dash", "chart", t("nav_dash")], ["/t/students", "users", t("nav_students")], ["/t/points", "edit", t("nav_points")], ["/chapters", "book", t("nav_lectures")], ["/exams", "list", t("nav_bank")], ["/t/settings", "gear", t("nav_settings")]],
});
function renderShell(parts) {
  const cur = "/" + parts.join("/");
  const items = getNav()[ME.role];
  const isOn = p => cur === p || (p === "/chapters" && parts[0] === "chapter") || (p === "/home" && parts[0] === "home");
  if (!$("#page")) {
    const initial = ME.role === "teacher" ? (LANG === "en" ? "T" : "師") : (ME.name ? ME.name.slice(0, 1) : (LANG === "en" ? "S" : "學"));
    $("#root").innerHTML = `
    <div class="shell">
      <aside class="side">
        <div class="brand" data-go="${items[0][0]}"><span class="mark">課</span><span>${esc(t("app_name"))}<small>${ME.role === "teacher" ? esc(t("role_teacher_sub")) : esc(t("role_student_sub"))}</small></span></div>
        <div id="nav"></div>
        <div class="grow"></div>
        <div class="me"><span class="avatar">${esc(initial)}</span><span class="who"><b>${ME.role === "teacher" ? esc(t("teacher")) : esc(ME.name || t("friend"))}</b><span>${ME.role === "teacher" ? esc(t("teacher_acc")) : esc(ME.student_no)}</span></span>
          <button class="btn ghost iconbtn" id="logout" title="${esc(t("logout"))}" aria-label="${esc(t("logout"))}">${ic("logout")}</button></div>
      </aside>
      <div class="main">
        <div class="mobile-bar"><div class="brand" data-go="${items[0][0]}"><span class="mark">課</span>${esc(t("app_name"))}</div><div class="spacer"></div>${langBtnHtml()}<button class="btn ghost iconbtn" id="logout2" aria-label="${esc(t("logout"))}">${ic("logout")}</button></div>
        <div class="topbar" id="topbar">
          <form class="searchbox" id="sf" role="search">${ic("search", "sm")}<input id="q" placeholder="${esc(t("search_ph"))}" autocomplete="off"><span class="kbd">/</span></form>
          ${langBtnHtml()}
        </div>
        <div class="page" id="page"></div>
      </div>
      <nav class="tabbar" id="tabbar"></nav>
    </div>`;
    $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
    $("#logout").onclick = $("#logout2").onclick = logout;
    $$("#langToggle").forEach(b => b.onclick = toggleLang);
    $("#sf").onsubmit = e => { e.preventDefault(); const v = $("#q").value.trim(); if (v) go("/search?q=" + encodeURIComponent(v)); };
    addEventListener("scroll", () => $("#topbar") && $("#topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
  }
  $("#nav").innerHTML = items.map(([p, i, lbl]) => `<button class="nav-item ${isOn(p) ? "on" : ""}" data-p="${p}">${ic(i)}${lbl}</button>`).join("");
  $("#tabbar").innerHTML = items.slice(0, 5).map(([p, i, lbl]) => `<button class="${isOn(p) ? "on" : ""}" data-p="${p}">${ic(i)}${lbl.replace("考古題", "")}</button>`).join("");
  $$("#nav [data-p], #tabbar [data-p]").forEach(b => b.onclick = () => go(b.dataset.p));
  if (parts[0] !== "search") $("#q").value = "";
}
async function logout() {
  tracker.stop(); await tracker.flush();
  try { await api("/api/logout", {}); } catch (e) { }
  setToken(null); ME = null; S.exams = null; S.attempts = {};
  $("#root").innerHTML = ""; go("/login");
}
async function loadMe() { const r = await api("/api/me"); ME = r.user; if (ME) ME.default_pw = r.default_pw; }

// ===================== 登入 =====================
function viewLogin() {
  const last = store.get("last_student", { no: "", name: "" });
  let role = store.get("last_role", "student");
  $("#root").innerHTML = `
  <div class="login">
    <section class="login-hero">
      <div class="brand" style="color:#fff;padding:0"><span class="mark" style="background:#fff;color:var(--brand)">課</span>${esc(t("app_name"))}</div>
      <div>
        <h1>${t("hero_title")}</h1>
        <p class="tag">${esc(t("hero_tag"))}</p>
        <ul>
          <li>${ic("book")}<span>${esc(t("hero_b1"))}</span></li>
          <li>${ic("target")}<span>${esc(t("hero_b2"))}</span></li>
          <li>${ic("chart")}<span>${esc(t("hero_b3"))}</span></li>
        </ul>
      </div>
      <p style="opacity:.7;font-size:13px;margin:0">${esc(t("hero_school"))}</p>
    </section>
    <section class="login-form">
      <div class="login-card">
        <div class="row" style="justify-content:space-between;align-items:center"><h2 style="font-size:22px">${esc(t("login"))}</h2>${langBtnHtml()}</div>
        <p class="muted" style="margin:4px 0 18px">${esc(t("login_hint"))}</p>
        <div class="seg" id="roleSeg"><button data-r="student">${esc(t("student"))}</button><button data-r="teacher">${esc(t("teacher"))}</button></div>
        <form id="lf"></form>
      </div>
    </section>
  </div>`;
  const draw = () => {
    $$("#roleSeg button").forEach(b => b.classList.toggle("on", b.dataset.r === role));
    $("#lf").innerHTML = role === "student" ? `
      <div><label class="lbl" for="sno">${esc(t("student_no"))}</label><input class="field" style="width:100%" id="sno" value="${esc(last.no)}" placeholder="${esc(t("student_no_ph"))}" autocomplete="username" required></div>
      <div><label class="lbl" for="sname">${esc(t("name_opt"))}</label><input class="field" style="width:100%" id="sname" value="${esc(last.name)}" placeholder="${esc(t("name_ph"))}"></div>
      <button class="btn primary lg block">${esc(t("start_use"))}</button>
      <button type="button" class="btn ghost block" id="guest">${ic("play", "sm")}${esc(t("demo_acc"))}</button>`
      : `
      <div><label class="lbl" for="tpw">${esc(t("teacher_pw"))}</label><input class="field" style="width:100%" id="tpw" type="password" autocomplete="current-password" required></div>
      <button class="btn primary lg block">${esc(t("login_teacher"))}</button>
      <p class="faint" style="margin:0">${t("default_pw_hint")}</p>`;
    const f = $("#lf");
    f.onsubmit = e => {
      e.preventDefault();
      if (role === "student") { const no = $("#sno").value.trim(), name = $("#sname").value.trim(); store.set("last_student", { no, name }); login({ role, student_no: no, name }); }
      else login({ role, password: $("#tpw").value });
    };
    if ($("#guest")) $("#guest").onclick = () => login({ role: "student", student_no: "guest", name: t("guest") });
    setTimeout(() => (role === "student" ? $("#sno") : $("#tpw")).focus(), 30);
  };
  $$("#roleSeg button").forEach(b => b.onclick = () => { role = b.dataset.r; store.set("last_role", role); draw(); });
  $("#langToggle").onclick = toggleLang;
  draw();
}
async function login(body) {
  try {
    const btn = $("#lf .primary"); if (btn) { btn.disabled = true; btn.textContent = t("logging_in"); }
    const r = await api("/api/login", body);
    setToken(r.token); await loadMe();
    $("#root").innerHTML = "";
    go(ME.role === "teacher" ? "/t/dash" : "/home");
  } catch (e) { toast(e.message); const btn = $("#lf .primary"); if (btn) { btn.disabled = false; btn.textContent = body.role === "student" ? t("start_use") : t("login_teacher"); } }
}

// ===================== 共用：考題 =====================
const getSrcMap = () => ({
  course: [t("src_course_full"), "hot"],
  slides: [t("src_slides_full"), "warn"],
  bank: [t("src_bank_full"), "warn"],
});
function examTitle(e) {
  if (e.source === "course") return t("exam_course_title", { title: e.exam_title, no: e.question_no });
  if (e.source === "bank") return t("exam_bank_title", { title: e.label || e.exam_title, no: e.question_no });
  return t("exam_slides_title", { title: e.exam_title, page: e.page_no });
}
const examText = e => e.text_quality === "image_first" ? t("img_first_msg") : (e.text || "");
const getStatusMap = () => ({ know: [t("know"), "ok"], dont_know: [t("dont_know"), "hot"] });
const statusPill = k => {
  const st = getStatusMap()[S.attempts[k]];
  return st ? `<span class="pill ${st[1]}">${st[0]}</span>` : "";
};
function examRow(e) {
  const srcMap = getSrcMap();
  return `<button class="exam-row" data-e="${e.id}"><div class="et"><span class="pill ${srcMap[e.source][1]}">${e.source === "course" ? esc(t("src_course_short")) : esc(t("src_grad_short"))}</span>${esc(examTitle(e))}${statusPill(e.key)}</div><div class="clip">${esc(examText(e))}</div></button>`;
}
function bindExams(el) { $$("[data-e]", el).forEach(x => x.onclick = () => openExam(+x.dataset.e)); }
function imgOf(e) {
  if (e.image) return "/exams/" + e.image;
  if (e.page_id) return `/pages/ch${String(e.chapter_id).padStart(2, "0")}_p${String(e.page_no).padStart(3, "0")}.jpg`;
  return null;
}
function overlay(html, cls = "") {
  closeOverlay();
  const o = document.createElement("div");
  o.className = "overlay " + cls;
  o.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
  o.onclick = ev => { if (ev.target === o) closeOverlay(); };
  document.body.appendChild(o);
  $$("[data-close]", o).forEach(b => b.onclick = closeOverlay);
  return o;
}
function closeOverlay() { const o = $(".overlay") || $(".lightbox"); if (o) { o.remove(); return true; } return false; }

async function openExam(id) {
  const exams = await loadExams();
  const e = exams.find(x => x.id === id);
  if (!e) return;
  tracker.push({ type: "exam_open", exam_id: e.id, page_id: e.page_id || null }); tracker.flush();
  const img = imgOf(e), student = ME.role === "student", srcMap = getSrcMap();
  const o = overlay(`
    <div class="dh"><span class="pill ${srcMap[e.source][1]}">${esc(srcMap[e.source][0])}</span><b style="flex:1">${esc(examTitle(e))}</b><button class="btn ghost iconbtn" data-close aria-label="${esc(t("close"))}">${ic("x")}</button></div>
    <div class="db">
      <div class="chips">${e.topics.map(tp => `<button class="pill brand" style="border:0;cursor:pointer" data-topic="${tp.chapter_id}:${tp.id}">${esc(t("chapter_unit", { ch: tp.chapter_id }))}・${esc(tp.name)}</button>`).join("")}</div>
      ${e.note ? `<div class="note">${ic("help", "sm")}<span>${esc(e.note)}</span></div>` : ""}
      <pre class="qtext">${esc(examText(e))}</pre>
      ${e.answer ? `<div><button class="btn" id="showAns">${ic("eye", "sm")}${esc(t("show_ans"))}</button><pre class="qtext ans" id="ans" hidden>${esc(e.answer)}</pre></div>` : `<p class="faint" style="margin:0">${esc(e.source === "course" ? t("no_ans_course") : t("no_ans_other"))}</p>`}
      ${e.links.length ? `<div><h3 style="margin-bottom:6px">${esc(e.source === "course" ? t("similar_course") : t("similar_other"))}</h3>${e.links.map(l => `<button class="exam-row" data-e="${l.id}"><div class="et">${ic("link", "sm")}${esc(l.source === "course" ? t("exam_course_title", { title: l.title, no: l.no }) : l.source === "bank" ? t("exam_bank_title", { title: l.title, no: l.no }) : l.title)}<span class="faint">${esc(t("similarity_pct", { pct: Math.round(l.score * 100) }))}</span></div></button>`).join("")}</div>` : ""}
      ${img ? `<details class="more" ${e.source === "slides" || e.text_quality === "image_first" ? "open" : ""}><summary>${ic("file", "sm")}${esc(e.source === "slides" ? t("orig_slides") : t("orig_exam"))}</summary><img class="figure" src="${img}" alt="${esc(t("orig_exam"))}" loading="lazy"></details>` : ""}
      <div class="row">
        ${student ? `<button class="btn hot ${S.attempts[e.key] === "dont_know" ? "on" : ""}" data-res="dont_know">${ic("help", "sm")}${esc(t("dont_know"))}</button><button class="btn okay ${S.attempts[e.key] === "know" ? "on" : ""}" data-res="know">${ic("check", "sm")}${esc(t("know"))}</button>` : ""}
        <span class="spacer"></span>
        ${e.page_id ? `<button class="btn" id="jump">${ic("book", "sm")}${esc(t("jump_page", { page: e.page_no }))}</button>` : ""}
        <button class="btn primary" id="practiceTopic">${ic("target", "sm")}${esc(t("practice_topic"))}</button>
      </div>
    </div>`);
  if ($("#showAns", o)) $("#showAns", o).onclick = () => { $("#ans", o).hidden = false; $("#showAns", o).remove(); };
  $$("[data-res]", o).forEach(b => b.onclick = async () => {
    const r = S.attempts[e.key] === b.dataset.res ? "clear" : b.dataset.res;
    await setAttempt(e, r);
    $$("[data-res]", o).forEach(x => x.classList.toggle("on", S.attempts[e.key] === x.dataset.res));
    toast(r === "clear" ? t("toast_cleared") : r === "know" ? t("toast_know") : t("toast_dont_know"));
  });
  if ($("#jump", o)) $("#jump", o).onclick = () => { closeOverlay(); go(`/chapter/${e.chapter_id}?page=${e.page_id}`); };
  $("#practiceTopic", o).onclick = () => { closeOverlay(); go(`/practice?topic=${e.topic_id || (e.topics[0] || {}).id}`); };
  $$("[data-topic]", o).forEach(b => b.onclick = () => { const [c, tpId] = b.dataset.topic.split(":"); closeOverlay(); go(`/chapter/${c}?topic=${tpId}`); });
  bindExams($(".db", o));
}

// ===================== 學生：首頁 =====================
function greet() { const h = new Date().getHours(); return h < 11 ? t("morning") : h < 18 ? t("afternoon") : t("evening"); }
const getFocusMap = () => ({
  weak: [t("focus_weak"), "hot"],
  todo: [t("focus_todo"), ""],
  doing: [t("focus_doing"), "warn"],
  done: [t("focus_done"), "ok"],
});
async function viewHome(page) {
  const [h, c] = await Promise.all([api("/api/home"), api("/api/chapters")]);
  S.chapters = c.chapters;
  const st = h.stats, last = h.last, focusMap = getFocusMap();
  page.innerHTML = `
    <div class="head"><div><h1>${esc(greet())}，${esc(ME.name || t("friend"))}</h1><p class="lead">${esc(t("home_lead"))}</p></div>
      <div class="stats"><span class="stat"><b>${st.pages}</b>${esc(t("pages_read"))}</span><span class="stat"><b>${st.minutes}</b>${esc(t("minutes"))}</span><span class="stat"><b>${st.know}/${h.total_course_exams}</b>${esc(t("know_exams"))}</span></div></div>
    <div class="grid g2">
      <div class="card">${last ? `
        <div class="row-head" style="margin-bottom:12px"><h2>${esc(t("continue_read"))}</h2></div>
        <div class="resume"><img src="/pages/ch${String(last.chapter_id).padStart(2, "0")}_p${String(last.page_no).padStart(3, "0")}.jpg" alt="">
          <div class="stack" style="gap:6px;min-width:0"><span class="faint">${esc(t("chapter_unit", { ch: last.chapter_id }))}・${esc(last.topic || "")}</span><b style="line-height:1.4">${esc(last.title || t("page_unit", { page: last.page_no }))}</b>
          <div><button class="btn primary" id="resume">${ic("play", "sm")}${esc(t("continue_page", { page: last.page_no }))}</button></div></div></div>`
      : (() => { const f = h.focus[0] || { chapter_id: 1, id: 105, name: "Big-O 漸進符號" }; return `<div class="empty" style="padding:20px">${ic("book")}<h3>${esc(t("not_started_title"))}</h3><p>${esc(t("not_started_desc", { name: f.name }))}</p><button class="btn primary" data-read="${f.chapter_id}:${f.id}">${esc(t("start_chapter", { ch: f.chapter_id }))}</button></div>`; })()}
      </div>
      <div class="card">
        <div class="row-head" style="margin-bottom:12px"><h2>${esc(t("today_tip"))}</h2></div>
        ${h.focus.length ? (() => { const f = h.focus[0]; return `
          <p style="margin:0 0 4px" class="faint">${esc(t("tested_n", { ch: f.chapter_id, n: f.exams }))}</p>
          <h2 style="font-size:20px;margin-bottom:6px">${esc(f.name)}</h2>
          <p class="muted" style="margin:0 0 14px">${esc(f.status === "weak" ? t("tip_weak", { n: f.dont_know }) : f.status === "todo" ? t("tip_todo") : t("tip_doing"))}</p>
          <div class="row"><button class="btn" data-read="${f.chapter_id}:${f.id}">${ic("book", "sm")}${esc(t("read_slides"))}</button><button class="btn primary" data-prac="${f.id}">${ic("target", "sm")}${esc(t("practice_n", { n: f.exams }))}</button></div>`; })() : `<p class="muted">${esc(t("all_done"))}</p>`}
      </div>
    </div>
    <div class="section">
      <div class="row-head"><h2>${esc(t("focus_topics"))}</h2><span class="faint">${esc(t("focus_hint"))}</span></div>
      <div class="card pad0">${h.focus.map(f => {
        const badge = focusMap[f.status] || [f.status, ""];
        return `
        <div class="focus-item"><span class="pill ${badge[1]}" style="min-width:56px;justify-content:center">${esc(badge[0])}</span>
          <div class="name"><b>${esc(f.name)}</b><span class="faint">${esc(t("topic_progress", { ch: f.chapter_id, seen: f.seen, pages: f.pages, know: f.know, dk: f.dont_know ? t("topic_dk_part", { n: f.dont_know }) : "" }))}</span></div>
          <span class="pill hot hide-sm">${ic("flame", "sm")}${esc(t("tested_short", { n: f.exams }))}</span>
          <button class="btn sm ghost" data-read="${f.chapter_id}:${f.id}">${esc(t("read_slides"))}</button><button class="btn sm" data-prac="${f.id}">${esc(t("practice_btn"))}</button></div>`;
      }).join("")}</div>
    </div>
    ${c.crowd.length ? `<div class="section"><div class="row-head"><h2>${esc(t("crowd_title"))}</h2><span class="faint">${esc(t("crowd_hint", { k: c.k }))}</span></div>
      <div class="card pad0">${c.crowd.map(x => `<div class="focus-item" style="cursor:pointer" data-read="${x.chapter_id}:${x.topic_id}">${ic("users", "sm")}<div class="name"><b>${esc(x.name)}</b><span class="faint">${esc(x.chapter)}</span></div><span class="pill hot">${esc(t("stuck_people", { n: x.stuck_users }))}</span></div>`).join("")}</div></div>` : ""}
    <div class="section"><div class="row-head"><h2>${esc(t("all_chapters"))}</h2></div>${chapterGrid(c.chapters)}</div>`;
  if ($("#resume")) $("#resume").onclick = () => go(`/chapter/${last.chapter_id}?page=${last.id}`);
  bindNav(page);
}
function chapterGrid(chs) {
  return `<div class="grid gauto">${chs.map(c => `
    <div class="card ch-card" data-ch="${c.id}" tabindex="0" role="button">
      <div class="ch-no">CHAPTER ${c.id}</div><div class="ch-title">${esc(c.title)}</div>
      <div class="row">${c.course_exams ? `<span class="pill hot">${esc(t("tested_short", { n: c.course_exams }))}</span>` : `<span class="pill">${esc(t("no_course_exams"))}</span>`}${c.grad_exams ? `<span class="pill warn">${esc(t("grad_short_n", { n: c.grad_exams }))}</span>` : ""}</div>
      ${c.pages ? `<div><div class="progress"><i style="width:${Math.round(100 * c.seen / c.pages)}%"></i></div><span class="faint">${ME.role === "student" ? esc(t("seen_pages_n", { seen: c.seen, pages: c.pages })) : esc(t("pages_topics_n", { pages: c.pages, topics: c.topics }))}</span></div>` : `<span class="faint">${esc(t("no_slides_only_exams"))}</span>`}
    </div>`).join("")}</div>`;
}
function bindNav(el) {
  $$("[data-ch]", el).forEach(x => { x.onclick = () => go("/chapter/" + x.dataset.ch); x.onkeydown = ev => { if (ev.key === "Enter") go("/chapter/" + x.dataset.ch); }; });
  $$("[data-read]", el).forEach(x => x.onclick = ev => { ev.stopPropagation(); const [c, tpId] = x.dataset.read.split(":"); go(`/chapter/${c}?topic=${tpId}`); });
  $$("[data-prac]", el).forEach(x => x.onclick = ev => { ev.stopPropagation(); go("/practice?topic=" + x.dataset.prac); });
}
async function viewChapters(page) {
  const c = await api("/api/chapters");
  page.innerHTML = `<div class="head"><div><h1>${esc(t("all_chapters"))}</h1><p class="lead">${esc(t("chapters_lead"))}</p></div></div>${chapterGrid(c.chapters)}`;
  bindNav(page);
}

// ===================== 學生：讀講義 =====================
const pointsHtml = tp => tp && tp.points.length
  ? `<ul class="points">${tp.points.map(k => `<li class="${k.source === "teacher" ? "teacher" : ""}">${esc(k.content)}${k.source === "teacher" ? ` <span class="pill brand">${esc(t("teacher_added"))}</span>` : ""}</li>`).join("")}</ul>`
  : `<p class="muted" style="margin:0">${esc(t("no_points_topic"))}</p>`;
function topicExams(d, tid) {
  const ex = d.exams.filter(e => e.topics.some(tp => tp.id === tid));
  if (!ex.length) return `<p class="muted" style="margin:0">${esc(t("no_topic_exams"))}</p>`;
  const c = ex.filter(e => e.source === "course"), g = ex.filter(e => e.source !== "course");
  return `${c.length ? `<p class="faint" style="margin:0">${esc(t("course_exams_n", { n: c.length }))}</p>${c.map(examRow).join("")}` : ""}${g.length ? `<p class="faint" style="margin:14px 0 0">${esc(t("grad_exams_n", { n: g.length }))}</p>${g.map(examRow).join("")}` : ""}`;
}
async function viewChapter(page, cid, q) {
  const [d] = await Promise.all([api("/api/chapter/" + cid), loadExams()]);
  d.exams = S.exams.filter(e => e.topics.some(tp => tp.chapter_id === cid));
  const pages = d.pages, student = ME.role === "student";
  const slideTopics = d.topics.filter(tp => tp.first_page), examOnly = d.topics.filter(tp => !tp.first_page);
  const head = `<div class="head" style="align-items:center"><div class="row" style="gap:12px"><button class="btn ghost iconbtn" onclick="history.length>1?history.back():go('/chapters')" aria-label="${esc(t("back_btn"))}">${ic("back")}</button>
    <div><p class="faint" style="margin:0">CHAPTER ${d.chapter.id}</p><h1>${esc(d.chapter.title)}</h1></div></div>
    ${pages.length && student ? `<button class="btn" id="jumpStuck">${ic("help", "sm")}${esc(t("view_stuck_pages"))}</button>` : ""}</div>`;
  if (!pages.length) {
    page.innerHTML = `${head}<div class="grid g2"><div class="card"><h2>${esc(t("points_heading"))}</h2><div class="stack" style="margin-top:12px">${d.topics.map(tp => `<div><b>${esc(tp.name)}</b><div style="margin-top:4px">${pointsHtml(tp)}</div></div>`).join("")}</div></div>
      <div class="card"><h2>${esc(t("exams_count_heading", { n: d.exams.length }))}</h2>${d.exams.length ? d.exams.map(examRow).join("") : `<p class="muted">${esc(t("no_chapter_exams"))}</p>`}</div></div>`;
    bindExams(page); return;
  }
  let idx = 0, panelTab = q.get("tab") || "points", stuckOnly = false;
  if (q.get("page")) { const i = pages.findIndex(p => p.id === +q.get("page")); if (i >= 0) idx = i; }
  else if (q.get("topic")) { const tp = d.topics.find(x => x.id === +q.get("topic")); if (tp && tp.first_page) { const i = pages.findIndex(p => p.page_no >= tp.first_page); if (i >= 0) idx = i; } }
  const curPage = () => pages[idx];
  const curTopic = () => { const p = curPage(); return d.topics.find(tp => tp.id === p.topic_id) || slideTopics.find(tp => tp.first_page <= p.page_no && (!tp.last_page || p.page_no <= tp.last_page)) || slideTopics[0]; };
  const pageExams = p => d.exams.filter(e => e.page_id === p.id || (!e.page_id && e.topics.some(tp => tp.id === (curTopic() && curTopic().id))));
  const render = () => {
    const p = curPage(), tp = curTopic(), ex = pageExams(p);
    const seenN = pages.filter(x => x.seen).length;
    page.innerHTML = `${head}
      <div class="reader">
        <aside class="card toc">
          <div class="faint" style="padding:4px 10px 8px">${esc(t("seen_pages_n", { seen: seenN, pages: pages.length }))}</div>
          ${slideTopics.map(item => {
            const on = tp && tp.id === item.id;
            const tpPages = pages.filter(x => x.topic_id === item.id);
            const seenT = tpPages.filter(x => x.seen).length;
            const pct = tpPages.length ? Math.round(100 * seenT / tpPages.length) : 0;
            return `<div class="toc-item ${on ? "on" : ""}" data-tid="${item.id}"><div style="flex:1;min-width:0"><div class="t">${esc(item.name)}</div><div class="bar"><i style="width:${pct}%"></i></div></div><div class="r">${item.course_exams ? esc(t("n_q_short", { n: item.course_exams })) : `p.${item.first_page}`}</div></div>`;
          }).join("")}
          ${examOnly.length ? `<div class="faint" style="padding:12px 10px 4px">${esc(t("extra_exam_topics"))}</div>${examOnly.map(item => `<div class="toc-item" data-prac="${item.id}"><div class="t">${esc(item.name)}</div><div class="r">${esc(t("n_q_short", { n: item.course_exams }))}</div></div>`).join("")}` : ""}
        </aside>
        <section class="card viewer">
          <img class="slide" id="slide" src="/pages/${esc(p.image)}" alt="${esc(t("slide_alt", { page: p.page_no }))}" title="${esc(t("slide_zoom_title"))}">
          <div class="tools">
            <button class="btn iconbtn" id="prev" ${idx === 0 ? "disabled" : ""} aria-label="${esc(t("prev_page_aria"))}">${ic("left")}</button>
            <span class="pageinfo">${esc(t("page_counter", { page: p.page_no, cur: idx + 1, total: pages.length }))}</span>
            <button class="btn iconbtn" id="next" ${idx === pages.length - 1 ? "disabled" : ""} aria-label="${esc(t("next_page_aria"))}">${ic("right")}</button>
            ${student ? `<button class="btn sm hot ${p.stuck ? "on" : ""}" id="btnStuck">${ic("help", "sm")}${esc(p.stuck ? t("marked_stuck") : t("mark_stuck"))}</button>
            <button class="btn sm okay ${p.understood ? "on" : ""}" id="btnOk">${ic("check", "sm")}${esc(p.understood ? t("marked_ok") : t("mark_ok"))}</button>` : ""}
            <span class="spacer"></span>
            <button class="btn sm ghost" id="zoom">${ic("expand", "sm")}<span class="kbd-hint">${esc(t("zoom_btn"))}</span></button>
          </div>
          <div class="strip" id="strip">${pages.map((x, i) => {
            if (stuckOnly && !x.stuck) return "";
            const hasEx = d.exams.some(e => e.page_id === x.id);
            return `<button class="${[i === idx ? "on" : "", x.seen ? "seen" : "", x.stuck ? "stuck" : "", hasEx ? "exam" : ""].filter(Boolean).join(" ")}" data-i="${i}" title="${esc(t("strip_title", { page: x.page_no, stuck: x.stuck ? t("strip_stuck") : "", exam: hasEx ? t("strip_exam") : "" }))}">${x.page_no}</button>`;
          }).join("")}</div>
        </section>
        <aside class="card panel">
          <div class="tabs" id="ptabs">
            <button data-tab="points" class="${panelTab === "points" ? "on" : ""}">${esc(t("tab_points"))}</button>
            <button data-tab="exams" class="${panelTab === "exams" ? "on" : ""}">${esc(t("tab_exams", { n: ex.length }))}</button>
          </div>
          <div class="body" id="pbody"></div>
        </aside>
      </div>`;
    drawPanel(tp, ex);
    bindReader(p, tp);
  };
  const drawPanel = (tp, ex) => {
    const b = $("#pbody");
    if (panelTab === "points") {
      b.innerHTML = `${tp ? `<p class="faint" style="margin:0 0 4px">${esc(t("cur_topic_label"))}</p><h3 style="margin-bottom:12px">${esc(tp.name)}</h3>` : ""}${pointsHtml(tp)}${tp && tp.course_exams ? `<div style="margin-top:16px"><button class="btn primary sm block" data-prac="${tp.id}">${ic("target", "sm")}${esc(t("practice_topic_n", { n: tp.course_exams }))}</button></div>` : ""}`;
    } else {
      b.innerHTML = ex.length ? ex.map(examRow).join("") : `<p class="muted" style="margin:0">${esc(t("no_page_exams"))}</p>`;
      bindExams(b);
    }
    bindNav(b);
  };
  const goPage = i => {
    if (i < 0 || i >= pages.length) return;
    idx = i; pages[idx].seen = true;
    tracker.start(pages[idx].id);
    render();
    const activeStrip = $(`#strip button[data-i="${idx}"]`);
    if (activeStrip) activeStrip.scrollIntoView({ behavior: "nearest", inline: "center" });
  };
  const bindReader = (p, tp) => {
    $("#prev").onclick = () => goPage(idx - 1);
    $("#next").onclick = () => goPage(idx + 1);
    $("#slide").onclick = $("#zoom").onclick = () => openLightbox(p, tp);
    $$("#strip button[data-i]").forEach(b => b.onclick = () => goPage(+b.dataset.i));
    $$(".toc [data-tid]").forEach(el => {
      el.onclick = () => {
        const item = d.topics.find(x => x.id === +el.dataset.tid);
        if (item && item.first_page) { const i = pages.findIndex(x => x.page_no >= item.first_page); if (i >= 0) goPage(i); }
      };
    });
    $$("#ptabs button").forEach(b => b.onclick = () => { panelTab = b.dataset.tab; render(); });
    if ($("#btnStuck")) $("#btnStuck").onclick = async () => {
      if (p.stuck) {
        p.stuck = false;
        tracker.push({ type: "unstuck", page_id: p.id });
        await tracker.flush();
        toast(t("toast_unstuck"));
      } else {
        p.stuck = true; p.understood = false;
        tracker.push({ type: "stuck", page_id: p.id });
        await tracker.flush();
        toast(t("toast_stuck"));
      }
      render();
    };
    if ($("#btnOk")) $("#btnOk").onclick = async () => {
      p.understood = !p.understood;
      if (p.understood) p.stuck = false;
      tracker.push({ type: "understood", page_id: p.id });
      await tracker.flush();
      toast(p.understood ? t("toast_ok") : t("toast_ok_cancel"));
      render();
    };
    bindNav(page);
  };
  if ($("#jumpStuck")) $("#jumpStuck").onclick = () => {
    const sPages = pages.filter(p => p.stuck);
    if (!sPages.length) return toast(t("no_chapter_stuck"));
    stuckOnly = !stuckOnly;
    const i = pages.findIndex(p => p.stuck);
    if (i >= 0) goPage(i); else render();
  };
  KEYHANDLER = e => {
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goPage(idx - 1); }
    else if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goPage(idx + 1); }
  };
  pages[idx].seen = true;
  tracker.start(pages[idx].id);
  render();
}
function openLightbox(p, tp) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.innerHTML = `<img src="/pages/${esc(p.image)}" alt="${esc(t("lb_img_alt", { page: p.page_no }))}"><div class="tools"><button class="btn sm" id="lbPrev">${ic("left", "sm")}${esc(t("lb_prev"))}</button><span>${esc(t("lb_page_label", { page: p.page_no, topic: tp ? "・" + tp.name : "" }))}</span><button class="btn sm" id="lbNext">${esc(t("lb_next"))}${ic("right", "sm")}</button><button class="btn sm" data-close>${ic("x", "sm")}${esc(t("close"))}</button></div>`;
  lb.onclick = ev => { if (ev.target === lb || ev.target.closest("[data-close]")) lb.remove(); };
  $("#lbPrev", lb).onclick = () => { lb.remove(); const prevBtn = $("#prev"); if (prevBtn && !prevBtn.disabled) prevBtn.click(); };
  $("#lbNext", lb).onclick = () => { lb.remove(); const nextBtn = $("#next"); if (nextBtn && !nextBtn.disabled) nextBtn.click(); };
  document.body.appendChild(lb);
}

// ===================== 學生：考古題練習 =====================
async function viewPractice(page, q) {
  const exams = await loadExams();
  const course = exams.filter(e => e.source === "course");
  let mode = q.get("mode") || (q.get("topic") ? "topic" : "all");
  let topicId = q.get("topic") ? +q.get("topic") : "";
  let pool = [], idx = 0, answered = 0, knowN = 0, dontKnowN = 0;
  const topicsList = [];
  const seenT = new Set();
  for (const e of course) for (const tp of e.topics) if (!seenT.has(tp.id)) { seenT.add(tp.id); topicsList.push(tp); }
  const buildPool = () => {
    let list = [...course];
    if (mode === "topic" && topicId) list = list.filter(e => e.topics.some(item => item.id === +topicId));
    else if (mode === "dont_know") list = list.filter(e => S.attempts[e.key] === "dont_know");
    else if (mode === "unseen") list = list.filter(e => !S.attempts[e.key]);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    pool = list; idx = 0; answered = 0; knowN = 0; dontKnowN = 0;
  };
  buildPool();
  const draw = () => {
    const controls = `<div class="card" style="margin-bottom:16px"><div class="row" style="gap:10px">
      <select class="field" id="pmode"><option value="all" ${mode === "all" ? "selected" : ""}>${esc(t("pmode_all", { n: course.length }))}</option><option value="dont_know" ${mode === "dont_know" ? "selected" : ""}>${esc(t("pmode_dont_know"))}</option><option value="unseen" ${mode === "unseen" ? "selected" : ""}>${esc(t("pmode_unseen"))}</option><option value="topic" ${mode === "topic" ? "selected" : ""}>${esc(t("pmode_topic"))}</option></select>
      ${mode === "topic" ? `<select class="field" id="ptopic"><option value="">${esc(t("select_topic_ph"))}</option>${topicsList.map(tp => `<option value="${tp.id}" ${+topicId === tp.id ? "selected" : ""}>${esc(t("chapter_unit", { ch: tp.chapter_id }))}・${esc(tp.name)}</option>`).join("")}</select>` : ""}
      <span class="spacer"></span>
      <button class="btn sm" id="reshuffle">${ic("shuffle", "sm")}${esc(t("reshuffle_btn"))}</button>
    </div></div>`;
    if (!pool.length) {
      page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_practice"))}</h1></div></div><div class="practice">${controls}<div class="card empty">${ic("check")}<h3>${esc(t("empty_pool_title"))}</h3><p>${esc(t("empty_pool_desc"))}</p></div></div>`;
      bindControls(); return;
    }
    if (idx >= pool.length) {
      page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_practice"))}</h1></div></div><div class="practice">${controls}<div class="card qcard" style="text-align:center">
        <p class="faint" style="margin:0 0 6px">${esc(t("round_done"))}</p>
        <div class="summary-num">${knowN} / ${pool.length}</div>
        <p class="muted" style="margin:8px 0 20px">${esc(t("round_summary", { know: knowN, dk: dontKnowN }))}</p>
        <div class="row" style="justify-content:center">
          ${dontKnowN ? `<button class="btn hot" id="retryWeak">${ic("refresh", "sm")}${esc(t("retry_weak_n", { n: dontKnowN }))}</button>` : ""}
          <button class="btn primary" id="again">${ic("shuffle", "sm")}${esc(t("practice_again"))}</button>
        </div>
      </div></div>`;
      bindControls();
      if ($("#retryWeak")) $("#retryWeak").onclick = () => { mode = "dont_know"; buildPool(); draw(); };
      if ($("#again")) $("#again").onclick = () => { buildPool(); draw(); };
      return;
    }
    const e = pool[idx], img = imgOf(e), srcMap = getSrcMap();
    page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_practice"))}</h1><p class="lead">${esc(t("practice_lead"))}</p></div><span class="faint">${esc(t("progress_n", { cur: idx + 1, total: pool.length }))}</span></div>
      <div class="practice">${controls}<div class="card qcard">
        <div class="qmeta">
          <span class="pill ${srcMap[e.source][1]}">${esc(srcMap[e.source][0])}</span>
          <b>${esc(examTitle(e))}</b>
          ${e.topics.map(tp => `<span class="pill brand">${esc(t("chapter_unit", { ch: tp.chapter_id }))}・${esc(tp.name)}</span>`).join("")}
          ${statusPill(e.key)}
        </div>
        ${e.note ? `<div class="note" style="margin-bottom:14px">${ic("help", "sm")}<span>${esc(e.note)}</span></div>` : ""}
        <pre class="qtext">${esc(examText(e))}</pre>
        ${img ? `<details class="more" style="margin-top:12px" ${e.text_quality === "image_first" ? "open" : ""}><summary>${ic("file", "sm")}${esc(t("view_orig_page"))}</summary><img class="figure" src="${img}" alt="${esc(t("orig_exam"))}" loading="lazy"></details>` : ""}
        <div style="margin-top:14px">
          ${e.answer ? `<button class="btn" id="pShowAns">${ic("eye", "sm")}${esc(t("show_ans"))}</button><pre class="qtext ans" id="pAns" hidden style="margin-top:10px">${esc(e.answer)}</pre>` : `<p class="faint" style="margin:0">${esc(t("no_ans_hint"))}</p>`}
        </div>
        <div class="answer-bar">
          <button class="btn hot lg" id="pDontKnow">${ic("help")}${esc(t("dont_know"))}</button>
          <button class="btn okay lg" id="pKnow">${ic("check")}${esc(t("know"))}</button>
        </div>
      </div></div>`;
    bindControls();
    if ($("#pShowAns")) $("#pShowAns").onclick = () => { $("#pAns").hidden = false; $("#pShowAns").remove(); };
    const mark = async res => {
      await setAttempt(e, res);
      answered += 1;
      if (res === "know") knowN += 1; else dontKnowN += 1;
      idx += 1;
      draw();
    };
    $("#pDontKnow").onclick = () => mark("dont_know");
    $("#pKnow").onclick = () => mark("know");
  };
  const bindControls = () => {
    $("#pmode").onchange = () => { mode = $("#pmode").value; if (mode !== "topic") topicId = ""; buildPool(); draw(); };
    if ($("#ptopic")) $("#ptopic").onchange = () => { topicId = $("#ptopic").value; buildPool(); draw(); };
    $("#reshuffle").onclick = () => { buildPool(); draw(); };
  };
  draw();
}

// ===================== 歷屆題庫 =====================
async function viewExams(page, q) {
  const exams = await loadExams();
  let src = q.get("src") || "all", ch = q.get("ch") || "", st = q.get("st") || "", kw = (q.get("q") || "").trim().toLowerCase();
  const render = () => {
    const filtered = exams.filter(e => {
      if (src !== "all" && e.source !== src) return false;
      if (ch && !e.topics.some(item => String(item.chapter_id) === String(ch))) return false;
      if (st && S.attempts[e.key] !== st) return false;
      if (kw && !(`${examTitle(e)} ${e.text || ""} ${e.topics.map(item => item.name).join(" ")}`).toLowerCase().includes(kw)) return false;
      return true;
    });
    page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_exams"))}</h1><p class="lead">${esc(t("exams_lead", { n: exams.length }))}</p></div></div>
      <div class="card" style="margin-bottom:16px"><div class="row" style="gap:10px">
        <div class="seg" id="srcSeg">
          <button data-s="all" class="${src === "all" ? "on" : ""}">${esc(t("all_n", { n: exams.length }))}</button>
          <button data-s="course" class="${src === "course" ? "on" : ""}">${esc(t("course_n", { n: exams.filter(x => x.source === "course").length }))}</button>
          <button data-s="bank" class="${src === "bank" ? "on" : ""}">${esc(t("bank_n", { n: exams.filter(x => x.source === "bank").length }))}</button>
        </div>
        <select class="field" id="fch"><option value="">${esc(t("all_chapters_opt"))}</option>${Array.from({ length: 9 }, (_, i) => i + 1).map(n => `<option value="${n}" ${String(ch) === String(n) ? "selected" : ""}>${esc(t("chapter_unit", { ch: n }))}</option>`).join("")}</select>
        ${ME.role === "student" ? `<select class="field" id="fst"><option value="">${esc(t("all_status_opt"))}</option><option value="know" ${st === "know" ? "selected" : ""}>${esc(t("know"))}</option><option value="dont_know" ${st === "dont_know" ? "selected" : ""}>${esc(t("dont_know"))}</option></select>` : ""}
        <input class="field" id="fkw" value="${esc(kw)}" placeholder="${esc(t("filter_kw_ph"))}" style="flex:1;min-width:160px">
      </div></div>
      <div class="card pad0">${filtered.length ? filtered.map(examRow).join("") : `<div class="empty">${ic("list")}<h3>${esc(t("no_matching_exams"))}</h3><p>${esc(t("no_matching_exams_desc"))}</p></div>`}</div>`;
    $$("#srcSeg button").forEach(b => b.onclick = () => { src = b.dataset.s; render(); });
    $("#fch").onchange = () => { ch = $("#fch").value; render(); };
    if ($("#fst")) $("#fst").onchange = () => { st = $("#fst").value; render(); };
    $("#fkw").oninput = () => { kw = $("#fkw").value.trim().toLowerCase(); render(); };
    bindExams(page);
  };
  render();
}

// ===================== 搜尋 =====================
async function viewSearch(page, query) {
  if ($("#q")) $("#q").value = query;
  const r = await api("/api/search?q=" + encodeURIComponent(query));
  const items = r.results || [];
  page.innerHTML = `<div class="head"><div><h1>${esc(t("search_heading", { q: query }))}</h1><p class="lead">${esc(t("search_found_n", { n: items.length }))}</p></div></div>
    <div class="card pad0">${items.length ? items.map(it => {
      if (it.kind === "exam") return examRow(it);
      if (it.kind === "page") return `<button class="exam-row" data-go="/chapter/${it.chapter_id}?page=${it.id}"><div class="et"><span class="pill brand">${esc(t("badge_slide"))}</span>${esc(t("search_page_label", { ch: it.chapter_id, page: it.page_no, title: it.title ? "・" + it.title : "" }))}</div><div class="clip">${esc(it.snippet || "")}</div></button>`;
      return `<button class="exam-row" data-go="/chapter/${it.chapter_id}?topic=${it.id}"><div class="et"><span class="pill">${esc(t("badge_topic"))}</span>${esc(t("search_topic_label", { ch: it.chapter_id, name: it.name }))}</div><div class="clip">${esc(it.snippet || "")}</div></button>`;
    }).join("") : `<div class="empty">${ic("search")}<h3>${esc(t("no_search_title"))}</h3><p>${esc(t("no_search_desc"))}</p></div>`}</div>`;
  bindExams(page);
  $$("[data-go]", page).forEach(b => b.onclick = () => go(b.dataset.go));
}

// ===================== 教師端 =====================
function daysBar(cur) {
  return `<div class="seg" id="dseg">${[[7, t("days_7")], [30, t("days_30")], [0, t("days_all")]].map(([d, lbl]) => `<button data-d="${d}" class="${cur === d ? "on" : ""}">${esc(lbl)}</button>`).join("")}</div>`;
}
async function viewDash(page) {
  const qd = S.days ? `?days=${S.days}` : "";
  const d = await api("/api/t/dashboard" + qd);
  const ov = d.overview;
  page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_dash"))}</h1><p class="lead">${esc(t("dash_lead", { sec: d.long_dwell }))}</p></div>
    <div class="row">${daysBar(S.days)}<a class="btn sm" href="/api/t/export.csv${qd}" download>${ic("download", "sm")}${esc(t("export_csv"))}</a></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="k">${ic("users", "sm")}${esc(t("kpi_active"))}</div><div class="v">${ov.active_students}</div><div class="s">${esc(t("kpi_active_sub", { n: ov.total_students }))}</div></div>
      <div class="card kpi"><div class="k">${ic("help", "sm")}${esc(t("kpi_stuck"))}</div><div class="v">${ov.stuck_clicks}</div><div class="s">${esc(t("kpi_stuck_sub", { n: ov.stuck_students }))}</div></div>
      <div class="card kpi"><div class="k">${ic("clock", "sm")}${esc(t("kpi_mins"))}</div><div class="v">${ov.total_minutes}</div><div class="s">${esc(t("kpi_mins_unit"))}</div></div>
      <div class="card kpi"><div class="k">${ic("target", "sm")}${esc(t("kpi_att"))}</div><div class="v">${ov.attempts}</div><div class="s">${esc(t("kpi_att_sub", { know: ov.know, dk: ov.dont_know }))}</div></div>
    </div>
    ${d.tips && d.tips.length ? `<div class="section"><div class="row-head"><h2>${esc(t("tips_heading"))}</h2></div><div class="grid g2">${d.tips.map(tip => `<div class="card alert-card"><b>${esc(tip.title)}</b><span class="muted">${esc(tip.detail)}</span></div>`).join("")}</div></div>` : ""}
    <div class="section"><div class="row-head"><h2>${esc(t("hot_topics_heading"))}</h2><span class="faint">${esc(t("hot_topics_hint"))}</span></div>
      <div class="card pad0 tablewrap"><table><thead><tr><th>${esc(t("th_ch_topic"))}</th><th class="num">${esc(t("th_seen"))}</th><th class="num">${esc(t("th_stuck"))}</th><th class="num">${esc(t("th_long"))}</th><th class="num">${esc(t("th_mins"))}</th><th>${esc(t("th_index"))}</th></tr></thead><tbody>
      ${d.topics.slice(0, 15).map(tp => {
        const w = Math.min(100, Math.round(tp.index));
        const col = tp.index >= 50 ? "var(--hot)" : tp.index >= 25 ? "var(--warn)" : "var(--brand)";
        return `<tr class="click" data-td="${tp.id}"><td><b>${esc(tp.name)}</b><div class="faint">${esc(t("chapter_unit", { ch: tp.chapter_id }))}</div></td><td class="num">${tp.viewers}</td><td class="num">${tp.stuck_users}</td><td class="num">${tp.long_users}</td><td class="num">${tp.minutes}</td><td><div class="meter"><div class="m"><i style="width:${w}%;background:${col}"></i></div><b>${tp.index}</b></div></td></tr>`;
      }).join("")}</tbody></table></div></div>
    <div class="section"><div class="row-head"><h2>${esc(t("stuck_slides_heading"))}</h2></div>
      <div class="card pad0 tablewrap"><table><thead><tr><th>${esc(t("th_slide"))}</th><th>${esc(t("th_ch_topic"))}</th><th class="num">${esc(t("th_stuck"))}</th><th class="num">${esc(t("th_seen"))}</th><th class="num">${esc(t("th_avg_sec"))}</th></tr></thead><tbody>
      ${d.pages.filter(p => p.stuck_users > 0).slice(0, 10).map(p => `<tr class="click" data-go="/chapter/${p.chapter_id}?page=${p.id}"><td><img class="thumb" src="/pages/${esc(p.image)}" alt=""></td><td><b>${esc(t("slide_row_title", { ch: p.chapter_id, page: p.page_no }))}</b><div class="faint">${esc(p.topic || p.title || "")}</div></td><td class="num"><span class="pill hot">${esc(t("people_n", { n: p.stuck_users }))}</span></td><td class="num">${p.viewers}</td><td class="num">${p.avg_sec}s</td></tr>`).join("")}</tbody></table></div></div>`;
  $$("#dseg button").forEach(b => b.onclick = () => { S.days = +b.dataset.d; viewDash(page); });
  $$("[data-td]", page).forEach(tr => tr.onclick = () => openTopicDetail(+tr.dataset.td));
  $$("[data-go]", page).forEach(tr => tr.onclick = () => go(tr.dataset.go));
}
async function openTopicDetail(tid) {
  const qd = S.days ? `?days=${S.days}` : "";
  const d = await api(`/api/t/topic/${tid}${qd}`);
  const o = overlay(`
    <div class="dh"><b style="flex:1">${esc(d.topic.name)}</b><button class="btn ghost iconbtn" data-close aria-label="${esc(t("close"))}">${ic("x")}</button></div>
    <div class="db">
      <div class="row"><span class="pill brand">${esc(t("chapter_unit", { ch: d.topic.chapter_id }))}</span><span class="faint">${esc(t("topic_idx_label", { idx: d.summary.index }))}</span><span class="spacer"></span><button class="btn sm" id="goReader">${ic("book", "sm")}${esc(t("open_slides_btn"))}</button></div>
      <h3>${esc(t("per_page_heading"))}</h3>
      <div class="tablewrap"><table><thead><tr><th>${esc(t("th_page_no"))}</th><th class="num">${esc(t("th_seen"))}</th><th class="num">${esc(t("th_stuck"))}</th><th class="num">${esc(t("th_long"))}</th><th class="num">${esc(t("th_avg_s"))}</th></tr></thead><tbody>
        ${d.pages.map(p => `<tr><td>${esc(t("page_unit", { page: p.page_no }))}</td><td class="num">${p.viewers}</td><td class="num">${p.stuck_users}</td><td class="num">${p.long_users}</td><td class="num">${p.avg_sec}</td></tr>`).join("")}
      </tbody></table></div>
      <h3>${esc(t("add_note_heading"))}</h3>
      <form class="row" id="kpForm"><input class="field" id="kpTxt" placeholder="${esc(t("add_note_ph"))}" style="flex:1"><button class="btn primary sm">${ic("plus", "sm")}${esc(t("add_btn"))}</button></form>
    </div>`);
  $("#goReader", o).onclick = () => { closeOverlay(); go(`/chapter/${d.topic.chapter_id}?topic=${tid}`); };
  $("#kpForm", o).onsubmit = async ev => {
    ev.preventDefault();
    const content = $("#kpTxt", o).value.trim();
    if (!content) return;
    await api("/api/t/keypoint", { topic_id: tid, content });
    toast(t("toast_note_added"));
    closeOverlay();
    openTopicDetail(tid);
  };
}
async function viewStudents(page) {
  const qd = S.days ? `?days=${S.days}` : "";
  const d = await api("/api/t/students" + qd);
  page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_students"))}</h1><p class="lead">${esc(t("students_lead"))}</p></div>${daysBar(S.days)}</div>
    <div class="card pad0 tablewrap"><table><thead><tr><th>${esc(t("th_sno"))}</th><th>${esc(t("th_name"))}</th><th class="num">${esc(t("th_read_pages"))}</th><th class="num">${esc(t("th_mins"))}</th><th class="num">${esc(t("th_stuck"))}</th><th class="num">${esc(t("th_practice_kd"))}</th><th>${esc(t("th_last_seen"))}</th></tr></thead><tbody>
      ${d.students.map(s => `<tr><td><b>${esc(s.student_no)}</b></td><td>${esc(s.name || "—")}</td><td class="num">${s.seen_pages}</td><td class="num">${s.minutes}</td><td class="num">${s.stuck_clicks}</td><td class="num">${s.know} / ${s.dont_know}</td><td class="faint">${esc(s.last_seen || "—")}</td></tr>`).join("")}
    </tbody></table></div>`;
  $$("#dseg button").forEach(b => b.onclick = () => { S.days = +b.dataset.d; viewStudents(page); });
}
async function viewPoints(page) {
  const chs = (await api("/api/chapters")).chapters;
  const details = await Promise.all(chs.map(c => api("/api/chapter/" + c.id)));
  let selCid = chs[0] ? chs[0].id : 1;
  const render = () => {
    const chData = details.find(x => x.chapter.id === +selCid) || details[0];
    page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_points"))}</h1><p class="lead">${esc(t("points_lead"))}</p></div>
      <select class="field" id="pch">${chs.map(c => `<option value="${c.id}" ${c.id === chData.chapter.id ? "selected" : ""}>${esc(t("chapter_unit", { ch: c.id }))}・${esc(c.title)}</option>`).join("")}</select></div>
      <div class="stack">${chData.topics.map(tp => `
        <div class="card">
          <div class="row-head" style="margin-bottom:8px"><h3>${esc(tp.name)}</h3><span class="faint">${esc(t("n_points", { n: tp.points.length }))}</span></div>
          ${tp.points.length ? `<ul class="points" style="margin-bottom:12px">${tp.points.map(k => `<li class="${k.source === "teacher" ? "teacher" : ""}">${esc(k.content)}${k.source === "teacher" ? ` <button class="btn ghost iconbtn" style="width:24px;height:24px;display:inline-flex" data-del="${k.id}" title="${esc(t("del_btn_title"))}">${ic("trash", "sm")}</button>` : ""}</li>`).join("")}</ul>` : `<p class="faint" style="margin:0 0 12px">${esc(t("no_points_yet"))}</p>`}
          <form class="row" data-add="${tp.id}"><input class="field" placeholder="${esc(t("add_point_ph"))}" style="flex:1"><button class="btn sm">${ic("plus", "sm")}${esc(t("add_btn"))}</button></form>
        </div>`).join("")}</div>`;
    $("#pch").onchange = () => { selCid = +$("#pch").value; render(); };
    $$("[data-del]", page).forEach(b => b.onclick = async () => { await api("/api/t/keypoint", { delete: +b.dataset.del }); toast(t("toast_deleted")); viewPoints(page); });
    $$("[data-add]", page).forEach(f => f.onsubmit = async ev => {
      ev.preventDefault();
      const inp = $("input", f);
      if (!inp.value.trim()) return;
      await api("/api/t/keypoint", { topic_id: +f.dataset.add, content: inp.value.trim() });
      toast(t("toast_note_added"));
      viewPoints(page);
    });
  };
  render();
}
function viewSettings(page) {
  page.innerHTML = `<div class="head"><div><h1>${esc(t("nav_settings"))}</h1></div></div>
    <div class="grid g2">
      <div class="card"><h2>${esc(t("change_pw_heading"))}</h2><p class="muted" style="margin:4px 0 14px">${esc(t("pw_rule", { def: ME.default_pw ? t("pw_default_tag") : "" }))}</p>
        <form class="stack" id="pwForm"><input class="field" type="password" id="npw" placeholder="${esc(t("new_pw_ph"))}" required><button class="btn primary">${esc(t("update_pw_btn"))}</button></form>
      </div>
      <div class="card"><h2>${esc(t("demo_heading"))}</h2><p class="muted" style="margin:4px 0 14px">${esc(t("demo_desc"))}</p>
        <div class="row"><button class="btn" id="mkDemo">${ic("sparkle", "sm")}${esc(t("mk_demo_btn"))}</button><button class="btn hot" id="clrDemo">${ic("trash", "sm")}${esc(t("clr_demo_btn"))}</button></div>
      </div>
    </div>`;
  $("#pwForm").onsubmit = async e => {
    e.preventDefault();
    try { await api("/api/t/password", { new: $("#npw").value }); toast(t("toast_pw_updated")); $("#npw").value = ""; }
    catch (err) { toast(err.message); }
  };
  $("#mkDemo").onclick = async () => { await api("/api/t/demo", {}); toast(t("toast_demo_mk")); };
  $("#clrDemo").onclick = async () => { await api("/api/t/demo", { clear: true }); toast(t("toast_demo_clr")); };
}

// ===================== 啟動 =====================
async function boot() {
  document.documentElement.lang = LANG === "zh" ? "zh-Hant" : "en";
  if (TOKEN) { try { await loadMe(); } catch (e) { setToken(null); ME = null; } }
  route();
}
boot();
