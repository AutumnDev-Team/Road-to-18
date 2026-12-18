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
  const btn = document.createElement("button");
  btn.textContent = k;
  if ("/*-+=".includes(k)) btn.className = "op";
  btn.addEventListener("click", () => {
    if (k === "C") { calcExpr = ""; el("calcDisp").value = "0"; }
    else if (k === "=") {
      try { calcExpr = String(Function("return (" + (calcExpr || 0) + ")")()); el("calcDisp").value = calcExpr; }
      catch { el("calcDisp").value = "Error"; calcExpr = ""; }
    } else { calcExpr += k; el("calcDisp").value = calcExpr; }
  });
  el("calcKeys").appendChild(btn);
});

function applyTheme(t) { document.body.className = t; el("selTheme").value = t; localStorage.setItem("rt18_theme", t); }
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
  const title = encodeURIComponent("[Bug V4.0.1] " + area);
  const body = encodeURIComponent("**Area:** " + area + "\n**Details:**\n" + desc);
  window.open("https://github.com" + title + "&body=" + body, "_blank");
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

function drawMoodLog() { const log = readData("rt18_moods", new Array()); el("moodHistoryLog").textContent = log.length ? "Recent Battery Logs: " + log.slice(0, 5).join(" • ") : ""; }
document.querySelectorAll(".mood-btn").forEach((b) => {
  b.addEventListener("click", () => {
    el("moodTipOut").textContent = b.dataset.tip;
    const log = readData("rt18_moods", new Array());
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    log.unshift(b.dataset.pct + "% (" + now + ")"); writeData("rt18_moods", log); drawMoodLog();
  });
});

let panicBusy = false;
el("panicGuideBtn").addEventListener("click", () => {
  if (panicBusy) return; panicBusy = true;
  const steps = ["Step 1 (0–15s): Drop your shoulders and unclench your jaw.", "Step 2 (15–30s): Feel your feet on the floor or blankets—you are safe.", "Step 3 (30–45s): Inhale slowly for 4s... exhale gently for 6s.", "Step 4 (45–60s): Name 3 things you see right now. You made it."];
  let idx = 0; el("panicStepLbl").textContent = steps[0];
  const iv = setInterval(() => { idx++; if (idx < steps.length) el("panicStepLbl").textContent = steps[idx]; else { clearInterval(iv); panicBusy = false; el("panicStepLbl").textContent = "60s Reset Complete."; } }, 15000);
});
el("burnBtn").addEventListener("click", () => {
  const box = el("ventBox"); if (!box.value.trim()) return;
  box.classList.add("burning"); el("burnMsg").textContent = "Burning to ash...";
  setTimeout(() => { box.value = ""; box.classList.remove("burning"); el("burnMsg").textContent = "Gone. Zero trace saved."; setTimeout(() => { el("burnMsg").textContent = ""; }, 2500); }, 850);
});

let breathBusy = false;
el("breathBtn").addEventListener("click", () => {
  if (breathBusy) return; breathBusy = true; el("breathLbl").textContent = "Inhale slowly (4s)...";
  setTimeout(() => { el("breathLbl").textContent = "Hold gently (4s)..."; }, 4000);
  setTimeout(() => { el("breathLbl").textContent = "Exhale slowly (6s)..."; }, 8000);
  setTimeout(() => { el("breathLbl").textContent = "Cycle Complete"; breathBusy = false; }, 14000);
});

let mixCtx = null, gains = {};
function initMixer() {
  if (mixCtx) return; mixCtx = new (window.AudioContext || window.webkitAudioContext)();
  const sr = mixCtx.sampleRate, len = sr * 3;
  ["brown", "rain", "fire"].forEach((type) => {
    const buf = mixCtx.createBuffer(1, len, sr), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 2.5; }
      else if (type === "rain") { d[i] = w * 0.25; }
      else { d[i] = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 0.9 : w * 0.03; }
    }
    const src = mixCtx.createBufferSource(); src.buffer = buf; src.loop = true;
    const g = mixCtx.createGain(); g.gain.value = 0; src.connect(g); g.connect(mixCtx.destination); src.start(); gains[type] = g;
  });
}
[["volBrown","brown"],["volRain","rain"],["volFire","fire"]].forEach(([id, key]) => {
  el(id).addEventListener("input", (e) => { initMixer(); if (mixCtx.state === "suspended") mixCtx.resume(); gains[key].gain.setValueAtTime((e.target.value / 100) * 0.4, mixCtx.currentTime); });
});
el("stopAudioBtn").addEventListener("click", () => { ["volBrown","volRain","volFire"].forEach((id) => { el(id).value = 0; }); if (mixCtx) Object.values(gains).forEach((g) => g.gain.setValueAtTime(0, mixCtx.currentTime)); });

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
  cols.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = "sub-card";
    d.innerHTML = '<div class="inline-row" style="justify-content:space-between"><b>' + c.n + ' (' + c.g + ')</b><button type="button" class="del-x">✕</button></div><p class="dim">' + c.note + '</p>';
    d.querySelector(".del-x").addEventListener("click", () => {
      const a = readData("rt18_cols", new Array());
      a.splice(i, 1);
      writeData("rt18_cols", a);
      drawColleges();
    });
    grid.appendChild(d);
  });
}

el("addColBtn").addEventListener("click", () => {
  const n = el("colNameIn").value.trim(), g = el("colGpaIn").value.trim(), note = el("colNoteIn").value.trim();
  if (!n) return;
  const a = readData("rt18_cols", new Array());
  a.unshift({ n, g, note });
  writeData("rt18_cols", a);
  el("colNameIn").value = ""; el("colGpaIn").value = ""; el("colNoteIn").value = "";
  drawColleges();
});

el("exportBtn").addEventListener("click", () => {
  refreshBackupCode(false);
  if (navigator.clipboard) navigator.clipboard.writeText(el("backupBox").value);
  el("exportBtn").textContent = "Copied!";
  setTimeout(() => { el("exportBtn").textContent = "Copy Backup"; }, 1400);
});

el("dlTxtBtn").addEventListener("click", () => {
  refreshBackupCode(false);
  const blob = new Blob([el("backupBox").value], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "road-to-18-backup.txt";
  a.click();
});

el("importBtn").addEventListener("click", () => {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(el("backupBox").value.trim()))));
    Object.keys(parsed).forEach((k) => { if (k.startsWith("rt18_")) localStorage.setItem(k, parsed[k]); });
    window.location.reload();
  } catch { el("backupBox").value = "Invalid code!"; }
});

el("wipeBtn").addEventListener("click", () => { localStorage.clear(); window.location.reload(); });

function bootAll() {
  loadCustomDecoy(); loadCustomProfile(); tickCountdown(); drawCapsules(); drawFutureReply(); drawVisions(); drawMilestones();
  drawMoodLog(); drawStars(); buildBubbles(); wireSimpleList("rt18_comf", "comfIn", "addComfBtn", "comfUl"); wireSimpleList("rt18_myaff", "myAffIn", "addMyAffBtn", "myAffUl");
  drawHabits(); wireSimpleList("rt18_wins", "winIn", "addWinBtn", "winUl"); wireSimpleList("rt18_trig", "trigIn", "addTrigBtn", "trigUl");
  drawWheel(); drawJars(); drawDorm(); drawColleges(); wireSimpleList("rt18_skills", "resSkillIn", "addSkillBtn", "skillUl");
  refreshBackupCode(false);
}
bootAll();
