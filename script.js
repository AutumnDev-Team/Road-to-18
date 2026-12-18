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
  if (!panicMode) {
    localStorage.setItem(k, JSON.stringify(v));
    refreshBackupCode(true);
  }
};

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    btn.classList.add("active");
    el(btn.dataset.tab).classList.remove("hidden");
  };
});

const decoy = el("decoyOverlay");
const openDecoy = () => decoy.classList.remove("hidden");
const closeDecoy = () => decoy.classList.add("hidden");

document.addEventListener("dblclick", (e) => {
  if (!decoy.classList.contains("hidden")) return;
  if (!e.target.closest("button, input, select, textarea, a, canvas, .bubble")) openDecoy();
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

function loadCustomDecoy() {
  const d = readData("rt18_decoy", null);
  if (d && d.title) el("customDecoyTitle").textContent = d.title;
  if (d && d.body) el("customDecoyBody").textContent = d.body;
}
el("saveDecoyBtn").onclick = () => {
  writeData("rt18_decoy", { title: el("decoyEditTitle").value.trim(), body: el("decoyEditBody").value.trim() });
  loadCustomDecoy();
  el("saveDecoyBtn").textContent = "Saved!";
  setTimeout(() => el("saveDecoyBtn").textContent = "Save Custom Decoy Notes", 1200);
};

let calcExpr = "";
["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"].forEach((k) => {
  const btn = document.createElement("button"); btn.textContent = k;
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

function applyTheme(t) {
  document.body.className = t;
  el("selTheme").value = t;
  localStorage.setItem("rt18_theme", t);
}
el("selTheme").onchange = (e) => {
  document.documentElement.style.removeProperty("--accent");
  localStorage.removeItem("rt18_accent");
  applyTheme(e.target.value);
};
applyTheme(localStorage.getItem("rt18_theme") || "");

const savedAccent = localStorage.getItem("rt18_accent");
if (savedAccent) { document.documentElement.style.setProperty("--accent", savedAccent); el("customAccentIn").value = savedAccent; }
el("customAccentIn").oninput = (e) => {
  document.documentElement.style.setProperty("--accent", e.target.value);
  localStorage.setItem("rt18_accent", e.target.value);
};

let cloaked = false;
el("btnCloak").onclick = () => {
  cloaked = !cloaked;
  document.title = cloaked ? "Study Notes — Chapter 7" : "Road to 18";
  el("btnCloak").textContent = cloaked ? "Tab Cloak: ON" : "Tab Cloak: OFF";
};
el("btnQuickExit").onclick = () => window.location.replace("https://google.com");

const openBug = () => el("bugModal").classList.remove("hidden");
const closeBug = () => el("bugModal").classList.add("hidden");
el("btnOpenBugTop").onclick = openBug;
el("btnOpenBugBottom").onclick = openBug;
el("bugCloseBtn").onclick = closeBug;
el("bugSubmitGhBtn").onclick = () => {
  const area = el("bugArea").value, desc = el("bugText").value.trim() || "Describe bug...";
  const title = encodeURIComponent(`[Bug V3.0.1] ${area}`);
  const body = encodeURIComponent(`**Area:** ${area}\n**Details:**\n${desc}`);
  window.open(`https://github.com{title}&body=${body}`, "_blank");
  closeBug();
};

function refreshPinUI() {
  const rp = localStorage.getItem("rt18_rpin"), pp = localStorage.getItem("rt18_ppin");
  el("pinStatus").textContent = rp ? `PIN Status: ON ${pp ? "(+ Panic PIN Active)" : ""}` : "PIN Status: Off";
}
function lockScreen() {
  if (localStorage.getItem("rt18_rpin")) {
    el("pinUnlockIn").value = ""; el("pinErr").textContent = "";
    el("pinOverlay").classList.remove("hidden");
  }
}
el("savePinsBtn").onclick = () => {
  const r = el("realPinIn").value.trim(), p = el("panicPinIn").value.trim();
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
  if (guess === localStorage.getItem("rt18_rpin")) { panicMode = false; el("pinOverlay").classList.add("hidden"); bootAll(); }
  else if (localStorage.getItem("rt18_ppin") && guess === localStorage.getItem("rt18_ppin")) { panicMode = true; el("pinOverlay").classList.add("hidden"); bootAll(); }
  else { el("pinErr").textContent = "Incorrect PIN."; }
};
let idleT = null;
function resetIdle() { clearTimeout(idleT); idleT = setTimeout(lockScreen, 120000); }
["click", "touchstart", "keydown"].forEach((ev) => document.addEventListener(ev, resetIdle));
resetIdle(); refreshPinUI();
if (localStorage.getItem("rt18_rpin")) lockScreen();
function loadCustomProfile() {
  const p = readData("rt18_prof", { name: "", pron: "", motto: "", bday: "" });
  el("userNameIn").value = p.name; el("userPronIn").value = p.pron;
  el("userMottoIn").value = p.motto; el("bdayIn").value = p.bday;
  const who = p.name ? `${p.name}${p.pron ? ` (${p.pron})` : ""}'s` : "Your";
  el("heroGreeting").textContent = `${who} Road to 18 & Independence`;
  el("heroMotto").textContent = p.motto || "Customize your name, pronouns, motto, and 18th birthday below. Double-click any blank space or press Escape for Decoy Shield.";
}
el("saveProfBtn").onclick = () => {
  writeData("rt18_prof", { name: el("userNameIn").value.trim(), pron: el("userPronIn").value.trim(), motto: el("userMottoIn").value.trim(), bday: el("bdayIn").value });
  loadCustomProfile(); tickCountdown(); drawCapsules();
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

function drawCapsules() {
  const box = el("capList"), caps = readData("rt18_caps", Array()), bday = readData("rt18_prof", {}).bday;
  const is18 = bday && (new Date() >= new Date(bday + "T00:00:00"));
  box.innerHTML = "";
  caps.forEach((c, i) => {
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = `<div class="inline-row" style="justify-content:space-between"><b>${c.t} (${c.date})</b><div class="inline-row"><button type="button" class="mini-btn open-cap">${is18 ? "Read Letter" : "Unlock Early"}</button><button type="button" class="del-x">✕</button></div></div><p class="dim cap-body hidden" style="margin-top:8px; color:var(--text); white-space:pre-wrap;"></p>`;
    d.querySelector(".open-cap").onclick = () => {
      const rp = localStorage.getItem("rt18_rpin");
      if (!is18 && rp) {
        const g = prompt("Locked until your 18th birthday! Enter your 4-digit Real PIN to open early:");
        if (g !== rp) { alert("Incorrect PIN."); return; }
      }
      const p = d.querySelector(".cap-body"); p.textContent = c.b; p.classList.remove("hidden");
    };
    d.querySelector(".del-x").onclick = () => { const a = readData("rt18_caps", Array()); a.splice(i, 1); writeData("rt18_caps", a); drawCapsules(); };
    box.appendChild(d);
  });
}
el("saveCapBtn").onclick = () => {
  const t = el("capTitleIn").value.trim() || "Letter to 18-Year-Old Me", b = el("capBodyIn").value.trim(); if (!b) return;
  const a = readData("rt18_caps", Array()); a.unshift({ t, b, date: new Date().toLocaleDateString() });
  writeData("rt18_caps", a); el("capTitleIn").value = ""; el("capBodyIn").value = ""; drawCapsules();
};

function drawVisions() {
  const box = el("visGrid"), arr = readData("rt18_vis", Array()); box.innerHTML = "";
  arr.forEach((v, i) => {
    const d = document.createElement("div"); d.className = "sub-card";
    d.innerHTML = `<div class="inline-row" style="justify-content:space-between"><b>${v.t} <span class="pill">${v.d}</span></b><button type="button" class="del-x">✕</button></div>`;
    d.querySelector(".del-x").onclick = () => { const a = readData("rt18_vis", Array()); a.splice(i, 1); writeData("rt18_vis", a); drawVisions(); };
    box.appendChild(d);
  });
}
el("addVisBtn").onclick = () => {
  const t = el("visTitleIn").value.trim(), d = el("visDateIn").value.trim() || "18+"; if (!t) return;
  const a = readData("rt18_vis", Array()); a.unshift({ t, d }); writeData("rt18_vis", a);
  el("visTitleIn").value = ""; el("visDateIn").value = ""; drawVisions();
};

function drawMilestones() {
  const ul = el("msList"), arr = readData("rt18_ms", Array()); ul.innerHTML = "";
  arr.forEach((m, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span><span class="pill">${m.p}</span> ${m.t}</span><button type="button" class="del-x">✕</button>`;
    li.querySelector(".del-x").onclick = () => { const a = readData("rt18_ms", Array()); a.splice(i, 1); writeData("rt18_ms", a); drawMilestones(); };
    ul.appendChild(li);
  });
}
el("addMsBtn").onclick = () => {
  const t = el("msTextIn").value.trim(), p = el("msPhaseSel").value; if (!t) return;
  const a = readData("rt18_ms", Array()); a.unshift({ p, t }); writeData("rt18_ms", a); el("msTextIn").value = ""; drawMilestones();
};

document.querySelectorAll(".mood-btn").forEach((b) => { b.onclick = () => el("moodTipOut").textContent = b.dataset.tip; });
el("burnBtn").onclick = () => {
  const box = el("ventBox"); if (!box.value.trim()) return;
  box.classList.add("burning"); el("burnMsg").textContent = "Burning to ash...";
  setTimeout(() => { box.value = ""; box.classList.remove("burning"); el("burnMsg").textContent = "Gone. Zero trace saved."; setTimeout(() => el("burnMsg").textContent = "", 2500); }, 850);
};

let breathBusy = false;
el("breathBtn").onclick = () => {
  if (breathBusy) return; breathBusy = true;
  el("breathLbl").textContent = "Inhale slowly (4s)...";
  setTimeout(() => el("breathLbl").textContent = "Hold gently (4s)...", 4000);
  setTimeout(() => el("breathLbl").textContent = "Exhale slowly (6s)...", 8000);
  setTimeout(() => { el("breathLbl").textContent = "Cycle Complete"; breathBusy = false; }, 14000);
};

let mixCtx = null, gains = {};
function initMixer() {
  if (mixCtx) return;
  mixCtx = new (window.AudioContext || window.webkitAudioContext)();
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
  el(id).oninput = (e) => {
    initMixer(); if (mixCtx.state === "suspended") mixCtx.resume();
    gains[key].gain.setValueAtTime((e.target.value / 100) * 0.4, mixCtx.currentTime);
  };
});
el("stopAudioBtn").onclick = () => {
  ["volBrown","volRain","volFire"].forEach((id) => el(id).value = 0);
  if (mixCtx) Object.values(gains).forEach((g) => g.gain.setValueAtTime(0, mixCtx.currentTime));
};
function drawColleges() {
  const grid = el("colGrid");
  const cols = readData("rt18_cols", Array());
  grid.innerHTML = "";
  cols.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = "sub-card";
    d.innerHTML = `<div class="inline-row" style="justify-content:space-between"><b>${c.n} (${c.g})</b><button type="button" class="del-x">✕</button></div><p class="dim">${c.note}</p>`;
    d.querySelector(".del-x").onclick = () => {
      const a = readData("rt18_cols", Array());
      a.splice(i, 1);
      writeData("rt18_cols", a);
      drawColleges();
    };
    grid.appendChild(d);
  });
}

el("addColBtn").onclick = () => {
  const n = el("colNameIn").value.trim();
  const g = el("colGpaIn").value.trim();
  const note = el("colNoteIn").value.trim();
  if (!n) return;
  const a = readData("rt18_cols", Array());
  a.unshift({ n, g, note });
  writeData("rt18_cols", a);
  el("colNameIn").value = "";
  el("colGpaIn").value = "";
  el("colNoteIn").value = "";
  drawColleges();
};

el("exportBtn").onclick = () => {
  refreshBackupCode(false);
  if (navigator.clipboard) navigator.clipboard.writeText(el("backupBox").value);
  el("exportBtn").textContent = "Copied!";
  setTimeout(() => { el("exportBtn").textContent = "Copy Fresh Backup"; }, 1400);
};

el("importBtn").onclick = () => {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(el("backupBox").value.trim()))));
    Object.keys(parsed).forEach((k) => {
      if (k.startsWith("rt18_")) localStorage.setItem(k, parsed[k]);
    });
    window.location.reload();
  } catch {
    el("backupBox").value = "Invalid code!";
  }
};

el("wipeBtn").onclick = () => {
  localStorage.clear();
  window.location.reload();
};

function bootAll() {
  loadCustomDecoy();
  loadCustomProfile();
  tickCountdown();
  drawCapsules();
  drawVisions();
  drawMilestones();
  drawStars();
  buildBubbles();
  wireSimpleList("rt18_comf", "comfIn", "addComfBtn", "comfUl");
  drawHabits();
  wireSimpleList("rt18_wins", "winIn", "addWinBtn", "winUl");
  wireSimpleList("rt18_trig", "trigIn", "addTrigBtn", "trigUl");
  drawWheel();
  drawJars();
  drawDorm();
  drawColleges();
  wireSimpleList("rt18_skills", "resSkillIn", "addSkillBtn", "skillUl");
  refreshBackupCode(false);
}

bootAll();
