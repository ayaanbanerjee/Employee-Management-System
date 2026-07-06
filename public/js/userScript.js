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
    if (!reason) return alert("Reason is required.");
    const fileInput = $("#leaveAttachment");
    if (!fileInput || !fileInput.files[0]) return alert("Please attach a PDF or DOC document.");
    const file = fileInput.files[0];
    const attachmentName = file.name;
    const doc = await api.post("/api/user/leaves", {
      emp: ME.name, from, to, type, reason, attachment: attachmentName, status: "Pending", remark: ""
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
  if (!PAY.length) { tbody.innerHTML = `<tr><td colspan="6">No payslips yet.</td></tr>`; return; }
  tbody.innerHTML = PAY.map((p, i) => `
    <tr>
      <td>${escapeHtml(p.date)}</td>
      <td>₹${Number(p.base).toLocaleString()}</td>
      <td>₹${Number(p.allowance).toLocaleString()}</td>
      <td>₹${Number(p.deduction).toLocaleString()}</td>
      <td><strong>₹${Number(p.net).toLocaleString()}</strong></td>
      <td><button class="btn pdf" onclick="downloadPayslip(${i})">⬇ PDF</button></td>
    </tr>`).join("");
}

function downloadPayslip(idx) {
  const p = PAY[idx];
  if (!p) return;
  const html = buildPayslipHtml(p, ME);
  printHtml(html);
}
window.downloadPayslip = downloadPayslip;

function buildPayslipHtml(p, emp) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Payslip - ${p.emp} - ${p.date}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1a1a2e; margin: 0; padding: 32px; }
    .slip { max-width: 680px; margin: auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden; }
    .header { background: linear-gradient(135deg,#06b6d4,#7c3aed); color: #fff; padding: 24px 28px; }
    .header h2 { margin: 0 0 4px; font-size: 22px; }
    .header p  { margin: 0; font-size: 13px; opacity: .85; }
    .body { padding: 24px 28px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 20px; }
    .info-grid span { font-size: 13px; color: #555; }
    .info-grid strong { font-size: 14px; color: #1a1a2e; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th { background: #f4f6ff; text-align: left; padding: 9px 12px; font-size: 13px; border-bottom: 2px solid #e0e4f0; }
    td { padding: 9px 12px; font-size: 13px; border-bottom: 1px solid #f0f0f0; }
    .net-row td { font-weight: 700; font-size: 15px; background: #f4f6ff; }
    .footer { background: #f9faff; padding: 14px 28px; font-size: 12px; color: #888; text-align: center; border-top: 1px solid #eee; }
    @media print { body { padding: 0; } }
  </style></head><body>
  <div class="slip">
    <div class="header">
      <h2>EMS — Salary Slip</h2>
      <p>Pay Period: ${escapeHtml(p.date)}</p>
    </div>
    <div class="body">
      <div class="info-grid">
        <span>Employee Name</span><strong>${escapeHtml(p.emp)}</strong>
        <span>Designation</span><strong>${escapeHtml(emp.position || '—')}</strong>
        <span>Department</span><strong>${escapeHtml(emp.department || '—')}</strong>
        <span>Date of Joining</span><strong>${escapeHtml(emp.dateOfJoin ? String(emp.dateOfJoin).slice(0,10) : '—')}</strong>
      </div>
      <table>
        <thead><tr><th>Earnings</th><th>Amount (₹)</th><th>Deductions</th><th>Amount (₹)</th></tr></thead>
        <tbody>
          <tr><td>Basic Salary</td><td>₹${Number(p.base).toLocaleString()}</td><td>Deductions</td><td>₹${Number(p.deduction).toLocaleString()}</td></tr>
          <tr><td>Allowance</td><td>₹${Number(p.allowance).toLocaleString()}</td><td></td><td></td></tr>
        </tbody>
        <tfoot><tr class="net-row"><td colspan="3">Net Pay</td><td>₹${Number(p.net).toLocaleString()}</td></tr></tfoot>
      </table>
    </div>
    <div class="footer">This is a system-generated payslip. © ${new Date().getFullYear()} Employee Management System</div>
  </div>
</body></html>`;
}

function printHtml(html) {
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:800px;height:600px;border:0;";
  document.body.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
  iframe.onload = () => { iframe.contentWindow.focus(); iframe.contentWindow.print(); setTimeout(() => iframe.remove(), 2000); };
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
        ${t.progress >= 100
          ? `<span class="btn primary" style="cursor:default;">Completed</span>`
          : `<button class="btn primary" onclick="addProgress('${t._id}')">+10% Progress</button>`
        }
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
   NOTIFICATION BADGE
══════════════════════════════════════════ */
const MSG_SEEN_KEY = "ems_user_msg_seen";

function updateMsgBadge() {
  const badge = $("#msgBadge");
  if (!badge) return;
  const seen   = parseInt(localStorage.getItem(MSG_SEEN_KEY) || "0", 10);
  const unread = MSG.length - seen;
  if (unread > 0) {
    badge.textContent = unread > 99 ? "99+" : unread;
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }
}

document.querySelector('.tab-btn[data-tab="messages"]')?.addEventListener("click", () => {
  localStorage.setItem(MSG_SEEN_KEY, MSG.length);
  updateMsgBadge();
});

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
    updateMsgBadge();
  });
}

/* ══════════════════════════════════════════
   PROFILE
══════════════════════════════════════════ */
function loadProfile() {
  if (!ME) return;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || '—'; };
  set('p_employeeId',     ME.employeeId);
  set('p_name',          ME.name);
  set('p_email',         ME.email);
  set('p_gender',        ME.gender);
  set('p_phone',         ME.phone);
  set('p_dob',           ME.dob);
  set('p_bloodGroup',    ME.bloodGroup);
  set('p_maritalStatus', ME.maritalStatus);
  set('p_nationality',   ME.nationality);
  set('p_employeeCode',  ME.employeeCode);
  set('p_department',    ME.department);
  set('p_position',      ME.position);
  set('p_employmentType',ME.employmentType);
  set('p_workLocation',  ME.workLocation);
  set('p_reportingManager', ME.reportingManager);
  set('p_dateOfJoin',    ME.dateOfJoin ? String(ME.dateOfJoin).slice(0,10) : '');
  set('p_confirmationDate', ME.confirmationDate);
  set('p_employeeStatus',ME.employeeStatus);
  set('p_salary',        ME.salary ? '₹' + Number(ME.salary).toLocaleString() : '');
  set('p_qualification', ME.qualification);
  set('p_university',    ME.university);
  set('p_passingYear',   ME.passingYear);
  set('p_skills',        ME.skills);
  set('p_certifications',ME.certifications);
  set('p_prevCompany',   ME.prevCompany);
  set('p_prevDesignation',ME.prevDesignation);
  set('p_experience',    ME.experience);
  set('p_resumeLink',    ME.resumeLink);
  set('p_accountHolder', ME.accountHolder);
  set('p_bankName',      ME.bankName);
  set('p_branch',        ME.branch);
  set('p_ifsc',          ME.ifsc);
  set('p_accountNumber', ME.accountNumber);
  set('p_upiId',         ME.upiId);

  // profile section tab switching
  document.querySelectorAll('.emp-tab[data-psec]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.emp-tab[data-psec]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('#profile .emp-section').forEach(s => s.classList.remove('active'));
      const sec = document.getElementById(tab.dataset.psec);
      if (sec) sec.classList.add('active');
    });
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
    updateMsgBadge();

    const roleBadge = $("#roleBadge");
    if (roleBadge) roleBadge.textContent = "Employee";

  } catch (err) {
    console.error("Failed to load user data:", err);
  }
}

init();