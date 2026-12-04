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

async function api(path, body) {
  const opt = { headers: { "X-Token": TOKEN || "" } };
  if (body !== undefined) { opt.method = "POST"; opt.body = JSON.stringify(body); opt.headers["Content-Type"] = "application/json"; }
  let r;
  try { r = await fetch(path, opt); } catch (e) { throw new Error("連不到伺服器，請確認「啟動.bat」的視窗還開著"); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") { setToken(null); ME = null; go("/login"); throw new Error("請重新登入"); }
  if (!r.ok) throw new Error(j.error || "發生錯誤");
  return j;
}
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }
function setToken(t) { TOKEN = t; try { t ? localStorage.setItem("kw_token", t) : localStorage.removeItem("kw_token"); } catch (e) { } }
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
// 只有「頁面在前景」而且「2 分鐘內有操作」才累計停留時間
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
  catch (e) { page.innerHTML = `<div class="empty">${ic("help")}<h3>無法載入</h3><p>${esc(e.message)}</p><button class="btn" onclick="route()">重試</button></div>`; }
}
addEventListener("hashchange", route);
addEventListener("keydown", e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (e.key === "Escape" && closeOverlay()) return;
  if (!typing && e.key === "/" && $("#q")) { e.preventDefault(); $("#q").focus(); return; }
  if (!typing && KEYHANDLER && !$(".overlay") && !e.ctrlKey && !e.metaKey && !e.altKey) KEYHANDLER(e);
});

// ===================== 外框 =====================
const NAV = {
  student: [["/home", "home", "首頁"], ["/practice", "target", "考古題練習"], ["/exams", "list", "歷屆題庫"], ["/chapters", "book", "全部章節"]],
  teacher: [["/t/dash", "chart", "卡關總覽"], ["/t/students", "users", "學生"], ["/t/points", "edit", "重點管理"], ["/chapters", "book", "講義"], ["/exams", "list", "題庫"], ["/t/settings", "gear", "設定"]],
};
function renderShell(parts) {
  const cur = "/" + parts.join("/");
  const items = NAV[ME.role];
  const isOn = p => cur === p || (p === "/chapters" && parts[0] === "chapter") || (p === "/home" && parts[0] === "home");
  if (!$("#page")) {
    const initial = ME.role === "teacher" ? "師" : (ME.name ? ME.name.slice(0, 1) : "學");
    $("#root").innerHTML = `
    <div class="shell">
      <aside class="side">
        <div class="brand" data-go="${items[0][0]}"><span class="mark">課</span><span>課問 KeWen<small>${ME.role === "teacher" ? "教師端" : "資料結構"}</small></span></div>
        <div id="nav"></div>
        <div class="grow"></div>
        <div class="me"><span class="avatar">${esc(initial)}</span><span class="who"><b>${ME.role === "teacher" ? "老師" : esc(ME.name || "同學")}</b><span>${ME.role === "teacher" ? "教師帳號" : esc(ME.student_no)}</span></span>
          <button class="btn ghost iconbtn" id="logout" title="登出" aria-label="登出">${ic("logout")}</button></div>
      </aside>
      <div class="main">
        <div class="mobile-bar"><div class="brand" data-go="${items[0][0]}"><span class="mark">課</span>課問 KeWen</div><div class="spacer"></div><button class="btn ghost iconbtn" id="logout2" aria-label="登出">${ic("logout")}</button></div>
        <div class="topbar" id="topbar">
          <form class="searchbox" id="sf" role="search">${ic("search", "sm")}<input id="q" placeholder="搜尋講義與考題，例如「AVL 旋轉」「合併排序」" autocomplete="off"><span class="kbd">/</span></form>
        </div>
        <div class="page" id="page"></div>
      </div>
      <nav class="tabbar" id="tabbar"></nav>
    </div>`;
    $$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
    $("#logout").onclick = $("#logout2").onclick = logout;
    $("#sf").onsubmit = e => { e.preventDefault(); const v = $("#q").value.trim(); if (v) go("/search?q=" + encodeURIComponent(v)); };
    addEventListener("scroll", () => $("#topbar") && $("#topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
  }
  $("#nav").innerHTML = items.map(([p, i, t]) => `<button class="nav-item ${isOn(p) ? "on" : ""}" data-p="${p}">${ic(i)}${t}</button>`).join("");
  $("#tabbar").innerHTML = items.slice(0, 5).map(([p, i, t]) => `<button class="${isOn(p) ? "on" : ""}" data-p="${p}">${ic(i)}${t.replace("考古題", "")}</button>`).join("");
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
      <div class="brand" style="color:#fff;padding:0"><span class="mark" style="background:#fff;color:var(--brand)">課</span>課問 KeWen</div>
      <div>
        <h1>考前知道讀哪裡，<br>老師知道大家卡在哪。</h1>
        <p class="tag">資料結構講義重點、歷屆考題定位與學習卡關分析</p>
        <ul>
          <li>${ic("book")}<span>9 章講義依主題整理，每個主題都有重點與考過的題目</span></li>
          <li>${ic("target")}<span>155 題考古題可直接練習，標記會與不會</span></li>
          <li>${ic("chart")}<span>老師即時看到哪個主題最多人卡住</span></li>
        </ul>
      </div>
      <p style="opacity:.7;font-size:13px;margin:0">國立彰化師範大學 資訊工程學系 專題</p>
    </section>
    <section class="login-form">
      <div class="login-card">
        <h2 style="font-size:22px">登入</h2>
        <p class="muted" style="margin:4px 0 18px">第一次使用直接輸入學號就能開始，不用註冊。</p>
        <div class="seg" id="roleSeg"><button data-r="student">學生</button><button data-r="teacher">老師</button></div>
        <form id="lf"></form>
      </div>
    </section>
  </div>`;
  const draw = () => {
    $$("#roleSeg button").forEach(b => b.classList.toggle("on", b.dataset.r === role));
    $("#lf").innerHTML = role === "student" ? `
      <div><label class="lbl" for="sno">學號</label><input class="field" style="width:100%" id="sno" value="${esc(last.no)}" placeholder="例如 S1154001" autocomplete="username" required></div>
      <div><label class="lbl" for="sname">姓名（選填）</label><input class="field" style="width:100%" id="sname" value="${esc(last.name)}" placeholder="顯示在首頁"></div>
      <button class="btn primary lg block">開始使用</button>
      <button type="button" class="btn ghost block" id="guest">${ic("play", "sm")}先用示範帳號看看</button>`
      : `
      <div><label class="lbl" for="tpw">教師密碼</label><input class="field" style="width:100%" id="tpw" type="password" autocomplete="current-password" required></div>
      <button class="btn primary lg block">登入教師端</button>
      <p class="faint" style="margin:0">第一次使用的預設密碼是 <b>teacher</b>，登入後請到「設定」修改。</p>`;
    const f = $("#lf");
    f.onsubmit = e => {
      e.preventDefault();
      if (role === "student") { const no = $("#sno").value.trim(), name = $("#sname").value.trim(); store.set("last_student", { no, name }); login({ role, student_no: no, name }); }
      else login({ role, password: $("#tpw").value });
    };
    if ($("#guest")) $("#guest").onclick = () => login({ role: "student", student_no: "guest", name: "訪客" });
    setTimeout(() => (role === "student" ? $("#sno") : $("#tpw")).focus(), 30);
  };
  $$("#roleSeg button").forEach(b => b.onclick = () => { role = b.dataset.r; store.set("last_role", role); draw(); });
  draw();
}
async function login(body) {
  try {
    const btn = $("#lf .primary"); if (btn) { btn.disabled = true; btn.textContent = "登入中…"; }
    const r = await api("/api/login", body);
    setToken(r.token); await loadMe();
    $("#root").innerHTML = "";
    go(ME.role === "teacher" ? "/t/dash" : "/home");
  } catch (e) { toast(e.message); const btn = $("#lf .primary"); if (btn) { btn.disabled = false; btn.textContent = body.role === "student" ? "開始使用" : "登入教師端"; } }
}

// ===================== 共用：考題 =====================
const SRC = { course: ["本課程考古題", "hot"], slides: ["研究所（講義內）", "warn"], bank: ["研究所（題庫）", "warn"] };
function examTitle(e) {
  if (e.source === "course") return `${e.exam_title} 第 ${e.question_no} 題`;
  if (e.source === "bank") return `${e.label || e.exam_title}・${e.question_no}`;
  return `${e.exam_title}（講義 p.${e.page_no}）`;
}
const examText = e => e.text_quality === "image_first" ? "這題以公式為主，文字擷取不完整，請看原始頁面。" : (e.text || "");
const STATUS = { know: ["會了", "ok"], dont_know: ["不會", "hot"] };
const statusPill = k => S.attempts[k] ? `<span class="pill ${STATUS[S.attempts[k]][1]}">${STATUS[S.attempts[k]][0]}</span>` : "";
function examRow(e) {
  return `<button class="exam-row" data-e="${e.id}"><div class="et"><span class="pill ${SRC[e.source][1]}">${e.source === "course" ? "本課程" : "研究所"}</span>${esc(examTitle(e))}${statusPill(e.key)}</div><div class="clip">${esc(examText(e))}</div></button>`;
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
  const img = imgOf(e), student = ME.role === "student";
  const o = overlay(`
    <div class="dh"><span class="pill ${SRC[e.source][1]}">${SRC[e.source][0]}</span><b style="flex:1">${esc(examTitle(e))}</b><button class="btn ghost iconbtn" data-close aria-label="關閉">${ic("x")}</button></div>
    <div class="db">
      <div class="chips">${e.topics.map(t => `<button class="pill brand" style="border:0;cursor:pointer" data-topic="${t.chapter_id}:${t.id}">第 ${t.chapter_id} 章・${esc(t.name)}</button>`).join("")}</div>
      ${e.note ? `<div class="note">${ic("help", "sm")}<span>${esc(e.note)}</span></div>` : ""}
      <pre class="qtext">${esc(examText(e))}</pre>
      ${e.answer ? `<div><button class="btn" id="showAns">${ic("eye", "sm")}看解答</button><pre class="qtext ans" id="ans" hidden>${esc(e.answer)}</pre></div>` : `<p class="faint" style="margin:0">${e.source === "course" ? "老師沒有提供這題的解答，可以看下方的相似題詳解。" : "這題沒有附解答。"}</p>`}
      ${e.links.length ? `<div><h3 style="margin-bottom:6px">${e.source === "course" ? "出題來源與相似題" : "本課程考過類似的題目"}</h3>${e.links.map(l => `<button class="exam-row" data-e="${l.id}"><div class="et">${ic("link", "sm")}${esc(l.source === "course" ? l.title + " 第 " + l.no + " 題" : l.source === "bank" ? l.title + "・" + l.no : l.title)}<span class="faint">相似度 ${Math.round(l.score * 100)}%</span></div></button>`).join("")}</div>` : ""}
      ${img ? `<details class="more" ${e.source === "slides" || e.text_quality === "image_first" ? "open" : ""}><summary>${ic("file", "sm")}${e.source === "slides" ? "講義原頁" : "原始試卷"}</summary><img class="figure" src="${img}" alt="原始頁面" loading="lazy"></details>` : ""}
      <div class="row">
        ${student ? `<button class="btn hot ${S.attempts[e.key] === "dont_know" ? "on" : ""}" data-res="dont_know">${ic("help", "sm")}不會</button><button class="btn okay ${S.attempts[e.key] === "know" ? "on" : ""}" data-res="know">${ic("check", "sm")}會了</button>` : ""}
        <span class="spacer"></span>
        ${e.page_id ? `<button class="btn" id="jump">${ic("book", "sm")}到講義第 ${e.page_no} 頁</button>` : ""}
        <button class="btn primary" id="practiceTopic">${ic("target", "sm")}練習這個主題</button>
      </div>
    </div>`);
  if ($("#showAns", o)) $("#showAns", o).onclick = () => { $("#ans", o).hidden = false; $("#showAns", o).remove(); };
  $$("[data-res]", o).forEach(b => b.onclick = async () => {
    const r = S.attempts[e.key] === b.dataset.res ? "clear" : b.dataset.res;
    await setAttempt(e, r);
    $$("[data-res]", o).forEach(x => x.classList.toggle("on", S.attempts[e.key] === x.dataset.res));
    toast(r === "clear" ? "已取消標記" : r === "know" ? "標記為會了" : "標記為不會，之後可以在練習模式複習");
  });
  if ($("#jump", o)) $("#jump", o).onclick = () => { closeOverlay(); go(`/chapter/${e.chapter_id}?page=${e.page_id}`); };
  $("#practiceTopic", o).onclick = () => { closeOverlay(); go(`/practice?topic=${e.topic_id || (e.topics[0] || {}).id}`); };
  $$("[data-topic]", o).forEach(b => b.onclick = () => { const [c, t] = b.dataset.topic.split(":"); closeOverlay(); go(`/chapter/${c}?topic=${t}`); });
  bindExams($(".db", o));
}

// ===================== 學生：首頁 =====================
function greet() { const h = new Date().getHours(); return h < 11 ? "早安" : h < 18 ? "午安" : "晚安"; }
const FOCUS = { weak: ["需加強", "hot"], todo: ["還沒讀", ""], doing: ["進行中", "warn"], done: ["完成", "ok"] };
async function viewHome(page) {
  const [h, c] = await Promise.all([api("/api/home"), api("/api/chapters")]);
  S.chapters = c.chapters;
  const st = h.stats, last = h.last;
  page.innerHTML = `
    <div class="head"><div><h1>${greet()}，${esc(ME.name || "同學")}</h1><p class="lead">從考過最多次的主題開始，讀完講義再做考古題。</p></div>
      <div class="stats"><span class="stat"><b>${st.pages}</b>頁已讀</span><span class="stat"><b>${st.minutes}</b>分鐘</span><span class="stat"><b>${st.know}/${h.total_course_exams}</b>考古題會了</span></div></div>
    <div class="grid g2">
      <div class="card">${last ? `
        <div class="row-head" style="margin-bottom:12px"><h2>繼續閱讀</h2></div>
        <div class="resume"><img src="/pages/ch${String(last.chapter_id).padStart(2, "0")}_p${String(last.page_no).padStart(3, "0")}.jpg" alt="">
          <div class="stack" style="gap:6px;min-width:0"><span class="faint">第 ${last.chapter_id} 章・${esc(last.topic || "")}</span><b style="line-height:1.4">${esc(last.title || "第 " + last.page_no + " 頁")}</b>
          <div><button class="btn primary" id="resume">${ic("play", "sm")}從第 ${last.page_no} 頁繼續</button></div></div></div>`
      : (() => { const f = h.focus[0] || { chapter_id: 1, id: 105, name: "Big-O 漸進符號" }; return `<div class="empty" style="padding:20px">${ic("book")}<h3>還沒開始讀</h3><p>建議從「${esc(f.name)}」開始，它是本課程考最多次的主題之一。</p><button class="btn primary" data-read="${f.chapter_id}:${f.id}">開始讀第 ${f.chapter_id} 章</button></div>`; })()}
      </div>
      <div class="card">
        <div class="row-head" style="margin-bottom:12px"><h2>今天的建議</h2></div>
        ${h.focus.length ? (() => { const f = h.focus[0]; return `
          <p style="margin:0 0 4px" class="faint">第 ${f.chapter_id} 章・本課程考過 ${f.exams} 題</p>
          <h2 style="font-size:20px;margin-bottom:6px">${esc(f.name)}</h2>
          <p class="muted" style="margin:0 0 14px">${f.status === "weak" ? `你有 ${f.dont_know} 題標記不會，先回講義看重點再練一次。` : f.status === "todo" ? "還沒讀過這個主題，先看講義再試著練習考古題。" : "繼續把這個主題的考古題練完。"}</p>
          <div class="row"><button class="btn" data-read="${f.chapter_id}:${f.id}">${ic("book", "sm")}讀講義</button><button class="btn primary" data-prac="${f.id}">${ic("target", "sm")}練習 ${f.exams} 題</button></div>`; })() : '<p class="muted">都完成了，做得好！</p>'}
      </div>
    </div>
    <div class="section">
      <div class="row-head"><h2>考前重點主題</h2><span class="faint">依本課程考過的題數排序，需加強的在前</span></div>
      <div class="card pad0">${h.focus.map(f => `
        <div class="focus-item"><span class="pill ${FOCUS[f.status][1]}" style="min-width:56px;justify-content:center">${FOCUS[f.status][0]}</span>
          <div class="name"><b>${esc(f.name)}</b><span class="faint">第 ${f.chapter_id} 章・讀了 ${f.seen}/${f.pages} 頁・練習 會 ${f.know}${f.dont_know ? `、不會 ${f.dont_know}` : ""}</span></div>
          <span class="pill hot hide-sm">${ic("flame", "sm")}考過 ${f.exams} 題</span>
          <button class="btn sm ghost" data-read="${f.chapter_id}:${f.id}">讀講義</button><button class="btn sm" data-prac="${f.id}">練習</button></div>`).join("")}</div>
    </div>
    ${c.crowd.length ? `<div class="section"><div class="row-head"><h2>大家最常卡在這裡</h2><span class="faint">匿名統計，至少 ${c.k} 人才顯示</span></div>
      <div class="card pad0">${c.crowd.map(x => `<div class="focus-item" style="cursor:pointer" data-read="${x.chapter_id}:${x.topic_id}">${ic("users", "sm")}<div class="name"><b>${esc(x.name)}</b><span class="faint">${esc(x.chapter)}</span></div><span class="pill hot">${x.stuck_users} 人卡住</span></div>`).join("")}</div></div>` : ""}
    <div class="section"><div class="row-head"><h2>章節</h2></div>${chapterGrid(c.chapters)}</div>`;
  if ($("#resume")) $("#resume").onclick = () => go(`/chapter/${last.chapter_id}?page=${last.id}`);
  bindNav(page);
}
function chapterGrid(chs) {
  return `<div class="grid gauto">${chs.map(c => `
    <div class="card ch-card" data-ch="${c.id}" tabindex="0" role="button">
      <div class="ch-no">CHAPTER ${c.id}</div><div class="ch-title">${esc(c.title)}</div>
      <div class="row">${c.course_exams ? `<span class="pill hot">考過 ${c.course_exams} 題</span>` : `<span class="pill">本課程沒考過</span>`}${c.grad_exams ? `<span class="pill warn">研究所 ${c.grad_exams}</span>` : ""}</div>
      ${c.pages ? `<div><div class="progress"><i style="width:${Math.round(100 * c.seen / c.pages)}%"></i></div><span class="faint">${ME.role === "student" ? `已讀 ${c.seen}/${c.pages} 頁` : `${c.pages} 頁・${c.topics} 個主題`}</span></div>` : `<span class="faint">沒有講義，只有考題與重點</span>`}
    </div>`).join("")}</div>`;
}
function bindNav(el) {
  $$("[data-ch]", el).forEach(x => { x.onclick = () => go("/chapter/" + x.dataset.ch); x.onkeydown = ev => { if (ev.key === "Enter") go("/chapter/" + x.dataset.ch); }; });
  $$("[data-read]", el).forEach(x => x.onclick = ev => { ev.stopPropagation(); const [c, t] = x.dataset.read.split(":"); go(`/chapter/${c}?topic=${t}`); });
  $$("[data-prac]", el).forEach(x => x.onclick = ev => { ev.stopPropagation(); go("/practice?topic=" + x.dataset.prac); });
}
async function viewChapters(page) {
  const c = await api("/api/chapters");
  page.innerHTML = `<div class="head"><div><h1>全部章節</h1><p class="lead">講義依主題整理；紅色標籤是本課程歷屆考卷考過的題數。</p></div></div>${chapterGrid(c.chapters)}`;
  bindNav(page);
}

// ===================== 學生：讀講義 =====================
const pointsHtml = t => t && t.points.length
  ? `<ul class="points">${t.points.map(k => `<li class="${k.source === "teacher" ? "teacher" : ""}">${esc(k.content)}${k.source === "teacher" ? ' <span class="pill brand">老師補充</span>' : ""}</li>`).join("")}</ul>`
  : '<p class="muted" style="margin:0">這個主題還沒有整理重點。</p>';
function topicExams(d, tid) {
  const ex = d.exams.filter(e => e.topics.some(t => t.id === tid));
  if (!ex.length) return '<p class="muted" style="margin:0">這個主題目前沒有收錄考題。</p>';
  const c = ex.filter(e => e.source === "course"), g = ex.filter(e => e.source !== "course");
  return `${c.length ? `<p class="faint" style="margin:0">本課程考過 ${c.length} 題</p>${c.map(examRow).join("")}` : ""}${g.length ? `<p class="faint" style="margin:14px 0 0">研究所考題 ${g.length} 題</p>${g.map(examRow).join("")}` : ""}`;
}
async function viewChapter(page, cid, q) {
  const [d] = await Promise.all([api("/api/chapter/" + cid), loadExams()]);
  d.exams = S.exams.filter(e => e.topics.some(t => t.chapter_id === cid));
  const pages = d.pages, student = ME.role === "student";
  const slideTopics = d.topics.filter(t => t.first_page), examOnly = d.topics.filter(t => !t.first_page);
  const head = `<div class="head" style="align-items:center"><div class="row" style="gap:12px"><button class="btn ghost iconbtn" onclick="history.length>1?history.back():go('/chapters')" aria-label="返回">${ic("back")}</button>
    <div><p class="faint" style="margin:0">CHAPTER ${d.chapter.id}</p><h1>${esc(d.chapter.title)}</h1></div></div>
    ${pages.length && student ? `<div style="min-width:200px"><div class="progress"><i id="chProg"></i></div><span class="faint" id="chProgT"></span></div>` : ""}</div>
    ${d.chapter.note ? `<div class="note info" style="margin-bottom:16px">${ic("help", "sm")}<span>${esc(d.chapter.note)}</span></div>` : ""}`;
  const examOnlyHtml = examOnly.length ? `<div class="section"><div class="row-head"><h2>${pages.length ? "講義沒有投影片、但有考的主題" : "主題"}</h2></div><div class="stack">${examOnly.map(t => `
    <div class="card" id="xt${t.id}"><div class="row" style="margin-bottom:10px"><h2>${esc(t.name)}</h2>${t.course_exams ? `<span class="pill hot">考過 ${t.course_exams} 題</span>` : ""}<span class="spacer"></span><button class="btn sm" data-prac="${t.id}">${ic("target", "sm")}練習</button></div>
    <div class="grid g2"><div>${pointsHtml(t)}</div><div>${topicExams(d, t.id)}</div></div></div>`).join("")}</div></div>` : "";
  if (!pages.length) {
    page.innerHTML = head + examOnlyHtml;
    bindExams(page); bindNav(page);
    if (q.get("topic")) setTimeout(() => $("#xt" + q.get("topic"))?.scrollIntoView({ behavior: "smooth" }), 50);
    return;
  }
  let idx = 0, tab = "points";
  if (q.get("page")) idx = Math.max(0, pages.findIndex(p => p.id === +q.get("page")));
  else if (q.get("topic")) idx = Math.max(0, pages.findIndex(p => p.topic_id === +q.get("topic")));
  page.innerHTML = head + `
    <div class="reader">
      <nav class="card toc" id="toc" aria-label="主題目錄"></nav>
      <div class="card viewer">
        <img class="slide" id="slide" alt="投影片">
        <div class="tools">
          <button class="btn iconbtn" id="prev" aria-label="上一頁">${ic("left")}</button>
          <span class="pageinfo" id="pinfo"></span>
          <button class="btn iconbtn" id="next" aria-label="下一頁">${ic("right")}</button>
          <button class="btn ghost iconbtn" id="full" title="全螢幕（F）" aria-label="全螢幕">${ic("expand")}</button>
          <span class="spacer"></span>
          ${student ? `<button class="btn hot" id="stuck">${ic("help", "sm")}看不懂</button><button class="btn okay" id="ok">${ic("check", "sm")}懂了</button>` : ""}
        </div>
        <div class="strip" id="strip"></div>
        <p class="faint kbd-hint" style="margin:8px 0 0">鍵盤：← → 翻頁・F 全螢幕${student ? "・按「看不懂」只有老師看得到統計，不會公開你的名字" : ""}</p>
      </div>
      <aside class="card panel"><div class="tabs" id="ptabs"></div><div class="body" id="pbody"></div></aside>
    </div>${examOnlyHtml}`;
  bindExams(page); bindNav(page);
  const toc = $("#toc");
  function drawToc(cur) {
    toc.innerHTML = slideTopics.map(t => {
      const ps = pages.filter(p => p.topic_id === t.id), seen = ps.filter(p => p.seen).length;
      return `<div class="toc-item ${t.id === cur ? "on" : ""}" data-t="${t.id}" tabindex="0"><div style="flex:1;min-width:0"><div class="t">${esc(t.name)}</div><div class="r">p.${t.first_page}–${t.last_page}</div>${student ? `<div class="bar"><i style="width:${ps.length ? 100 * seen / ps.length : 0}%"></i></div>` : ""}</div>${t.course_exams ? `<span class="pill hot">${t.course_exams}</span>` : ""}</div>`;
    }).join("") + examOnly.map(t => `<div class="toc-item" data-x="${t.id}"><div style="flex:1"><div class="t">${esc(t.name)}</div><div class="r">只有考題</div></div>${t.course_exams ? `<span class="pill hot">${t.course_exams}</span>` : ""}</div>`).join("");
    $$("[data-t]", toc).forEach(el => el.onclick = () => { const i = pages.findIndex(p => p.topic_id === +el.dataset.t); if (i >= 0) show(i); });
    $$("[data-x]", toc).forEach(el => el.onclick = () => $("#xt" + el.dataset.x).scrollIntoView({ behavior: "smooth" }));
  }
  function drawPanel(p) {
    const t = d.topics.find(t => t.id === p.topic_id);
    const n = t ? d.exams.filter(e => e.topics.some(x => x.id === t.id)).length : 0;
    $("#ptabs").innerHTML = `<button data-tab="points" class="${tab === "points" ? "on" : ""}">重點</button><button data-tab="exams" class="${tab === "exams" ? "on" : ""}">考題 ${n}</button>`;
    $$("#ptabs button").forEach(b => b.onclick = () => { tab = b.dataset.tab; drawPanel(p); });
    $("#pbody").innerHTML = !t ? "" : tab === "points"
      ? `<p class="faint" style="margin:0 0 8px">${esc(t.name)}</p>${pointsHtml(t)}<div class="row" style="margin-top:16px"><button class="btn sm primary" data-prac="${t.id}">${ic("target", "sm")}練習這個主題</button>${n ? `<button class="btn sm" id="seeEx">看 ${n} 題考題</button>` : ""}</div>`
      : topicExams(d, t.id);
    bindExams($("#pbody")); bindNav($("#pbody"));
    if ($("#seeEx")) $("#seeEx").onclick = () => { tab = "exams"; drawPanel(p); };
  }
  function drawStrip() {
    $("#strip").innerHTML = pages.map((p, i) => `<button data-i="${i}" title="p.${p.page_no} ${esc(p.title)}" class="${[p.seen && "seen", p.stuck && "stuck", p.kind === "exam" && "exam", i === idx && "on"].filter(Boolean).join(" ")}">${p.page_no}</button>`).join("");
    $$("#strip button").forEach(b => b.onclick = () => show(+b.dataset.i));
    $("#strip .on")?.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function progress() {
    if (!$("#chProg")) return;
    const s = pages.filter(p => p.seen).length;
    $("#chProg").style.width = `${100 * s / pages.length}%`; $("#chProgT").textContent = `已讀 ${s} / ${pages.length} 頁`;
  }
  function show(i) {
    idx = Math.max(0, Math.min(pages.length - 1, i));
    const p = pages[idx];
    $("#slide").src = "/pages/" + p.image;
    $("#slide").alt = `第 ${p.page_no} 頁：${p.title}`;
    $("#pinfo").textContent = `${p.page_no} / ${pages.at(-1).page_no}`;
    $("#prev").disabled = idx === 0; $("#next").disabled = idx === pages.length - 1;
    if (student) { p.seen = true; tracker.start(p.id); $("#stuck").classList.toggle("on", !!p.stuck); $("#ok").classList.toggle("on", !!p.understood); }
    drawToc(p.topic_id); drawPanel(p); drawStrip(); progress();
    history.replaceState(null, "", `#/chapter/${cid}?page=${p.id}`);
    if ($(".lightbox img")) { $(".lightbox img").src = "/pages/" + p.image; $(".lightbox .pageinfo").textContent = `${p.page_no} / ${pages.at(-1).page_no}`; }
    [pages[idx + 1], pages[idx - 1]].forEach(n => { if (n) new Image().src = "/pages/" + n.image; });   // 預先載入前後頁
  }
  function lightbox() {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = `<img alt="投影片"><div class="tools"><button class="btn iconbtn" data-a="-1" aria-label="上一頁">${ic("left")}</button><span class="pageinfo"></span><button class="btn iconbtn" data-a="1" aria-label="下一頁">${ic("right")}</button><button class="btn" data-close>${ic("x", "sm")}關閉（Esc）</button></div>`;
    document.body.appendChild(lb);
    $$("[data-a]", lb).forEach(b => b.onclick = () => show(idx + +b.dataset.a));
    $("[data-close]", lb).onclick = () => lb.remove();
    lb.onclick = ev => { if (ev.target === lb) lb.remove(); };
    show(idx);
  }
  $("#prev").onclick = () => show(idx - 1);
  $("#next").onclick = () => show(idx + 1);
  $("#full").onclick = $("#slide").onclick = lightbox;
  KEYHANDLER = e => {
    if (e.key === "ArrowLeft") show(idx - 1); else if (e.key === "ArrowRight") show(idx + 1);
    else if ((e.key === "f" || e.key === "F") && !$(".lightbox")) lightbox();
  };
  if (student) {
    $("#stuck").onclick = () => {
      const p = pages[idx]; p.stuck = !p.stuck; if (p.stuck) p.understood = false;
      tracker.push({ type: p.stuck ? "stuck" : "unstuck", page_id: p.id }); tracker.flush();
      toast(p.stuck ? "已記下。可以先看右邊的重點，或到練習模式試試這個主題" : "已取消");
      show(idx);
    };
    $("#ok").onclick = () => {
      const p = pages[idx]; if (p.understood) return;
      p.understood = true; p.stuck = false; tracker.push({ type: "understood", page_id: p.id }); tracker.flush(); show(idx + (idx < pages.length - 1 ? 1 : 0));
    };
  }
  show(idx);
}

// ===================== 學生：考古題練習 =====================
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
async function viewPractice(page, q) {
  const [exams, ch] = await Promise.all([loadExams(), S.chapters ? { chapters: S.chapters } : api("/api/chapters")]);
  S.chapters = ch.chapters;
  const student = ME.role === "student";
  const pre = store.get("practice", { chapter: "", topic: "", source: "course", mode: "all", order: "paper" });
  const opt = { ...pre };
  if (q.get("topic")) { const tid = +q.get("topic"); opt.topic = String(tid); opt.chapter = String(Math.floor(tid / 100)); opt.mode = "all"; }
  const topicsOf = cid => { const m = new Map(); exams.forEach(e => e.topics.forEach(t => { if (!cid || t.chapter_id == cid) m.set(t.id, t); })); return [...m.values()].sort((a, b) => a.id - b.id); };
  const pick = () => exams.filter(e => (opt.source === "all" || e.source === "course")
    && (!opt.chapter || e.topics.some(t => t.chapter_id == opt.chapter)) && (!opt.topic || e.topics.some(t => t.id == opt.topic))
    && (opt.mode === "all" || (opt.mode === "dont_know" ? S.attempts[e.key] === "dont_know" : !S.attempts[e.key])));

  function setup() {
    KEYHANDLER = null;
    const course = exams.filter(e => e.source === "course");
    const know = course.filter(e => S.attempts[e.key] === "know").length, dk = course.filter(e => S.attempts[e.key] === "dont_know").length;
    page.innerHTML = `<div class="practice">
      <div class="head"><div><h1>考古題練習</h1><p class="lead">一次一題：先自己想，再看解答，然後誠實按「會了」或「不會」。</p></div></div>
      ${student ? `<div class="card" style="margin-bottom:16px"><div class="row"><b>本課程 ${course.length} 題</b><span class="spacer"></span><span class="pill ok">會了 ${know}</span><span class="pill hot">不會 ${dk}</span><span class="pill">還沒練 ${course.length - know - dk}</span></div>
        <div class="progress" style="margin-top:12px;display:flex"><i style="width:${100 * know / course.length}%;background:var(--ok)"></i><i style="width:${100 * dk / course.length}%;background:var(--hot)"></i></div></div>` : ""}
      <div class="card stack" style="gap:18px">
        <div class="grid g2">
          <div><label class="lbl" for="pc">章節</label><select class="field" style="width:100%" id="pc"><option value="">全部章節</option>${S.chapters.map(c => `<option value="${c.id}" ${opt.chapter == c.id ? "selected" : ""}>第 ${c.id} 章 ${esc(c.title)}</option>`).join("")}</select></div>
          <div><label class="lbl" for="pt">主題</label><select class="field" style="width:100%" id="pt"></select></div>
        </div>
        <div class="row" style="gap:24px">
          <div><label class="lbl">題目來源</label><div class="seg" data-k="source"><button data-v="course">本課程考古題</button><button data-v="all">含研究所題</button></div></div>
          ${student ? `<div><label class="lbl">範圍</label><div class="seg" data-k="mode"><button data-v="all">全部</button><button data-v="new">還沒練過</button><button data-v="dont_know">只練不會的</button></div></div>` : ""}
          <div><label class="lbl">順序</label><div class="seg" data-k="order"><button data-v="paper">依考卷</button><button data-v="random">隨機</button></div></div>
        </div>
        <div class="row"><span class="muted" id="cnt"></span><span class="spacer"></span><button class="btn primary lg" id="start">${ic("play", "sm")}開始練習</button></div>
      </div></div>`;
    const drawTopics = () => { $("#pt").innerHTML = `<option value="">全部主題</option>` + topicsOf(opt.chapter).map(t => `<option value="${t.id}" ${opt.topic == t.id ? "selected" : ""}>${opt.chapter ? "" : "第 " + t.chapter_id + " 章・"}${esc(t.name)}</option>`).join(""); };
    const refresh = () => {
      $$(".seg[data-k]").forEach(s => $$("button", s).forEach(b => b.classList.toggle("on", opt[s.dataset.k] === b.dataset.v)));
      const n = pick().length;
      $("#cnt").textContent = n ? `共 ${n} 題` : "沒有符合條件的題目，換個範圍試試";
      $("#start").disabled = !n;
      store.set("practice", opt);
    };
    $("#pc").onchange = e => { opt.chapter = e.target.value; opt.topic = ""; drawTopics(); refresh(); };
    $("#pt").onchange = e => { opt.topic = e.target.value; refresh(); };
    $$(".seg[data-k] button").forEach(b => b.onclick = () => { opt[b.parentElement.dataset.k] = b.dataset.v; refresh(); });
    $("#start").onclick = () => { const list = pick(); run(opt.order === "random" ? shuffle(list) : list); };
    drawTopics(); refresh();
  }

  function run(list) {
    let i = 0, revealed = false;
    const result = {};
    function card() {
      const e = list[i], img = imgOf(e);
      revealed = false;
      page.innerHTML = `<div class="practice">
        <div class="row" style="margin:16px 0"><button class="btn ghost sm" id="quit">${ic("back", "sm")}結束練習</button><span class="spacer"></span><span class="muted" style="font-variant-numeric:tabular-nums">${i + 1} / ${list.length}</span></div>
        <div class="progress" style="margin-bottom:16px"><i style="width:${100 * i / list.length}%"></i></div>
        <div class="card qcard">
          <div class="qmeta"><span class="pill ${SRC[e.source][1]}">${SRC[e.source][0]}</span><b>${esc(examTitle(e))}</b>${statusPill(e.key)}</div>
          <div class="chips" style="margin-bottom:14px">${e.topics.map(t => `<span class="pill brand">第 ${t.chapter_id} 章・${esc(t.name)}</span>`).join("")}</div>
          <pre class="qtext">${esc(examText(e))}</pre>
          ${img ? `<details class="more" style="margin-top:12px" ${e.text_quality === "image_first" ? "open" : ""}><summary>${ic("file", "sm")}看原始題目（含圖）</summary><img class="figure" src="${img}" alt="原始題目" loading="lazy"></details>` : ""}
          <div id="reveal" style="margin-top:16px"></div>
          ${student ? `<div class="answer-bar"><button class="btn hot lg" id="dk">${ic("help", "sm")}不會 <span class="kbd">1</span></button><button class="btn okay lg" id="kn">${ic("check", "sm")}會了 <span class="kbd">2</span></button></div>` : `<div class="answer-bar"><button class="btn lg" id="kn">下一題 ${ic("right", "sm")}</button></div>`}
          <div class="row" style="margin-top:12px"><button class="btn ghost sm" id="skip">跳過 →</button><span class="spacer"></span>${e.page_id ? `<button class="btn ghost sm" id="toSlide">${ic("book", "sm")}看講義那一頁</button>` : `<button class="btn ghost sm" id="toTopic">${ic("book", "sm")}看這個主題的重點</button>`}</div>
        </div>
        <p class="faint kbd-hint" style="text-align:center;margin-top:12px">空白鍵：看解答・1：不會・2：會了・→：跳過</p></div>`;
      drawReveal();
      $("#quit").onclick = done;
      $("#skip").onclick = next;
      if ($("#dk")) $("#dk").onclick = () => answer("dont_know");
      $("#kn").onclick = () => student ? answer("know") : next();
      if ($("#toSlide")) $("#toSlide").onclick = () => go(`/chapter/${e.chapter_id}?page=${e.page_id}`);
      if ($("#toTopic")) $("#toTopic").onclick = () => { const t = e.topics[0]; go(`/chapter/${t.chapter_id}?topic=${t.id}`); };
    }
    function drawReveal() {
      const e = list[i], r = $("#reveal");
      const links = e.links.filter(l => l.source !== "course");
      if (!revealed) {
        if (!e.answer && !links.length) { r.innerHTML = `<p class="faint" style="margin:0">這題沒有附解答，可以看原始題目、回講義對照後再自評。</p>`; return; }
        r.innerHTML = `<button class="btn" id="rv">${ic("eye", "sm")}${e.answer ? "看解答" : "看相似題詳解"} <span class="kbd">空白</span></button>`;
        $("#rv").onclick = () => { revealed = true; drawReveal(); };
        return;
      }
      r.innerHTML = (e.answer ? `<pre class="qtext ans">${esc(e.answer)}</pre>` : "")
        + (links.length ? `<p class="faint" style="margin:10px 0 0">${e.source === "course" ? "這題的出題來源／相似題：" : "相關題目："}</p>${links.map(l => `<button class="exam-row" data-e="${l.id}"><div class="et">${ic("link", "sm")}${esc(l.source === "bank" ? l.title + "・" + l.no : l.title)}</div></button>`).join("")}` : "");
      bindExams(r);
    }
    async function answer(res) { await setAttempt(list[i], res); result[list[i].key] = res; next(); }
    function next() { i++; if (i >= list.length) done(); else card(); }
    function done() {
      KEYHANDLER = null;
      const k = Object.values(result).filter(v => v === "know").length, dkList = list.filter(e => result[e.key] === "dont_know");
      page.innerHTML = `<div class="practice"><div class="card" style="text-align:center;padding:36px;margin-top:24px">
        <h1>練習結束</h1><p class="lead">這次作答 ${Object.keys(result).length} 題</p>
        <div class="grid g2" style="max-width:420px;margin:24px auto"><div><div class="summary-num" style="color:var(--ok)">${k}</div><span class="muted">會了</span></div><div><div class="summary-num" style="color:var(--hot)">${dkList.length}</div><span class="muted">不會</span></div></div>
        <div class="row" style="justify-content:center">${dkList.length ? `<button class="btn primary" id="again">${ic("refresh", "sm")}再練一次不會的 ${dkList.length} 題</button>` : ""}<button class="btn" id="back">回到設定</button></div></div>
        ${dkList.length ? `<div class="section"><div class="row-head"><h2>不會的題目</h2><span class="faint">點開看解答，或回講義複習</span></div><div class="card">${dkList.map(examRow).join("")}</div></div>` : ""}</div>`;
      if ($("#again")) $("#again").onclick = () => run(dkList);
      $("#back").onclick = setup;
      bindExams(page);
    }
    KEYHANDLER = ev => {
      if (ev.key === " ") { ev.preventDefault(); if (!revealed && $("#rv") && !$("#rv").disabled) { revealed = true; drawReveal(); } }
      else if (ev.key === "1" && student) answer("dont_know");
      else if (ev.key === "2") student ? answer("know") : next();
      else if (ev.key === "ArrowRight") next();
    };
    card();
  }
  setup();
}

// ===================== 歷屆題庫 =====================
async function viewExams(page) {
  const exams = await loadExams();
  const course = exams.filter(e => e.source === "course"), student = ME.role === "student";
  const cnt = {};
  course.forEach(e => e.topics.forEach(t => { cnt[t.id] = cnt[t.id] || { ...t, n: 0 }; cnt[t.id].n++; }));
  const top = Object.values(cnt).sort((a, b) => b.n - a.n).slice(0, 10), max = top[0]?.n || 1;
  const chs = [...new Map(exams.flatMap(e => e.topics.map(t => [t.chapter_id, t.chapter_id]))).keys()].sort((a, b) => a - b);
  const titles = [...new Set(course.map(e => e.exam_title))];
  const f = store.get("exam_filter", { src: "course", ch: "", paper: "", st: "", kw: "" });
  page.innerHTML = `
    <div class="head"><div><h1>歷屆題庫</h1><p class="lead">本課程考古題 ${course.length} 題（${titles.length} 份考卷），研究所考題 ${exams.length - course.length} 題。點題目看解答、原始試卷與出題來源。</p></div>
      <button class="btn primary" onclick="go('/practice')">${ic("target", "sm")}用練習模式做題</button></div>
    <details class="card more" style="margin-bottom:16px" open><summary><h2 style="font-size:16px;color:var(--ink)">本課程最常考的主題</h2></summary>
      ${top.map(t => `<div class="hbar" style="cursor:pointer" data-read="${t.chapter_id}:${t.id}"><span>第 ${t.chapter_id} 章・${esc(t.name)}</span><span class="m"><i style="width:${100 * t.n / max}%;background:var(--hot)"></i></span><b>${t.n} 題</b></div>`).join("")}
    </details>
    <div class="card flat" style="margin-bottom:12px;padding:14px"><div class="row">
      <div class="seg" id="fsrc"><button data-v="course">本課程</button><button data-v="grad">研究所</button><button data-v="">全部</button></div>
      <select class="field" id="fch"><option value="">全部章節</option>${chs.map(c => `<option value="${c}">第 ${c} 章</option>`).join("")}</select>
      <select class="field" id="fpaper"><option value="">全部考卷</option>${titles.map(t => `<option>${esc(t)}</option>`).join("")}</select>
      ${student ? `<select class="field" id="fst"><option value="">全部狀態</option><option value="new">還沒練</option><option value="dont_know">不會</option><option value="know">會了</option></select>` : ""}
      <input class="field" id="fkw" placeholder="題目關鍵字" style="flex:1;min-width:140px">
    </div></div>
    <div class="card pad0"><div class="tablewrap" style="max-height:none"><table><thead><tr><th>出處</th><th class="hide-sm">主題</th><th>題目</th>${student ? "<th>狀態</th>" : ""}</tr></thead><tbody id="tb"></tbody></table></div></div>`;
  ["fch", "fpaper", "fst", "fkw"].forEach(id => { const el = $("#" + id); if (el) el.value = f[{ fch: "ch", fpaper: "paper", fst: "st", fkw: "kw" }[id]] || ""; });
  const draw = () => {
    $$("#fsrc button").forEach(b => b.classList.toggle("on", b.dataset.v === f.src));
    store.set("exam_filter", f);
    const kw = f.kw.trim().toLowerCase();
    const list = exams.filter(e => (!f.src || (f.src === "course" ? e.source === "course" : e.source !== "course"))
      && (!f.ch || e.topics.some(t => t.chapter_id == f.ch)) && (!f.paper || e.exam_title === f.paper)
      && (!f.st || (f.st === "new" ? !S.attempts[e.key] : S.attempts[e.key] === f.st))
      && (!kw || (e.text || "").toLowerCase().includes(kw) || e.topics.some(t => t.name.toLowerCase().includes(kw))));
    $("#tb").innerHTML = list.slice(0, 300).map(e => `<tr class="click" data-e="${e.id}">
      <td style="white-space:nowrap"><b>${esc(e.source === "course" ? e.exam_title : (e.label || e.exam_title))}</b><br><span class="faint">${e.source === "course" ? "第 " + esc(e.question_no) + " 題" : e.source === "bank" ? esc(e.question_no) : "講義 p." + e.page_no}</span></td>
      <td class="hide-sm"><div class="chips">${e.topics.slice(0, 2).map(t => `<span class="pill">${t.chapter_id}・${esc(t.name)}</span>`).join("")}</div></td>
      <td><div class="clip">${esc(examText(e))}</div></td>${student ? `<td>${statusPill(e.key) || '<span class="faint">—</span>'}</td>` : ""}</tr>`).join("")
      || `<tr><td colspan="4"><div class="empty">${ic("search")}<h3>沒有符合的題目</h3><p>試試清除篩選條件</p></div></td></tr>`;
    bindExams($("#tb"));
  };
  $$("#fsrc button").forEach(b => b.onclick = () => { f.src = b.dataset.v; draw(); });
  $("#fch").onchange = e => { f.ch = e.target.value; draw(); };
  $("#fpaper").onchange = e => { f.paper = e.target.value; draw(); };
  if ($("#fst")) $("#fst").onchange = e => { f.st = e.target.value; draw(); };
  $("#fkw").oninput = e => { f.kw = e.target.value; draw(); };
  bindNav(page); draw();
}

// ===================== 搜尋 =====================
async function viewSearch(page, query) {
  $("#q").value = query;
  if (!query) { page.innerHTML = `<div class="empty">${ic("search")}<h3>搜尋講義與考題</h3><p>中英文都可以，例如「AVL 旋轉」「row major」「合併排序」</p></div>`; return; }
  const { results } = await api("/api/search?q=" + encodeURIComponent(query));
  const slides = results.filter(r => !r.exam_id), exams = results.filter(r => r.exam_id);
  const item = r => `<button class="exam-row" ${r.exam_id ? `data-e="${r.exam_id}"` : `data-page="${r.chapter_id}:${r.page_id}"`} style="padding:14px 18px">
      <div class="et">${r.exam_id ? '<span class="pill hot">考題</span>' : r.kind === "exam" ? '<span class="pill warn">研究所題</span>' : '<span class="pill brand">講義</span>'}${esc(r.title || "(無標題)")}</div>
      <div class="faint">第 ${r.chapter_id} 章・${esc(r.topic || "")}${r.page_no ? "・p." + r.page_no : ""}</div><div class="clip">${esc(r.snippet)}</div></button>`;
  page.innerHTML = `<div class="head"><div><h1>「${esc(query)}」的搜尋結果</h1><p class="lead">${results.length ? `講義 ${slides.length} 頁、考題 ${exams.length} 題` : ""}</p></div></div>
    ${results.length ? `<div class="grid g2" style="align-items:start">
      <div><h2 style="margin-bottom:10px">講義</h2><div class="card pad0">${slides.map(item).join("") || '<p class="empty">沒有相關講義頁</p>'}</div></div>
      <div><h2 style="margin-bottom:10px">考題</h2><div class="card pad0">${exams.map(item).join("") || '<p class="empty">沒有相關考題</p>'}</div></div></div>`
      : `<div class="empty">${ic("search")}<h3>講義和考題裡都找不到「${esc(query)}」</h3><p>換個說法試試，例如用英文術語。這次搜尋會匿名回報給老師，讓老師知道大家在找什麼。</p></div>`}`;
  bindExams(page);
  $$("[data-page]", page).forEach(b => b.onclick = () => { const [c, p] = b.dataset.page.split(":"); go(`/chapter/${c}?page=${p}`); });
}

// ===================== 老師：卡關總覽 =====================
function meter(v) {
  const c = v >= 40 ? "var(--hot)" : v >= 20 ? "var(--warn)" : "var(--brand)";
  return `<div class="meter"><span class="m"><i style="width:${Math.min(100, v)}%;background:${c}"></i></span><b style="color:${c}">${v}</b></div>`;
}
const DAYS = [["7", "近 7 天"], ["30", "近 30 天"], ["", "全部"]];
async function viewDash(page) {
  const d = await api("/api/t/dashboard" + (S.days ? "?days=" + S.days : ""));
  const o = d.overview, noData = !o.views && !o.practiced;
  const topics = d.topics.filter(t => t.viewers > 0 || t.practice_dont_know > 0);
  let sort = { k: "index", dir: -1 }, chf = "";
  const pct = o.practiced ? Math.round(100 * o.dont_know / o.practiced) : 0;
  page.innerHTML = `
    <div class="head"><div><h1>卡關總覽</h1><p class="lead">從學生的翻頁、停留時間、「看不懂」標記與考古題自評，找出需要加強的主題。</p></div>
      <div class="row"><div class="seg" id="days">${DAYS.map(([v, t]) => `<button data-v="${v}" class="${String(S.days || "") === v ? "on" : ""}">${t}</button>`).join("")}</div>
      <a class="btn" href="/api/t/export.csv?token=${encodeURIComponent(TOKEN)}${S.days ? "&days=" + S.days : ""}">${ic("download", "sm")}匯出 CSV</a></div></div>
    ${ME.default_pw ? `<div class="note" style="margin-bottom:12px">${ic("help", "sm")}<span>還在用預設密碼，請到 <a href="#/t/settings">設定</a> 修改。</span></div>` : ""}
    ${o.demo_users ? `<div class="note info" style="margin-bottom:12px">${ic("help", "sm")}<span>目前包含 ${o.demo_users} 位示範學生的模擬資料，正式使用前請到 <a href="#/t/settings">設定</a> 清除。</span></div>` : ""}
    <div class="grid g4">
      <div class="card kpi"><div class="k">${ic("users", "sm")}使用的學生</div><div class="v">${o.students}</div></div>
      <div class="card kpi"><div class="k">${ic("clock", "sm")}閱讀時數</div><div class="v">${(o.minutes / 60).toFixed(1)}<small style="font-size:14px"> 小時</small></div><div class="s">翻頁 ${o.views.toLocaleString()} 次</div></div>
      <div class="card kpi"><div class="k">${ic("help", "sm")}「看不懂」標記</div><div class="v" style="color:var(--hot)">${o.stuck}</div></div>
      <div class="card kpi"><div class="k">${ic("target", "sm")}考古題練習</div><div class="v">${o.practiced}</div><div class="s">其中 ${pct}% 自評不會</div></div>
    </div>
    ${noData ? `<div class="card empty" style="margin-top:16px">${ic("chart")}<h3>這段期間還沒有學生使用紀錄</h3><p>可以切換到「全部」，或到「設定」產生示範資料看看效果。</p><button class="btn primary" id="demo">產生 30 位示範學生</button></div>` : `
    ${d.tips.length ? `<div class="section"><div class="row-head"><h2>需要關注</h2><span class="faint">依卡關指數自動產生</span></div>
      <div class="grid g3">${d.tips.slice(0, 3).map(t => `<div class="card alert-card">${t.topic_id ? `<span class="faint">第 ${t.chapter_id} 章</span>` : ""}<p style="margin:0">${esc(t.text)}</p>${t.topic_id ? `<div><button class="btn sm" data-topic="${t.topic_id}">看細節 ${ic("right", "sm")}</button></div>` : ""}</div>`).join("")}</div></div>` : ""}
    <div class="section"><div class="row-head"><h2>主題卡關排行</h2><select class="field" id="chf" style="padding:6px 10px"><option value="">全部章節</option>${d.chapters.map(c => `<option value="${c.id}">第 ${c.id} 章</option>`).join("")}</select></div>
      <div class="card pad0"><div class="tablewrap"><table><thead><tr>
        <th class="sortable" data-k="name">主題</th><th class="sortable" data-k="index">卡關指數</th><th class="sortable num" data-k="viewers">看過</th><th class="sortable num" data-k="stuck_users">看不懂</th>
        <th class="sortable num hide-sm" data-k="practice_dont_know">練習不會</th><th class="sortable num hide-sm" data-k="avg_minutes">分鐘/人</th><th class="sortable num" data-k="exams">考過</th></tr></thead><tbody id="ttb"></tbody></table></div></div>
      <p class="faint">卡關指數 =（按「看不懂」的人數 + 0.5 × 停留超過 ${d.long_dwell} 秒的人數）÷ 看過的人數，換算成 0–100。用人數計算，同一個人重複按不會灌分。點一列看該主題每一頁的狀況。</p></div>
    <div class="grid g2 section">
      <div><div class="row-head"><h2>最多人「不會」的考古題</h2></div><div class="card pad0">${d.hard_exams.length ? `<table><tbody>${d.hard_exams.slice(0, 8).map(x => `<tr class="click" data-e="${x.id}"><td><b>${esc(x.source === "course" ? x.exam_title + " 第 " + x.question_no + " 題" : (x.label || x.exam_title) + "・" + (x.question_no || ""))}</b><br><span class="faint">${esc(x.topic || "")}</span></td><td class="num"><span class="pill hot">${x.dont_know} 人不會</span></td></tr>`).join("")}</tbody></table>` : '<p class="empty">還沒有練習紀錄</p>'}</div></div>
      <div><div class="row-head"><h2>學生在搜尋什麼</h2></div><div class="card"><h3 style="margin-bottom:8px">熱門搜尋</h3><div class="chips">${d.searches.top.slice(0, 12).map(([q, n]) => `<span class="pill">${esc(q)} ×${n}</span>`).join("") || '<span class="faint">無</span>'}</div>
        <h3 style="margin:16px 0 8px">找不到結果（講義可能沒涵蓋）</h3><div class="chips">${d.searches.no_result.slice(0, 10).map(([q, n]) => `<span class="pill hot">${esc(q)} ×${n}</span>`).join("") || '<span class="faint">無</span>'}</div></div></div>
    </div>
    <div class="grid g2 section">
      <div><div class="row-head"><h2>各章閱讀時間</h2></div><div class="card">${(() => { const m = Math.max(1, ...d.chapters.map(c => c.minutes)); return d.chapters.map(c => `<div class="hbar"><span>第 ${c.id} 章 ${esc(c.title.split(" ")[0])}</span><span class="m"><i style="width:${100 * c.minutes / m}%"></i></span><span class="faint" style="text-align:right">${Math.round(c.minutes)} 分</span></div>`).join(""); })()}</div></div>
      <div><div class="row-head"><h2>最卡的講義頁</h2></div><div class="card pad0"><table><tbody>${d.pages.slice(0, 6).map(p => `<tr class="click" data-pg="${p.chapter_id}:${p.id}"><td style="width:76px"><img class="thumb" loading="lazy" src="/pages/${p.image}" alt=""></td><td><b>第 ${p.chapter_id} 章 p.${p.page_no}</b><br><span class="faint">${esc(p.topic || "")}</span></td><td>${meter(p.index)}</td></tr>`).join("")}</tbody></table></div></div>
    </div>`}`;
  $$("#days button").forEach(b => b.onclick = () => { S.days = b.dataset.v ? +b.dataset.v : null; route(); });
  if ($("#demo")) $("#demo").onclick = async () => { $("#demo").disabled = true; $("#demo").textContent = "產生中…"; await api("/api/t/demo", {}); S.days = null; toast("已產生示範資料"); route(); };
  if (noData) return;
  const drawTable = () => {
    const list = topics.filter(t => !chf || t.chapter_id == chf).sort((a, b) => {
      const x = a[sort.k], y = b[sort.k];
      return (typeof x === "string" ? x.localeCompare(y) : x - y) * sort.dir || b.viewers - a.viewers;
    });
    $$("th.sortable").forEach(th => th.innerHTML = th.textContent.replace(/[ ↑↓]+$/, "") + (th.dataset.k === sort.k ? (sort.dir < 0 ? " ↓" : " ↑") : ""));
    $("#ttb").innerHTML = list.map(t => `<tr class="click" data-topic="${t.id}"><td><b>${esc(t.name)}</b><br><span class="faint">第 ${t.chapter_id} 章</span></td><td>${meter(t.index)}</td><td class="num">${t.viewers}</td><td class="num">${t.stuck_users}</td><td class="num hide-sm">${t.practice_dont_know || "—"}</td><td class="num hide-sm">${t.avg_minutes}</td><td class="num">${t.exams ? `<span class="pill hot">${t.exams}</span>` : "—"}</td></tr>`).join("")
      || `<tr><td colspan="7" class="empty">這一章還沒有資料</td></tr>`;
    $$("#ttb [data-topic]").forEach(r => r.onclick = () => topicDrawer(+r.dataset.topic));
  };
  $$("th.sortable").forEach(th => th.onclick = () => { sort = { k: th.dataset.k, dir: sort.k === th.dataset.k ? -sort.dir : (th.dataset.k === "name" ? 1 : -1) }; drawTable(); });
  $("#chf").onchange = e => { chf = e.target.value; drawTable(); };
  $$(".alert-card [data-topic]").forEach(b => b.onclick = () => topicDrawer(+b.dataset.topic));
  $$("[data-pg]").forEach(r => r.onclick = () => { const [c, p] = r.dataset.pg.split(":"); go(`/chapter/${c}?page=${p}`); });
  bindExams(page);
  drawTable();
}
async function topicDrawer(tid) {
  const d = await api(`/api/t/topic/${tid}` + (S.days ? "?days=" + S.days : ""));
  const t = d.topic;
  const o = overlay(`
    <div class="dh"><div style="flex:1"><span class="faint">第 ${t.chapter_id} 章 ${esc(t.chapter)}</span><h2>${esc(t.name)}</h2></div><button class="btn ghost iconbtn" data-close aria-label="關閉">${ic("x")}</button></div>
    <div class="db">
      <div class="grid g4">
        <div class="kpi card flat"><div class="k">卡關指數</div><div class="v">${t.index ?? 0}</div></div>
        <div class="kpi card flat"><div class="k">看不懂</div><div class="v">${t.stuck_users ?? 0}<small style="font-size:13px"> / ${t.viewers ?? 0} 人</small></div></div>
        <div class="kpi card flat"><div class="k">練習不會</div><div class="v">${t.practice_dont_know ?? 0}<small style="font-size:13px"> 人</small></div></div>
        <div class="kpi card flat"><div class="k">本課程考過</div><div class="v">${t.exams ?? 0}<small style="font-size:13px"> 題</small></div></div>
      </div>
      ${d.pages.length ? `<div><h3 style="margin-bottom:8px">每一頁的狀況</h3><div class="card pad0 flat"><table><thead><tr><th>頁</th><th>卡關指數</th><th class="num">看不懂</th><th class="num">平均停留</th></tr></thead><tbody>
        ${d.pages.map(p => `<tr class="click" data-pg="${p.chapter_id}:${p.id}"><td><div class="row" style="flex-wrap:nowrap"><img class="thumb" loading="lazy" src="/pages/${p.image}" alt=""><span>p.${p.page_no}<br><span class="faint">${esc((p.title || "").slice(0, 24))}</span></span></div></td><td>${meter(p.index)}</td><td class="num">${p.stuck_users}</td><td class="num">${Math.round(p.avg_dwell)} 秒</td></tr>`).join("")}</tbody></table></div></div>`
      : '<p class="muted">這個主題沒有講義頁，或這段期間沒人看過。</p>'}
      ${d.hard_exams.length ? `<div><h3 style="margin-bottom:8px">學生自評不會的考題</h3>${d.hard_exams.map(x => `<button class="exam-row" data-e="${x.id}"><div class="et">${esc(x.source === "course" ? x.exam_title + " 第 " + x.question_no + " 題" : (x.label || x.exam_title) + "・" + (x.question_no || ""))}<span class="pill hot">${x.dont_know} 人不會</span><span class="pill ok">${x.know} 人會</span></div></button>`).join("")}</div>` : ""}
      <div class="row"><button class="btn primary" id="openCh">${ic("book", "sm")}打開這個主題的講義</button></div>
    </div>`, "drawer");
  $$("[data-pg]", o).forEach(r => r.onclick = () => { const [c, p] = r.dataset.pg.split(":"); closeOverlay(); go(`/chapter/${c}?page=${p}`); });
  $("#openCh", o).onclick = () => { closeOverlay(); go(`/chapter/${t.chapter_id}?topic=${t.id}`); };
  bindExams(o);
}

async function viewStudents(page) {
  const { students } = await api("/api/t/students" + (S.days ? "?days=" + S.days : ""));
  page.innerHTML = `<div class="head"><div><h1>學生</h1><p class="lead">個人資料只有老師看得到；學生端只顯示匿名統計（至少 3 人）。</p></div>
    <input class="field" id="sf2" placeholder="搜尋學號或姓名" style="min-width:220px"></div>
    <div class="card pad0"><div class="tablewrap" style="max-height:none"><table><thead><tr><th>學號</th><th>姓名</th><th class="num">已讀頁數</th><th class="num">閱讀分鐘</th><th class="num">看不懂</th><th class="num">練習（不會）</th><th class="hide-sm">最後使用</th></tr></thead><tbody id="stb"></tbody></table></div></div>`;
  const draw = kw => {
    const l = students.filter(s => !kw || (s.student_no + (s.name || "")).toLowerCase().includes(kw.toLowerCase()));
    $("#stb").innerHTML = l.map(s => `<tr><td>${esc(s.student_no)} ${s.is_demo ? '<span class="pill">示範</span>' : ""}</td><td>${esc(s.name || "")}</td><td class="num">${s.pages}</td><td class="num">${s.minutes}</td><td class="num">${s.stuck ? `<span class="pill hot">${s.stuck}</span>` : 0}</td><td class="num">${s.practiced}${s.dont_know ? `（${s.dont_know}）` : ""}</td><td class="faint hide-sm">${esc(s.last_seen || "—")}</td></tr>`).join("")
      || `<tr><td colspan="7"><div class="empty">${ic("users")}<h3>還沒有學生</h3><p>學生輸入學號登入後就會出現在這裡。</p></div></td></tr>`;
  };
  $("#sf2").oninput = e => draw(e.target.value);
  draw("");
}

async function viewPoints(page) {
  const { chapters } = await api("/api/chapters");
  const cid = S.pchap || chapters[0].id;
  const d = await api("/api/chapter/" + cid);
  page.innerHTML = `<div class="head"><div><h1>重點管理</h1><p class="lead">預設重點由講義整理而來。老師新增的重點會以綠色標示，學生端立即看得到。</p></div>
    <select class="field" id="pc">${chapters.map(c => `<option value="${c.id}" ${c.id === cid ? "selected" : ""}>第 ${c.id} 章 ${esc(c.title)}</option>`).join("")}</select></div>
    <div class="stack">${d.topics.map(t => `<div class="card"><div class="row" style="margin-bottom:10px"><h2>${esc(t.name)}</h2>${t.first_page ? `<span class="faint">p.${t.first_page}–${t.last_page}</span>` : ""}${t.course_exams ? `<span class="pill hot">考過 ${t.course_exams} 題</span>` : ""}</div>
      <ul class="points" style="margin-bottom:12px">${t.points.map(k => `<li class="${k.source === "teacher" ? "teacher" : ""}"><span>${esc(k.content)}</span> <button class="btn ghost sm" data-del="${k.id}" aria-label="刪除">${ic("trash", "sm")}</button></li>`).join("")}</ul>
      <form class="row" data-t="${t.id}"><input class="field" style="flex:1" placeholder="補充一條重點，例如「這題常考，注意 LR 旋轉的順序」"><button class="btn primary">${ic("plus", "sm")}新增</button></form></div>`).join("")}</div>`;
  $("#pc").onchange = e => { S.pchap = +e.target.value; route(); };
  $$("[data-del]").forEach(b => b.onclick = async () => { if (!confirm("確定刪除這條重點？")) return; await api("/api/t/keypoint", { delete: +b.dataset.del }); toast("已刪除"); route(); });
  $$("form[data-t]").forEach(f => f.onsubmit = async e => { e.preventDefault(); const v = $("input", f).value.trim(); if (!v) return; await api("/api/t/keypoint", { topic_id: +f.dataset.t, content: v }); toast("已新增，學生端會看到"); route(); });
}

async function viewSettings(page) {
  const d = await api("/api/t/dashboard");
  page.innerHTML = `<div class="head"><div><h1>設定</h1></div></div>
    <div class="grid g2" style="align-items:start">
      <form class="card stack" id="pw"><h2>修改教師密碼</h2><div><label class="lbl" for="np">新密碼（至少 6 個字元）</label><input class="field" style="width:100%" type="password" id="np" autocomplete="new-password"></div><div><button class="btn primary">儲存</button></div></form>
      <div class="card stack"><h2>示範資料</h2><p class="muted" style="margin:0">產生 30 位模擬學生三週內的閱讀、看不懂與練習紀錄，方便展示儀表板。不會影響真實學生的資料。</p>
        <div class="row">${d.overview.demo_users ? `<span class="pill">目前有 ${d.overview.demo_users} 位示範學生</span><button class="btn hot" id="clr">${ic("trash", "sm")}清除示範資料</button>` : `<button class="btn primary" id="gen">${ic("sparkle", "sm")}產生示範資料</button>`}</div></div>
      <div class="card stack"><h2>同學怎麼連線？</h2><p class="muted" style="margin:0">雙擊「啟動(手機同網路也能連).bat」，黑色視窗會顯示一個網址（例如 http://192.168.1.20:8765），同一個 Wi-Fi 的同學用手機或電腦打開就能用。</p></div>
      <div class="card stack"><h2>更新講義或考卷</h2><p class="muted" style="margin:0">把 PDF 放進「講義」或「考古題」資料夾，雙擊「匯入講義.bat」。學生的使用紀錄會保留。</p></div>
    </div>`;
  $("#pw").onsubmit = async e => { e.preventDefault(); try { await api("/api/t/password", { new: $("#np").value }); ME.default_pw = false; $("#np").value = ""; toast("密碼已更新"); } catch (err) { toast(err.message); } };
  if ($("#gen")) $("#gen").onclick = async () => { $("#gen").disabled = true; $("#gen").textContent = "產生中…"; await api("/api/t/demo", {}); S.days = null; toast("已產生示範資料"); go("/t/dash"); };
  if ($("#clr")) $("#clr").onclick = async () => { if (!confirm("清除所有示範學生的資料？")) return; await api("/api/t/demo", { clear: true }); toast("已清除"); route(); };
}

// ===================== 啟動 =====================
(async () => {
  try { if (TOKEN) await loadMe(); } catch (e) { ME = null; }
  route();
})();
