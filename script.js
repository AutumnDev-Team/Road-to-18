const el = (id) => document.getElementById(id);
let panicMode = false;
const readData = (k, def) => {
  if (panicMode) return def;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; }
};
const writeData = (k, v) => { if (!panicMode) localStorage.setItem(k, JSON.stringify(v)); };

// --- 1. 3-MODE DECOY SHIELD & CALCULATOR ---
const decoy = el("decoyOverlay");
const openDecoy = () => decoy.classList.remove("hidden");
const closeDecoy = () => decoy.classList.add("hidden");

document.addEventListener("dblclick", (e) => {
  if (!decoy.classList.contains("hidden")) return;
  if (!e.target.closest("button, input, select, textarea, a")) openDecoy();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openDecoy(); });
el("btnDecoy").onclick = openDecoy;
el("unlockDecoyBtn").onclick = (e) => { e.stopPropagation(); closeDecoy(); };
el("pinDecoyBtn").onclick = openDecoy;

document.querySelectorAll(".mode-btn").forEach((b) => {
  b.onclick = () => {
    const m = b.dataset.mode;
    decoy.className = `decoy decoy-${m}`;
    el("decoyHistoryView").classList.toggle("hidden", m !== "history");
    el("decoyCalcView").classList.toggle("hidden", m !== "calc");
    el("decoyUpdateView").classList.toggle("hidden", m !== "update");
  };
});

let calcExpr = "";
["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"].forEach((k) => {
  const btn = document.createElement("button");
  btn.textContent = k;
  if ("/*-+=".includes(k)) btn.className = "op";
  btn.onclick = () => {
    if (k === "C") { calcExpr = ""; el("calcDisp").value = "0"; }
    else if (k === "=") {
      try { calcExpr = String(Function(`return (${calcExpr || 0})`)()); el("calcDisp").value = calcExpr; }
      catch { el("calcDisp").value = "Error"; calcExpr = ""; }
    } else { calcExpr += k; el("calcDisp").value = calcExpr; }
  };
  el("calcKeys").appendChild(btn);
});

// --- 2. THEME CUSTOMIZER, TAB CLOAK, QUICK EXIT & BUG TRACKER ---
function applyTheme(t) {
  document.body.className = t;
  el("selTheme").value = t;
  localStorage.setItem("rt18_theme", t);
}
el("selTheme").onchange = (e) => applyTheme(e.target.value);
applyTheme(localStorage.getItem("rt18_theme") || "");

let cloaked = false;
el("btnCloak").onclick = () => {
  cloaked = !cloaked;
  document.title = cloaked ? "US History — Chapter 7 Study Guide" : "Road to 18";
  el("btnCloak").textContent = cloaked ? "Tab Cloak: ON" : "Tab Cloak: OFF";
};
el("btnQuickExit").onclick = () => window.location.replace("https://google.com");

const openBug = () => el("bugModal").classList.remove("hidden");
const closeBug = () => el("bugModal").classList.add("hidden");
el("btnOpenBugTop").onclick = openBug;
el("btnOpenBugBottom").onclick = openBug;
el("bugCloseBtn").onclick = closeBug;
el("bugSubmitGhBtn").onclick = () => {
  const area = el("bugArea").value;
  const desc = el("bugText").value.trim() || "Describe bug...";
  const title = encodeURIComponent(`[Bug] ${area}`);
  const body = encodeURIComponent(`**Area:** ${area}\n**Details:**\n${desc}`);
  window.open(`https://github.com{title}&body=${body}`, "_blank");
  closeBug();
};

// --- 3. REAL PIN + PANIC PIN + IDLE LOCK ---
function refreshPinUI() {
  const rp = localStorage.getItem("rt18_rpin");
  const pp = localStorage.getItem("rt18_ppin");
  el("pinStatus").textContent = rp ? `PIN Status: ON ${pp ? "(+ Panic PIN Active)" : ""}` : "PIN Status: Off";
}
function lockScreen() {
  if (localStorage.getItem("rt18_rpin")) {
    el("pinUnlockIn").value = "";
    el("pinErr").textContent = "";
    el("pinOverlay").classList.remove("hidden");
  }
}
el("savePinsBtn").onclick = () => {
  const r = el("realPinIn").value.trim();
  const p = el("panicPinIn").value.trim();
  if (!/^\d{4}$/.test(r)) { el("pinStatus").textContent = "Real PIN must be 4 digits!"; return; }
  if (p && !/^\d{4}$/.test(p)) { el("pinStatus").textContent = "Panic PIN must be 4 digits!"; return; }
  localStorage.setItem("rt18_rpin", r);
  if (p) localStorage.setItem("rt18_ppin", p); else localStorage.removeItem("rt18_ppin");
  el("realPinIn").value = ""; el("panicPinIn").value = "";
  refreshPinUI();
};
el("clearPinsBtn").onclick = () => { localStorage.removeItem("rt18_rpin"); localStorage.removeItem("rt18_ppin"); refreshPinUI(); };
el("btnLockNow").onclick = () => { if (!localStorage.getItem("rt18_rpin")) openDecoy(); else lockScreen(); };
el("pinUnlockBtn").onclick = () => {
  const guess = el("pinUnlockIn").value;
  if (guess === localStorage.getItem("rt18_rpin")) {
    panicMode = false; el("pinOverlay").classList.add("hidden"); bootAll();
  } else if (localStorage.getItem("rt18_ppin") && guess === localStorage.getItem("rt18_ppin")) {
    panicMode = true; el("pinOverlay").classList.add("hidden"); bootAll();
  } else { el("pinErr").textContent = "Incorrect PIN."; }
};

let idleT = null;
function resetIdle() { clearTimeout(idleT); idleT = setTimeout(lockScreen, 120000); }
["click", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, resetIdle));
resetIdle();
refreshPinUI();
if (localStorage.getItem("rt18_rpin")) lockScreen();

// --- 4. CUSTOM PROFILE & LIVE COUNTDOWN TO 18 ---
function loadCustomProfile() {
  const p = readData("rt18_prof", { name: "", pron: "", motto: "", bday: "" });
  el("userNameIn").value = p.name;
  el("userPronIn").value = p.pron;
  el("userMottoIn").value = p.motto;
  el("bdayIn").value = p.bday;

  const who = p.name ? `${p.name}${p.pron ? ` (${p.pron})` : ""}'s` : "Your";
  el("heroGreeting").textContent = `${who} Road to 18 & Independence`;
  el("heroMotto").textContent = p.motto || "Customize your name, pronouns, motto, and 18th birthday below. Double-click any blank space or press Escape for instant Decoy Shield.";
}

el("saveProfBtn").onclick = () => {
  writeData("rt18_prof", {
    name: el("userNameIn").value.trim(),
    pron: el("userPronIn").value.trim(),
    motto: el("userMottoIn").value.trim(),
    bday: el("bdayIn").value
  });
  loadCustomProfile();
  tickCountdown();
};

function tickCountdown() {
  const val = readData("rt18_prof", {}).bday;
  if (!val) { ["cdDays","cdHours","cdMins","cdSecs"].forEach((id) => el(id).textContent = "--"); return; }
  const diff = new Date(val + "T00:00:00") - new Date();
  if (diff <= 0) { ["cdDays","cdHours","cdMins","cdSecs"].forEach((id) => el(id).textContent = "0"); return; }
  el("cdDays").textContent = Math.floor(diff / 86400000);
  el("cdHours").textContent = Math.floor((diff / 3600000) % 24);
  el("cdMins").textContent = Math.floor((diff / 60000) % 60);
  el("cdSecs").textContent = Math.floor((diff / 1000) % 60);
}
setInterval(tickCountdown, 1000);

// --- 5. NO-TRACE VENT SHREDDER ---
el("burnBtn").onclick = () => {
  const box = el("ventBox");
  if (!box.value.trim()) return;
  box.classList.add("burning");
  el("burnMsg").textContent = "Burning to ash...";
  setTimeout(() => {
    box.value = "";
    box.classList.remove("burning");
    el("burnMsg").textContent = "Gone. Zero trace saved.";
    setTimeout(() => el("burnMsg").textContent = "", 2500);
  }, 850);
};

// --- 6. BREATHING & WEB-AUDIO BROWN NOISE ---
let breathBusy = false;
el("breathBtn").onclick = () => {
  if (breathBusy) return;
  breathBusy = true;
  el("breathLbl").textContent = "Inhale slowly (4s)...";
  setTimeout(() => el("breathLbl").textContent = "Hold gently (4s)...", 4000);
  setTimeout(() => el("breathLbl").textContent = "Exhale slowly (6s)...", 8000);
  setTimeout(() => { el("breathLbl").textContent = "Cycle Complete"; breathBusy = false; }, 14000);
};

let noiseCtx = null, noiseNode = null, noisePlaying = false;
el("noiseBtn").onclick = () => {
  if (noisePlaying) {
    noiseNode.disconnect(); noisePlaying = false; el("noiseBtn").textContent = "Play Brown Noise"; return;
  }
  if (!noiseCtx) noiseCtx = new (window.AudioContext || window.webkitAudioContext)();
  const bufSize = 2 * noiseCtx.sampleRate;
  const buf = noiseCtx.createBuffer(1, bufSize, noiseCtx.sampleRate);
  const out = buf.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < bufSize; i++) {
    const white = Math.random() * 2 - 1;
    out[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = out[i];
    out[i] *= 2.5;
  }
  noiseNode = noiseCtx.createBufferSource();
  noiseNode.buffer = buf; noiseNode.loop = true;
  noiseNode.connect(noiseCtx.destination); noiseNode.start();
  noisePlaying = true; el("noiseBtn").textContent = "Stop Brown Noise";
};

// --- 7. CONSTELLATION BRAIN DUMP ---
function drawStars() {
  const cvs = el("starCanvas"), ctx = cvs.getContext("2d");
  const stars = readData("rt18_stars", []);
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
  ctx.lineWidth = 1.5;
  stars.forEach((s, i) => {
    if (i > 0) { ctx.beginPath(); ctx.moveTo(stars[i - 1].x, stars[i - 1].y); ctx.lineTo(s.x, s.y); ctx.stroke(); }
  });
  stars.forEach((s) => {
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7dd3fc"; ctx.font = "12px Arial"; ctx.fillText(s.t, s.x + 8, s.y + 4);
  });
}
el("addStarBtn").onclick = () => {
  const t = el("starIn").value.trim(); if (!t) return;
  const stars = readData("rt18_stars", []);
  stars.push({ t, x: 40 + Math.random() * 640, y: 25 + Math.random() * 170 });
  writeData("rt18_stars", stars); el("starIn").value = ""; drawStars();
};
el("clearStarBtn").onclick = () => { writeData("rt18_stars", []); drawStars(); };

// --- 8. GPA SIMULATOR, SAVINGS JARS, ROADMAP & BACKUP ---
el("calcGpaBtn").onclick = () => {
  const cur = parseFloat(el("curGpaIn").value), cred = parseFloat(el("curCredIn").value), nxt = parseFloat(el("nextGradeIn").value);
  if (isNaN(cur) || isNaN(cred) || isNaN(nxt)) { el("gpaOut").textContent = "Fill all 3"; return; }
  const res = ((cur * cred) + nxt) / (cred + 1);
  el("gpaOut").textContent = res.toFixed(2);
  el("gpaTip").textContent = res >= 3.0 ? "You're at or above a 3.0! Keep stacking wins." : "Every strong class pulls your cumulative average higher.";
};

function drawJars() {
  const box = el("jarList"), jars = readData("rt18_jars", []); box.innerHTML = "";
  jars.forEach((j, i) => {
    const pct = Math.min(100, Math.round((j.s / j.g) * 100));
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = `<div class="inline-row" style="justify-content:space-between"><b>${j.n} ($${j.s} / $${j.g} — ${pct}%)</b><div class="inline-row"><button type="button" class="mini-btn plus-btn">+$10</button><button type="button" class="del-x">✕</button></div></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
    d.querySelector(".plus-btn").onclick = () => { const a = readData("rt18_jars", []); a[i].s += 10; writeData("rt18_jars", a); drawJars(); };
    d.querySelector(".del-x").onclick = () => { const a = readData("rt18_jars", []); a.splice(i, 1); writeData("rt18_jars", a); drawJars(); };
    box.appendChild(d);
  });
}
el("addJarBtn").onclick = () => {
  const n = el("jarNameIn").value.trim(), s = parseFloat(el("jarSavedIn").value) || 0, g = parseFloat(el("jarGoalIn").value);
  if (!n || !g || g <= 0) return;
  const a = readData("rt18_jars", []); a.unshift({ n, s, g }); writeData("rt18_jars", a);
  el("jarNameIn").value = ""; el("jarSavedIn").value = ""; el("jarGoalIn").value = ""; drawJars();
};

function drawSteps() {
  const ul = el("stepUl"), arr = readData("rt18_steps", []); ul.innerHTML = "";
  arr.forEach((txt, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${txt}</span><button type="button" class="del-x">✕</button>`;
    li.querySelector(".del-x").onclick = () => { const a = readData("rt18_steps", []); a.splice(i, 1); writeData("rt18_steps", a); drawSteps(); };
    ul.appendChild(li);
  });
}
el("addStepBtn").onclick = () => {
  const t = el("stepIn").value.trim(); if (!t) return;
  const a = readData("rt18_steps", []); a.unshift(t); writeData("rt18_steps", a); el("stepIn").value = ""; drawSteps();
};

el("exportBtn").onclick = () => {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("rt18_")) dump[k] = localStorage.getItem(k);
  }
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(dump))));
  el("backupBox").value = code;
  if (navigator.clipboard) navigator.clipboard.writeText(code);
  el("exportBtn").textContent = "Copied!"; setTimeout(() => el("exportBtn").textContent = "Copy Backup", 1400);
};
el("importBtn").onclick = () => {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(el("backupBox").value.trim()))));
    Object.keys(parsed).forEach((k) => { if (k.startsWith("rt18_")) localStorage.setItem(k, parsed[k]); });
    window.location.reload();
  } catch { el("backupBox").value = "Invalid code!"; }
};
el("wipeBtn").onclick = () => { localStorage.clear(); window.location.reload(); };

function bootAll() {
  loadCustomProfile(); tickCountdown(); drawStars(); drawJars(); drawSteps();
}
bootAll();

