```javascript
const el = (id) => document.getElementById(id);
let panicMode = false;

function refreshBackupCode(markFresh) {
  if (panicMode) return;
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("rt18_")) dump[k] = localStorage.getItem(k);
  }
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(dump))));
  if (el("backupBox")) el("backupBox").value = code;
  if (markFresh && el("backupFreshBadge")) el("backupFreshBadge").textContent = "• Auto-Updated!";
}

const readData = (k, def) => {
  if (panicMode) return def;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; }
};
const writeData = (k, v) => {
  if (!panicMode) { localStorage.setItem(k, JSON.stringify(v)); refreshBackupCode(true); }
};

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    btn.classList.add("active");
    el(btn.dataset.tab).classList.remove("hidden");
  });
});

const decoy = el("decoyOverlay");
const openDecoy = () => decoy.classList.remove("hidden");
const closeDecoy = () => decoy.classList.add("hidden");
document.addEventListener("dblclick", (e) => {
  if (!decoy.classList.contains("hidden")) return;
  if (!e.target.closest("button, input, select, textarea, a, canvas, .bubble")) openDecoy();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDecoy(); });
el("btnDecoy").addEventListener("click", openDecoy);
el("unlockDecoyBtn").addEventListener("click", (e) => { e.stopPropagation(); closeDecoy(); });
el("pinDecoyBtn").addEventListener("click", openDecoy);

document.querySelectorAll(".mode-btn").forEach((b) => {
  b.addEventListener("click", () => {
    const m = b.dataset.mode;
    decoy.className = "decoy decoy-" + m;
    el("decoyHistoryView").classList.toggle("hidden", m !== "history");
    el("decoyCalcView").classList.toggle("hidden", m !== "calc");
    el("decoyUpdateView").classList.toggle("hidden", m !== "update");
  });
});

function loadCustomDecoy() {
  const d = readData("rt18_decoy", null);
  if (d && d.title) el("customDecoyTitle").textContent = d.title;
  if (d && d.body) el("customDecoyBody").textContent = d.body;
}
el("saveDecoyBtn").addEventListener("click", () => {
  writeData("rt18_decoy", { title: el("decoyEditTitle").value.trim(), body: el("decoyEditBody").value.trim() });
  loadCustomDecoy();
  el("saveDecoyBtn").textContent = "Saved!";
  setTimeout(() => { el("saveDecoyBtn").textContent = "Save Custom Decoy Notes"; }, 1200);
});

let calcExpr = "";
["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"].forEach((k) => {
  const btn = document.createElement("button"); btn.textContent = k;
  if ("/*-+=".includes(k)) btn.className = "op";
  btn.addEventListener("click", () => {
    if (k === "C") { calcExpr = ""; el("calcDisp").value = "0"; }
    else if (k === "=") {
      try { calcExpr = String(Function("return (" + (calcExpr || 0) + ")")()); el("calcDisp").value = calcExpr; }
      catch { el("calcDisp").value = "Error"; calcExpr = ""; }
    } else { calcExpr += k; el("calcDisp").value = calcExpr; }
  });
  el("calcKeys").appendChild(btn);
});function applyTheme(t) { document.body.className = t; el("selTheme").value = t; localStorage.setItem("rt18_theme", t); }
el("selTheme").addEventListener("change", (e) => { document.documentElement.style.removeProperty("--accent"); localStorage.removeItem("rt18_accent"); applyTheme(e.target.value); });
applyTheme(localStorage.getItem("rt18_theme") || "");

const savedAccent = localStorage.getItem("rt18_accent");
if (savedAccent) { document.documentElement.style.setProperty("--accent", savedAccent); el("customAccentIn").value = savedAccent; }
el("customAccentIn").addEventListener("input", (e) => { document.documentElement.style.setProperty("--accent", e.target.value); localStorage.setItem("rt18_accent", e.target.value); });

let cloaked = false;
el("btnCloak").addEventListener("click", () => { cloaked = !cloaked; document.title = cloaked ? "Study Notes — Chapter 7" : "Road to 18"; el("btnCloak").textContent = cloaked ? "Tab Cloak: ON" : "Tab Cloak: OFF"; });
el("btnQuickExit").addEventListener("click", () => { window.location.replace(el("exitDestSel").value || "https://google.com"); });

const openBug = () => el("bugModal").classList.remove("hidden");
const closeBug = () => el("bugModal").classList.add("hidden");
el("btnOpenBugTop").addEventListener("click", openBug);
el("btnOpenBugBottom").addEventListener("click", openBug);
el("bugCloseBtn").addEventListener("click", closeBug);
el("bugSubmitGhBtn").addEventListener("click", () => {
  const area = el("bugArea").value, desc = el("bugText").value.trim() || "Describe bug...";
  const title = encodeURIComponent("[Bug V4.0.2] " + area);
  const body = encodeURIComponent("**Area:** " + area + "\n**Details:**\n" + desc);
  const repo = "https://github.com";
  window.open(repo + "?title=" + title + "&body=" + body, "_blank");
  closeBug();
});

function refreshPinUI() { const rp = localStorage.getItem("rt18_rpin"), pp = localStorage.getItem("rt18_ppin"); el("pinStatus").textContent = rp ? "PIN Status: ON" + (pp ? " (+ Panic PIN)" : "") : "PIN Status: Off"; }
function lockScreen() { if (localStorage.getItem("rt18_rpin")) { el("pinUnlockIn").value = ""; el("pinErr").textContent = ""; el("pinOverlay").classList.remove("hidden"); } }
el("savePinsBtn").addEventListener("click", () => {
  const r = el("realPinIn").value.trim(), p = el("panicPinIn").value.trim();
  if (!/^\d{4}$/.test(r)) { el("pinStatus").textContent = "Real PIN must be 4 digits!"; return; }
  if (p && !/^\d{4}$/.test(p)) { el("pinStatus").textContent = "Panic PIN must be 4 digits!"; return; }
  localStorage.setItem("rt18_rpin", r); if (p) localStorage.setItem("rt18_ppin", p); else localStorage.removeItem("rt18_ppin");
  el("realPinIn").value = ""; el("panicPinIn").value = ""; refreshPinUI();
});
el("clearPinsBtn").addEventListener("click", () => { localStorage.removeItem("rt18_rpin"); localStorage.removeItem("rt18_ppin"); refreshPinUI(); });
el("btnLockNow").addEventListener("click", () => { if (!localStorage.getItem("rt18_rpin")) openDecoy(); else lockScreen(); });
el("pinUnlockBtn").addEventListener("click", () => {
  const guess = el("pinUnlockIn").value;
  if (guess === localStorage.getItem("rt18_rpin")) { panicMode = false; el("pinOverlay").classList.add("hidden"); bootAll(); }
  else if (localStorage.getItem("rt18_ppin") && guess === localStorage.getItem("rt18_ppin")) { panicMode = true; el("pinOverlay").classList.add("hidden"); bootAll(); }
  else { el("pinErr").textContent = "Incorrect PIN."; }
});
let idleT = null;
function resetIdle() { clearTimeout(idleT); idleT = setTimeout(lockScreen, 120000); }
["click", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, resetIdle));
resetIdle(); refreshPinUI();
if (localStorage.getItem("rt18_rpin")) lockScreen();
function loadCustomProfile() {
  const p = readData("rt18_prof", { name: "", pron: "", motto: "", bday: "" });
  el("userNameIn").value = p.name; el("userPronIn").value = p.pron; el("userMottoIn").value = p.motto; el("bdayIn").value = p.bday;
  const who = p.name ? p.name + (p.pron ? " (" + p.pron + ")" : "") + "'s" : "Your";
  el("heroGreeting").textContent = who + " Road to 18 & Independence";
  el("heroMotto").textContent = p.motto || "Customize your name, pronouns, motto, and 18th birthday below.";
}
el("saveProfBtn").addEventListener("click", () => { writeData("rt18_prof", { name: el("userNameIn").value.trim(), pron: el("userPronIn").value.trim(), motto: el("userMottoIn").value.trim(), bday: el("bdayIn").value }); loadCustomProfile(); tickCountdown(); drawCapsules(); });

function tickCountdown() {
  const val = readData("rt18_prof", {}).bday;
  if (!val) { ["cdDays","cdHours","cdMins","cdSecs"].forEach((id) => { el(id).textContent = "--"; }); return; }
  const diff = new Date(val + "T00:00:00") - new Date();
  if (diff <= 0) { ["cdDays","cdHours","cdMins","cdSecs"].forEach((id) => { el(id).textContent = "0"; }); return; }
  el("cdDays").textContent = Math.floor(diff / 86400000); el("cdHours").textContent = Math.floor((diff / 3600000) % 24);
  el("cdMins").textContent = Math.floor((diff / 60000) % 60); el("cdSecs").textContent = Math.floor((diff / 1000) % 60);
}
setInterval(tickCountdown, 1000);

function drawCapsules() {
  const box = el("capList"), caps = readData("rt18_caps", new Array()), bday = readData("rt18_prof", {}).bday;
  const is18 = bday && (new Date() >= new Date(bday + "T00:00:00")); box.innerHTML = "";
  caps.forEach((c, i) => {
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + c.t + ' (' + c.date + ')</b><div class="inline-row"><button type="button" class="mini-btn open-cap">' + (is18 ? "Read Letter" : "Unlock Early") + '</button><button type="button" class="del-x">✕</button></div></div><p class="dim cap-body hidden" style="margin-top:8px; color:var(--text); white-space:pre-wrap;"></p>';
    d.querySelector(".open-cap").addEventListener("click", () => {
      const rp = localStorage.getItem("rt18_rpin");
      if (!is18 && rp) { const g = prompt("Locked until your 18th birthday! Enter your 4-digit Real PIN:"); if (g !== rp) { alert("Incorrect PIN."); return; } }
      const p = d.querySelector(".cap-body"); p.textContent = c.b; p.classList.remove("hidden");
    });
    d.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_caps", new Array()); a.splice(i, 1); writeData("rt18_caps", a); drawCapsules(); });
    box.appendChild(d);
  });
}
el("saveCapBtn").addEventListener("click", () => { const t = el("capTitleIn").value.trim() || "Letter to 18-Year-Old Me", b = el("capBodyIn").value.trim(); if (!b) return; const a = readData("rt18_caps", new Array()); a.unshift({ t, b, date: new Date().toLocaleDateString() }); writeData("rt18_caps", a); el("capTitleIn").value = ""; el("capBodyIn").value = ""; drawCapsules(); });

function drawFutureReply() { el("futureReplyOut").textContent = readData("rt18_freply", ""); }
el("saveFutureReplyBtn").addEventListener("click", () => { writeData("rt18_freply", el("futureReplyIn").value.trim()); el("futureReplyIn").value = ""; drawFutureReply(); });

function drawVisions() {
  const box = el("visGrid"), arr = readData("rt18_vis", new Array()); box.innerHTML = "";
  arr.forEach((v, i) => {
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + v.t + ' <span class="pill">' + v.d + '</span></b><button type="button" class="del-x">✕</button></div>';
    d.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_vis", new Array()); a.splice(i, 1); writeData("rt18_vis", a); drawVisions(); });
    box.appendChild(d);
  });
}
el("addVisBtn").addEventListener("click", () => { const t = el("visTitleIn").value.trim(), d = el("visDateIn").value.trim() || "18+"; if (!t) return; const a = readData("rt18_vis", new Array()); a.unshift({ t, d }); writeData("rt18_vis", a); el("visTitleIn").value = ""; el("visDateIn").value = ""; drawVisions(); });

function drawMilestones() {
  const ul = el("msList"), arr = readData("rt18_ms", new Array()); ul.innerHTML = "";
  arr.forEach((m, i) => {
    const li = document.createElement("li"); li.innerHTML = '<span><span class="pill">' + m.p + '</span> ' + m.t + '</span><button type="button" class="del-x">✕</button>';
    li.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_ms", new Array()); a.splice(i, 1); writeData("rt18_ms", a); drawMilestones(); });
    ul.appendChild(li);
  });
}
el("addMsBtn").addEventListener("click", () => { const t = el("msTextIn").value.trim(), p = el("msPhaseSel").value; if (!t) return; const a = readData("rt18_ms", new Array()); a.unshift({ p, t }); writeData("rt18_ms", a); el("msTextIn").value = ""; drawMilestones(); });
const dCvs = el("distractCanvas"), dCtx = dCvs.getContext("2d");
let drawing = false, hue = 190;
function drawGlow(e) {
  if (!drawing) return; const r = dCvs.getBoundingClientRect();
  const cx = e.touches ? e.touches[0].clientX : e.clientX, cy = e.touches ? e.touches[0].clientY : e.clientY;
  const x = (cx - r.left) * (dCvs.width / r.width), y = (cy - r.top) * (dCvs.height / r.height);
  hue = (hue + 2) % 360; dCtx.fillStyle = "hsla(" + hue + ", 90%, 65%, 0.75)"; dCtx.beginPath(); dCtx.arc(x, y, 7, 0, Math.PI * 2); dCtx.fill();
}
dCvs.addEventListener("mousedown", (e) => { drawing = true; drawGlow(e); }); dCvs.addEventListener("mousemove", drawGlow); window.addEventListener("mouseup", () => { drawing = false; });
dCvs.addEventListener("touchstart", (e) => { drawing = true; drawGlow(e); }); dCvs.addEventListener("touchmove", drawGlow); window.addEventListener("touchend", () => { drawing = false; });
el("clearDistractBtn").addEventListener("click", () => dCtx.clearRect(0, 0, dCvs.width, dCvs.height));

function drawStars() {
  const cvs = el("starCanvas"), ctx = cvs.getContext("2d"), stars = readData("rt18_stars", new Array());
  ctx.clearRect(0, 0, cvs.width, cvs.height); ctx.strokeStyle = "rgba(125, 211, 252, 0.35)"; ctx.lineWidth = 1.5;
  stars.forEach((s, i) => { if (i > 0) { ctx.beginPath(); ctx.moveTo(stars[i - 1].x, stars[i - 1].y); ctx.lineTo(s.x, s.y); ctx.stroke(); } });
  stars.forEach((s) => { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#7dd3fc"; ctx.font = "12px Arial"; ctx.fillText(s.t, s.x + 8, s.y + 4); });
}
el("addStarBtn").addEventListener("click", () => { const t = el("starIn").value.trim(); if (!t) return; const s = readData("rt18_stars", new Array()); s.push({ t, x: 30 + Math.random() * 310, y: 25 + Math.random() * 170 }); writeData("rt18_stars", s); el("starIn").value = ""; drawStars(); });
el("clearStarBtn").addEventListener("click", () => { writeData("rt18_stars", new Array()); drawStars(); });

function buildBubbles() { const g = el("bubbleGrid"); g.innerHTML = ""; for (let i = 0; i < 18; i++) { const b = document.createElement("div"); b.className = "bubble"; b.addEventListener("click", () => b.classList.toggle("popped")); g.appendChild(b); } }
el("resetBubblesBtn").addEventListener("click", buildBubbles);

const affs = ["Your waiting season is temporary—your future is real.", "You don't need anyone's permission to become who you are.", "Every small step forward counts—even resting on low-battery days.", "You are building a life where you get to be completely free."];
let ai = 0;
el("nextAffBtn").addEventListener("click", () => { ai = (ai + 1) % affs.length; el("affQuote").textContent = '"' + affs[ai] + '"'; });
el("ctrlYesBtn").addEventListener("click", () => { el("ctrlOut").textContent = "Pick ONE tiny 2-minute action right now—and leave the rest for tomorrow."; });
el("ctrlNoBtn").addEventListener("click", () => { el("ctrlOut").textContent = "Since it's outside your control right now, exhale and let the Vent Shredder carry it."; });

function wireSimpleList(key, inId, btnId, ulId) {
  function draw() {
    const ul = el(ulId), arr = readData(key, new Array()); ul.innerHTML = "";
    arr.forEach((txt, i) => {
      const li = document.createElement("li"); li.innerHTML = "<span>" + txt + '</span><button type="button" class="del-x">✕</button>';
      li.querySelector(".del-x").addEventListener("click", () => { const a = readData(key, new Array()); a.splice(i, 1); writeData(key, a); draw(); });
      ul.appendChild(li);
    });
  }
  el(btnId).addEventListener("click", () => { const v = el(inId).value.trim(); if (!v) return; const a = readData(key, new Array()); a.unshift(v); writeData(key, a); el(inId).value = ""; draw(); });
  draw();
}

function drawHabits() {
  const box = el("habList"), arr = readData("rt18_habs", new Array()); box.innerHTML = "";
  arr.forEach((h, i) => {
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + h.t + ' — 🔥 ' + h.s + 'd ' + (h.f ? "(❄️ Frozen)" : "") + '</b><div class="inline-row"><button type="button" class="mini-btn blue-btn done-h">+1 Day</button><button type="button" class="mini-btn frz-h">Rest Day</button><button type="button" class="del-x">✕</button></div></div>';
    d.querySelector(".done-h").addEventListener("click", () => { const a = readData("rt18_habs", new Array()); a[i].s++; a[i].f = false; writeData("rt18_habs", a); drawHabits(); });
    d.querySelector(".frz-h").addEventListener("click", () => { const a = readData("rt18_habs", new Array()); a[i].f = true; writeData("rt18_habs", a); drawHabits(); });
    d.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_habs", new Array()); a.splice(i, 1); writeData("rt18_habs", a); drawHabits(); });
    box.appendChild(d);
  });
}
el("addHabBtn").addEventListener("click", () => { const t = el("habIn").value.trim(); if (!t) return; const a = readData("rt18_habs", new Array()); a.unshift({ t, s: 0, f: false }); writeData("rt18_habs", a); el("habIn").value = ""; drawHabits(); });
let pomoSec = 1500, pomoIv = null;
function paintPomo() { el("pomoClock").textContent = String(Math.floor(pomoSec / 60)).padStart(2, "0") + ":" + String(pomoSec % 60).padStart(2, "0"); }
function runPomo(mins) { clearInterval(pomoIv); pomoSec = mins * 60; paintPomo(); pomoIv = setInterval(() => { if (pomoSec > 0) { pomoSec--; paintPomo(); } else { clearInterval(pomoIv); el("pomoClock").textContent = "Done!"; } }, 1000); }
el("pomoStartBtn").addEventListener("click", () => runPomo(25));
el("pomoBreakBtn").addEventListener("click", () => runPomo(5));
el("pomoStopBtn").addEventListener("click", () => { clearInterval(pomoIv); pomoSec = 1500; paintPomo(); });
document.querySelectorAll(".cpy-sc").forEach((b) => b.addEventListener("click", () => { if (navigator.clipboard) navigator.clipboard.writeText(el(b.dataset.src).textContent); b.textContent = "Copied!"; setTimeout(() => { b.textContent = "Copy Script"; }, 1200); }));

let wheelOpts = readData("rt18_wheel", ["Drink Water", "Practice Bass", "Watch a Movie", "Take a Nap"]);
function drawWheel(rot = 0) {
  const c = el("wheelCanvas"), ctx = c.getContext("2d"), cx = 130, cy = 105, r = 90; ctx.clearRect(0, 0, c.width, c.height);
  const cols = ["#38bdf8", "#f472b6", "#c084fc", "#34d399", "#fbbf24", "#f87171"], step = (Math.PI * 2) / wheelOpts.length;
  wheelOpts.forEach((opt, i) => {
    const a = rot + i * step; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a + step); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + step / 2); ctx.fillStyle = "#050814"; ctx.font = "bold 11px Arial"; ctx.fillText(opt.slice(0, 12), 20, 4); ctx.restore();
  });
}
el("addWheelBtn").addEventListener("click", () => { const v = el("wheelOptIn").value.trim(); if (!v) return; wheelOpts.push(v); writeData("rt18_wheel", wheelOpts); el("wheelOptIn").value = ""; drawWheel(); });
el("spinWheelBtn").addEventListener("click", () => { drawWheel(Math.random() * Math.PI * 8 + 6); el("wheelResult").textContent = "Picked: " + wheelOpts[Math.floor(Math.random() * wheelOpts.length)] + "!"; });

el("calcPayBtn").addEventListener("click", () => { const w = parseFloat(el("wageIn").value), h = parseFloat(el("hoursIn").value); if (!w || !h) return; const mo = w * h * 4.33; el("payOut").innerHTML = "Est. Monthly: <b>$" + mo.toFixed(0) + "</b> (Needs: $" + (mo*0.5).toFixed(0) + " | Fun: $" + (mo*0.3).toFixed(0) + " | Savings: $" + (mo*0.2).toFixed(0) + ")"; });
el("calcImpBtn").addEventListener("click", () => { const n = el("impNameIn").value.trim() || "Item", p = parseFloat(el("impPriceIn").value), w = parseFloat(el("wageIn").value) || 15; if (!p) return; el("impOut").innerHTML = "<b>" + n + " ($" + p + ")</b> = <b>" + (p / w).toFixed(1) + " hrs</b> of work."; });

function drawJars() {
  const box = el("jarList"), jars = readData("rt18_jars", new Array()); box.innerHTML = "";
  jars.forEach((j, i) => {
    const pct = Math.min(100, Math.round((j.s / j.g) * 100)), d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + j.n + ' ($' + j.s + ' / $' + j.g + ' — ' + pct + '%)</b><div class="inline-row"><button type="button" class="mini-btn plus-btn">+$10</button><button type="button" class="del-x">✕</button></div></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>';
    d.querySelector(".plus-btn").addEventListener("click", () => { const a = readData("rt18_jars", new Array()); a[i].s += 10; writeData("rt18_jars", a); drawJars(); });
    d.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_jars", new Array()); a.splice(i, 1); writeData("rt18_jars", a); drawJars(); });
    box.appendChild(d);
  });
}
el("addJarBtn").addEventListener("click", () => { const n = el("jarNameIn").value.trim(), s = parseFloat(el("jarSavedIn").value) || 0, g = parseFloat(el("jarGoalIn").value); if (!n || !g) return; const a = readData("rt18_jars", new Array()); a.unshift({ n, s, g }); writeData("rt18_jars", a); el("jarNameIn").value = ""; el("jarSavedIn").value = ""; el("jarGoalIn").value = ""; drawJars(); });

function drawDorm() {
  const ul = el("dormUl"), arr = readData("rt18_dorm", new Array()); ul.innerHTML = ""; let tot = 0;
  arr.forEach((d, i) => { tot += d.c; const li = document.createElement("li"); li.innerHTML = "<span>" + d.t + " — <b>$" + d.c + '</b></span><button type="button" class="del-x">✕</button>'; li.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_dorm", new Array()); a.splice(i, 1); writeData("rt18_dorm", a); drawDorm(); }); ul.appendChild(li); });
  el("dormTotal").textContent = tot;
}
el("addDormBtn").addEventListener("click", () => { const t = el("dormItemIn").value.trim(), c = parseFloat(el("dormCostIn").value) || 0; if (!t) return; const a = readData("rt18_dorm", new Array()); a.unshift({ t, c }); writeData("rt18_dorm", a); el("dormItemIn").value = ""; el("dormCostIn").value = ""; drawDorm(); });

el("calcLivBtn").addEventListener("click", () => { const r = parseFloat(el("livRentIn").value) || 0, f = parseFloat(el("livFoodIn").value) || 0, b = parseFloat(el("livBillsIn").value) || 0; el("livOut").textContent = "Total Monthly Cost: $" + (r + f + b).toFixed(0) + " / mo"; });
el("calcGpaBtn").addEventListener("click", () => { const c = parseFloat(el("curGpaIn").value), cr = parseFloat(el("curCredIn").value), n = parseFloat(el("nextGradeIn").value); if (isNaN(c) || isNaN(cr) || isNaN(n)) return; el("gpaOut").textContent = (((c * cr) + n) / (cr + 1)).toFixed(2); });

function drawColleges() {
  const grid = el("colGrid"), cols = readData("rt18_cols", new Array()); grid.innerHTML = "";
  cols.forEach((c, i) => { const d = document.createElement("div"); d.className = "sub-card"; d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + c.n + ' (' + c.g + ')</b><button type="button" class="del-x">✕</button></div><p class="dim">' + c.note + '</p>'; d.querySelector(".del-x").addEventListener("click", () => { const a = readData("rt18_cols", new Array()); a.splice(i, 1); writeData("rt18_cols", a); drawColleges(); }); grid.appendChild(d); });
}
el("addColBtn").addEventListener("click", () => { const n = el("colNameIn").value.trim(), g = el("colGpaIn").value.trim(), note = el("colNoteIn").value.trim(); if (!n) return; const a = readData("rt18_cols", new Array()); a.unshift({ n, g, note }); writeData("rt18_cols", a); el("colNameIn").value = ""; el("colGpaIn").value = ""; el("colNoteIn").value = ""; drawColleges(); });

el("exportBtn").addEventListener("click", () => { refreshBackupCode(false); if (navigator.clipboard) navigator.clipboard.writeText(el("backupBox").value); el("exportBtn").textContent = "Copied!"; setTimeout(() => { el("exportBtn").textContent = "Copy Backup"; }, 1400); });
el("dlTxtBtn").addEventListener("click", () => { refreshBackupCode(false); const blob = new Blob([el("backupBox").value], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "road-to-18-backup.txt"; a.click(); });
el("importBtn").addEventListener("click", () => { try { const parsed = JSON.parse(decodeURIComponent(escape(atob(el("backupBox").value.trim())))); Object.keys(parsed).forEach((k) => { if (k.startsWith("rt18_")) localStorage.setItem(k, parsed[k]); }); window.location.reload(); } catch { el("backupBox").value = "Invalid code!"; } });
el("wipeBtn").addEventListener("click", () => { localStorage.clear(); window.location.reload(); });

function bootAll() {
  const tasks = [
    loadCustomDecoy, loadCustomProfile, tickCountdown, drawCapsules, drawFutureReply, drawVisions, drawMilestones,
    drawMoodLog, drawStars, buildBubbles, () => wireSimpleList("rt18_comf", "comfIn", "addComfBtn", "comfUl"),
    () => wireSimpleList("rt18_myaff", "myAffIn", "addMyAffBtn", "myAffUl"), drawHabits,
    () => wireSimpleList("rt18_wins", "winIn", "addWinBtn", "winUl"), () => wireSimpleList("rt18_trig", "trigIn", "addTrigBtn", "trigUl"),
    drawWheel, drawJars, drawDorm, drawColleges, () => wireSimpleList("rt18_skills", "resSkillIn", "addSkillBtn", "skillUl"),
    () => refreshBackupCode(false)
  ];
  tasks.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
}
bootAll();
