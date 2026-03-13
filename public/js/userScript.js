/* ═══════════════════════════════════════════
   EMS User Dashboard Script
   All data fetched from /api/user/* routes
═══════════════════════════════════════════ */

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ── API helpers ── */
const api = {
  get:    (url)       => fetch(url, { credentials: "include" }).then(r => r.json()),
  post:   (url, data) => fetch(url, { method: "POST",  credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  put:    (url, data) => fetch(url, { method: "PUT",   credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
};

/* ── State ── */
let ME      = {};   // logged-in employee record
let ATT     = [];
let LEAVE   = [];
let TASK    = [];
let PAY     = [];
let MSG     = [];

/* ══════════════════════════════════════════
   THEME
══════════════════════════════════════════ */
const THEME_KEY = "ems_theme";
const themeToggleBtn = $("#themeToggle");

function applyTheme() {
  const t = localStorage.getItem(THEME_KEY) || "dark";
  document.body.classList.toggle("light", t === "light");
  if (themeToggleBtn) themeToggleBtn.textContent = t === "light" ? "🌞" : "🌓";
}
if (themeToggleBtn) {
  themeToggleBtn.onclick = () => {
    document.body.classList.toggle("light");
    const light = document.body.classList.contains("light");
    localStorage.setItem(THEME_KEY, light ? "light" : "dark");
    themeToggleBtn.textContent = light ? "🌞" : "🌓";
  };
}
applyTheme();

/* ══════════════════════════════════════════
   TAB SWITCHING
══════════════════════════════════════════ */
$$(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    $$(".tab").forEach(t => t.classList.remove("active"));
    $("#" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "analytics") drawCharts();
  });
});

/* ══════════════════════════════════════════
   HELPERS
══════════════════════════════════════════ */
function escapeHtml(s) {
  if (!s) return "";
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function calcHours(inTime, outTime) {
  if (!inTime || !outTime) return "";
  const [hIn, mIn]   = inTime.split(":").map(Number);
  const [hOut, mOut] = outTime.split(":").map(Number);
  const diff = (hOut * 60 + mOut) - (hIn * 60 + mIn);
  if (diff <= 0) return "";
  return Math.floor(diff / 60) + "h " + (diff % 60) + "m";
}

/* ══════════════════════════════════════════
   ATTENDANCE
══════════════════════════════════════════ */
function renderMyTimeLog() {
  const listEl = $("#myTimeLog");
  if (!listEl) return;

  const monthVal  = $("#attMonthFilter")?.value  || "";
  const statusVal = $("#attStatusFilter")?.value || "";

  let rows = [...ATT];
  if (monthVal)  rows = rows.filter(a => (a.date || "").startsWith(monthVal));
  if (statusVal) rows = rows.filter(a => a.status === statusVal);

  if (!rows.length) { listEl.innerHTML = `<li>No attendance records found.</li>`; return; }

  listEl.innerHTML = rows
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .map(a => {
      const total = calcHours(a.in, a.out);
      return `<li>
        <strong>${escapeHtml(a.date)}</strong> — ${escapeHtml(a.status || "")}<br>
        In: ${escapeHtml(a.in || "-")} | Out: ${escapeHtml(a.out || "-")}
        ${total ? ` | Total: ${total}` : ""}
      </li>`;
    }).join("");
}

/* Punch In */
$("#userPunchInBtn")?.addEventListener("click", async () => {
  const today = new Date().toISOString().split("T")[0];
  const already = ATT.find(a => a.date === today && a.in && !a.out);
  if (already) return alert("You already punched in today.");
  const doc = await api.post("/api/user/attendance", {
    date: today, emp: ME.name, status: "Present", in: nowTime(), out: ""
  });
  ATT.push(doc);
  renderMyTimeLog();
  alert("Punched in successfully!");
});

/* Punch Out */
$("#userPunchOutBtn")?.addEventListener("click", async () => {
  const today = new Date().toISOString().split("T")[0];
  const rec = [...ATT].reverse().find(a => a.date === today && a.in && !a.out);
  if (!rec) return alert("No open punch-in found for today.");
  const updated = await api.put(`/api/user/attendance/${rec._id}`, { out: nowTime() });
  Object.assign(rec, updated);
  renderMyTimeLog();
  alert("Punched out successfully!");
});

/* Attendance filters */
$("#attMonthFilter")?.addEventListener("change", renderMyTimeLog);
$("#attStatusFilter")?.addEventListener("change", renderMyTimeLog);

/* Regularization request */
const regForm = $("#regForm");
if (regForm) {
  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const date   = $("#regDate").value;
    const remark = $("#regRemark").value.trim();
    if (!date)   return alert("Select a date");
    if (!remark) return alert("Add a remark");
    await api.post("/api/user/leaves", {
      emp: ME.name, from: date, to: date,
      type: "REG", reason: remark, status: "Pending", remark: ""
    });
    alert("Regularization request sent to admin.");
    regForm.reset();
  });
}

/* ══════════════════════════════════════════
   LEAVES
══════════════════════════════════════════ */
function renderLeaves() {
  const tbody = $("#leaveTable");
  if (!tbody) return;
  if (!LEAVE.length) { tbody.innerHTML = `<tr><td colspan="5">No leave records.</td></tr>`; return; }
  tbody.innerHTML = LEAVE.map(l => `
    <tr>
      <td>${escapeHtml(l.from)}</td>
      <td>${escapeHtml(l.to)}</td>
      <td>${escapeHtml(l.type)}</td>
      <td>${escapeHtml(l.status)}</td>
      <td>${escapeHtml(l.remark || "")}</td>
    </tr>`).join("");
}

const LEAVE_BASE = { CL: 12, SL: 8, EL: 10, PL: 0 };

function renderLeaveBalance() {
  const box = $("#leaveBalance");
  if (!box) return;
  const used = { CL: 0, SL: 0, EL: 0, PL: 0 };
  LEAVE.forEach(l => {
    if (l.status === "Approved" && used[l.type] !== undefined) used[l.type]++;
  });
  box.innerHTML = Object.keys(LEAVE_BASE).map(t => {
    const left = Math.max(0, LEAVE_BASE[t] - (used[t] || 0));
    return `<span class="pill">${t}: ${left}/${LEAVE_BASE[t]}</span>`;
  }).join("");
}

const leaveForm = $("#leaveForm");
if (leaveForm) {
  leaveForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const from = $("#leaveFrom").value;
    const to   = $("#leaveTo").value;
    const type = $("#leaveType").value;
    const reason     = $("#leaveReason").value.trim();
    const attachment = $("#leaveAttachment")?.value.trim() || "";
    if (!from) return alert("Select leave start date");
    if (!to)   return alert("Select leave end date");
    if (!type) return alert("Select leave type");
    const doc = await api.post("/api/user/leaves", {
      emp: ME.name, from, to, type, reason, attachment, status: "Pending", remark: ""
    });
    LEAVE.push(doc);
    renderLeaves();
    renderLeaveBalance();
    leaveForm.reset();
    alert("Leave request submitted.");
  });
}

/* ══════════════════════════════════════════
   PAYROLL
══════════════════════════════════════════ */
function renderPayslips() {
  const tbody = $("#payslipTable");
  if (!tbody) return;
  if (!PAY.length) { tbody.innerHTML = `<tr><td colspan="5">No payslips yet.</td></tr>`; return; }
  tbody.innerHTML = PAY.map(p => `
    <tr>
      <td>${escapeHtml(p.date)}</td>
      <td>₹${Number(p.base).toLocaleString()}</td>
      <td>₹${Number(p.allowance).toLocaleString()}</td>
      <td>₹${Number(p.deduction).toLocaleString()}</td>
      <td><strong>₹${Number(p.net).toLocaleString()}</strong></td>
    </tr>`).join("");
}

/* ══════════════════════════════════════════
   TASKS
══════════════════════════════════════════ */
function renderTasks() {
  const tbody = $("#taskTable");
  if (!tbody) return;
  if (!TASK.length) { tbody.innerHTML = `<tr><td colspan="5">No tasks assigned.</td></tr>`; return; }
  tbody.innerHTML = TASK.map(t => `
    <tr>
      <td>${escapeHtml(t.title)}</td>
      <td>${escapeHtml(t.deadline || "")}</td>
      <td>${escapeHtml(String(t.progress || 0))}%</td>
      <td>${escapeHtml(t.status || "Not Started")}</td>
      <td>
        <button class="btn primary" onclick="addProgress('${t._id}')">+10%</button>
      </td>
    </tr>`).join("");
}

async function addProgress(tid) {
  const t = TASK.find(x => x._id === tid);
  if (!t) return;
  t.progress = Math.min(100, (t.progress || 0) + 10);
  t.status   = t.progress >= 100 ? "Completed" : (t.progress > 0 ? "In Progress" : "Not Started");
  const updated = await api.put(`/api/user/tasks/${tid}`, { progress: t.progress, status: t.status });
  Object.assign(t, updated);
  renderTasks();
}
window.addProgress = addProgress;

/* ══════════════════════════════════════════
   MESSAGES
══════════════════════════════════════════ */
function renderMessages() {
  const listEl = $("#msgList");
  if (!listEl) return;
  if (!MSG.length) { listEl.innerHTML = `<li>No messages yet.</li>`; return; }
  listEl.innerHTML = [...MSG]
    .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""))
    .map(m => {
      const when = m.createdAt ? new Date(m.createdAt).toLocaleString() : "";
      const isMe = (m.fromEmail || "").toLowerCase() === ME.email?.toLowerCase();
      return `<li style="text-align:${isMe ? "right" : "left"}">
        <div class="message-meta">
          <strong>${escapeHtml(m.fromName || "")}</strong>
          ${when ? `• ${escapeHtml(when)}` : ""}
        </div>
        <div>${escapeHtml(m.text || "")}</div>
      </li>`;
    }).join("");
}

const msgForm = $("#msgForm");
if (msgForm) {
  msgForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const txtEl = $("#msgText");
    const text  = (txtEl?.value || "").trim();
    if (!text) return alert("Write a message first.");
    const doc = await api.post("/api/user/messages", {
      fromRole: "user",
      fromName: ME.name || "User",
      fromEmail: ME.email || "",
      to: "ADMIN",
      text,
      createdAt: new Date().toISOString()
    });
    MSG.push(doc);
    if (txtEl) txtEl.value = "";
    renderMessages();
  });
}

/* ══════════════════════════════════════════
   PROFILE
══════════════════════════════════════════ */
function loadProfile() {
  if (!ME) return;
  $("#profilePreview").src    = ME.image    || "";
  $("#profileName").value     = ME.name     || "";
  $("#profileEmail").value    = ME.email    || "";
  $("#profilePosition").value = ME.position || "";
  $("#profileDept").value     = ME.department || "";
  $("#profilePhone").value    = ME.phone    || "";
  $("#profileAddress").value  = ME.address  || "";
}

const profileForm = $("#profileForm");
if (profileForm) {
  profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const updated = await api.put("/api/user/me", {
      name:       $("#profileName").value.trim(),
      email:      $("#profileEmail").value.trim(),
      position:   $("#profilePosition").value.trim(),
      department: $("#profileDept").value.trim(),
      phone:      $("#profilePhone").value.trim(),
      address:    $("#profileAddress").value.trim(),
    });
    Object.assign(ME, updated);
    alert("Profile updated.");
  });

  $("#profilePhoto")?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      $("#profilePreview").src = reader.result;
      const updated = await api.put("/api/user/me", { image: reader.result });
      Object.assign(ME, updated);
    };
    reader.readAsDataURL(file);
  });
}

$("#viewCvBtn")?.addEventListener("click", () => {
  if (!ME.resumeLink) return alert("No CV link saved in your profile.");
  window.open(ME.resumeLink, "_blank");
});

/* ══════════════════════════════════════════
   ANALYTICS
══════════════════════════════════════════ */
let a1, a2, a3;

function drawCharts() {
  const c1 = $("#chartAttendance"), c2 = $("#chartDept"), c3 = $("#chartSalary");
  if (!c1 || !c2 || !c3 || typeof Chart === "undefined") return;
  if (a1) a1.destroy(); if (a2) a2.destroy(); if (a3) a3.destroy();

  // Attendance chart
  const sorted = [...ATT].sort((a,b) => (a.date||"").localeCompare(b.date||""));
  a1 = new Chart(c1, {
    type: "line",
    data: {
      labels: sorted.map(a => a.date),
      datasets: [{ label: "Present", data: sorted.map(a => a.status === "Present" ? 1 : 0), tension: 0.3 }]
    }
  });

  // Leaves by type
  const types  = ["CL", "SL", "EL", "PL", "REG"];
  a2 = new Chart(c2, {
    type: "bar",
    data: {
      labels: types,
      datasets: [{
        label: "Approved Leaves",
        data: types.map(t => LEAVE.filter(l => l.type === t && l.status === "Approved").length)
      }]
    }
  });

  // Tasks by status
  const statuses = ["Not Started", "In Progress", "Completed"];
  a3 = new Chart(c3, {
    type: "doughnut",
    data: {
      labels: statuses,
      datasets: [{
        data: statuses.map(s => TASK.filter(t => (t.status || "Not Started") === s).length)
      }]
    }
  });
}

/* ══════════════════════════════════════════
   INIT — load all data then render
══════════════════════════════════════════ */
async function init() {
  try {
    [ME, ATT, LEAVE, TASK, PAY, MSG] = await Promise.all([
      api.get("/api/user/me"),
      api.get("/api/user/attendance"),
      api.get("/api/user/leaves"),
      api.get("/api/user/tasks"),
      api.get("/api/user/payslips"),
      api.get("/api/user/messages"),
    ]);

    loadProfile();
    renderMyTimeLog();
    renderLeaves();
    renderLeaveBalance();
    renderPayslips();
    renderTasks();
    renderMessages();

    const roleBadge = $("#roleBadge");
    if (roleBadge) roleBadge.textContent = "Employee";

  } catch (err) {
    console.error("Failed to load user data:", err);
  }
}

init();