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
  const list = [...LEAVE].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
  tbody.innerHTML = list.map(l => `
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
    const from   = $("#leaveFrom").value;
    const to     = $("#leaveTo").value;
    const type   = $("#leaveType").value;
    const reason = $("#leaveReason").value.trim();
    const fileInput = $("#leaveAttachment");
    if (!from)   return alert("Select leave start date");
    if (!to)     return alert("Select leave end date");
    if (!type)   return alert("Select leave type");
    if (!reason) return alert("Reason is required.");
    if (!fileInput || !fileInput.files[0]) return alert("Please attach a PDF or DOC document.");

    const fd = new FormData();
    fd.append("emp",    ME.name);
    fd.append("from",   from);
    fd.append("to",     to);
    fd.append("type",   type);
    fd.append("reason", reason);
    fd.append("status", "Pending");
    fd.append("remark", "");
    fd.append("attachment", fileInput.files[0]);

    const res = await fetch("/api/user/leaves", {
      method: "POST",
      credentials: "include",
      body: fd   // no Content-Type header — browser sets multipart boundary automatically
    });
    const doc = await res.json();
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
  const list = [...PAY].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
  tbody.innerHTML = list.map((p, i) => `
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

/* helpers shared with buildPayslipHtml */
function numberToWordsIndian(num) {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Zero";
  const ones = ["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten",
    "Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const tens = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  function twoDigits(n) { return n < 20 ? ones[n] : tens[Math.floor(n/10)] + (n%10 ? " "+ones[n%10] : ""); }
  function threeDigits(n) { return n < 100 ? twoDigits(n) : ones[Math.floor(n/100)]+" Hundred"+(n%100 ? " "+twoDigits(n%100) : ""); }
  const crore=Math.floor(num/10000000); num%=10000000;
  const lakh=Math.floor(num/100000);    num%=100000;
  const thousand=Math.floor(num/1000);  num%=1000;
  const parts=[];
  if(crore)    parts.push(threeDigits(crore)+" Crore");
  if(lakh)     parts.push(threeDigits(lakh)+" Lakh");
  if(thousand) parts.push(threeDigits(thousand)+" Thousand");
  if(num)      parts.push(threeDigits(num));
  return parts.join(" ");
}
function formatMonthYear(d) {
  if (!d) return ""; const dt = new Date(d);
  return isNaN(dt) ? d : dt.toLocaleDateString("en-US",{month:"long",year:"numeric"});
}
function formatDDMMYYYY(d) {
  if (!d) return "—"; const dt = new Date(d);
  if (isNaN(dt)) return d;
  return String(dt.getDate()).padStart(2,"0")+"/"+String(dt.getMonth()+1).padStart(2,"0")+"/"+dt.getFullYear();
}

function buildPayslipHtml(p, emp) {
  const gross      = Number(p.base||0) + Number(p.allowance||0);
  const totalDed   = Number(p.deduction||0);
  const net        = Number(p.net||(gross-totalDed));
  const monthYear  = formatMonthYear(p.date);
  const payDate    = formatDDMMYYYY(p.date);
  const joinDate   = formatDDMMYYYY(emp.dateOfJoin);
  const amtWords   = `Indian Rupee ${numberToWordsIndian(net)} Only`;
  const companyName = emp.companyName || "EMS";
  const companyLoc  = emp.companyLocation || "";
  const empId       = emp.employeeCode || emp.employeeId || "—";
  const pfNum       = emp.pfNumber || "—";
  const uan         = emp.uan || "—";
  const paidDays    = p.paidDays != null ? p.paidDays : 30;
  const lopDays     = p.lopDays  != null ? p.lopDays  : 0;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Payslip - ${escapeHtml(p.emp)} - ${escapeHtml(monthYear)}</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:Arial,Helvetica,sans-serif;color:#1f2430;margin:0;padding:32px;background:#fff}
    .slip{max-width:780px;margin:0 auto}
    .slip-header{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:20px;border-bottom:1px solid #e5e7eb}
    .brand{display:flex;align-items:center;gap:12px}
    .brand-mark{width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#06b6d4,#7c3aed);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:18px}
    .brand-text h1{margin:0;font-size:20px;font-weight:800;color:#111827}
    .brand-text p{margin:2px 0 0;font-size:13px;color:#6b7280}
    .payslip-title{text-align:right}
    .payslip-title span{display:block;font-size:12px;color:#6b7280}
    .payslip-title strong{font-size:16px;color:#111827}
    .summary-row{display:flex;gap:24px;padding:24px 0}
    .summary-left{flex:1.3}
    .summary-left h3{margin:0 0 14px;font-size:11px;letter-spacing:.06em;color:#6b7280;text-transform:uppercase;font-weight:700}
    .summary-grid{display:grid;grid-template-columns:130px 1fr;row-gap:10px;font-size:14px}
    .summary-grid .lbl{color:#6b7280}
    .summary-grid .val{color:#111827;font-weight:600}
    .net-box{flex:1;background:#f0fdf4;border:1px solid #dcfce7;border-radius:10px;padding:18px 20px;align-self:flex-start}
    .net-box .net-amount{font-size:26px;font-weight:800;color:#111827;border-left:3px solid #22c55e;padding-left:12px}
    .net-box .net-label{font-size:12px;color:#6b7280;padding-left:15px;margin-top:2px}
    .net-box .net-meta{display:flex;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px dashed #d1fae5;font-size:13px}
    .net-box .net-meta span:first-child{color:#6b7280}
    .net-box .net-meta strong{color:#111827}
    .pf-row{display:flex;gap:40px;font-size:13px;padding:14px 0;border-top:1px dashed #e5e7eb;border-bottom:1px dashed #e5e7eb;color:#374151}
    .pf-row strong{color:#111827;margin-left:6px}
    .pay-table-wrap{border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-top:24px}
    table.pay-table{width:100%;border-collapse:collapse}
    table.pay-table th{background:#f5f6fb;text-align:left;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#6b7280;padding:12px 16px;font-weight:700}
    table.pay-table th.amt,table.pay-table td.amt{text-align:right}
    table.pay-table td{padding:11px 16px;font-size:14px;border-top:1px solid #f1f2f6;color:#1f2430}
    table.pay-table tr.totals td{font-weight:800;background:#f5f6fb;border-top:1px solid #e5e7eb}
    .net-payable{display:flex;justify-content:space-between;align-items:center;border:1px solid #e5e7eb;border-radius:10px;padding:18px 20px;margin-top:20px}
    .net-payable .np-label{font-weight:800;font-size:15px;color:#111827}
    .net-payable .np-sub{font-size:12px;color:#6b7280;margin-top:2px}
    .net-payable .np-amount{background:#f0fdf4;color:#111827;font-weight:800;font-size:18px;padding:10px 18px;border-radius:8px}
    .amount-words{text-align:right;font-size:13px;color:#374151;margin-top:16px}
    .slip-footer{text-align:center;font-size:12px;color:#9ca3af;margin-top:28px;padding-top:16px;border-top:1px solid #e5e7eb}
    @media print{body{padding:0}}
  </style></head><body>
  <div class="slip">
    <div class="slip-header">
      <div class="brand">
        <div class="brand-mark">${escapeHtml(companyName.slice(0,2).toUpperCase())}</div>
        <div class="brand-text"><h1>${escapeHtml(companyName)}</h1>${companyLoc?`<p>${escapeHtml(companyLoc)}</p>`:""}</div>
      </div>
      <div class="payslip-title"><span>Payslip For the Month</span><strong>${escapeHtml(monthYear)}</strong></div>
    </div>
    <div class="summary-row">
      <div class="summary-left">
        <h3>Employee Summary</h3>
        <div class="summary-grid">
          <span class="lbl">Employee Name</span><span class="val">${escapeHtml(p.emp)}</span>
          <span class="lbl">Designation</span><span class="val">${escapeHtml(emp.position||"—")}</span>
          <span class="lbl">Employee ID</span><span class="val">${escapeHtml(String(empId))}</span>
          <span class="lbl">Date of Joining</span><span class="val">${escapeHtml(joinDate)}</span>
          <span class="lbl">Pay Period</span><span class="val">${escapeHtml(monthYear)}</span>
          <span class="lbl">Pay Date</span><span class="val">${escapeHtml(payDate)}</span>
        </div>
      </div>
      <div class="net-box">
        <div class="net-amount">₹${net.toLocaleString("en-IN",{minimumFractionDigits:2})}</div>
        <div class="net-label">Employee Net Pay</div>
        <div class="net-meta">
          <span>Paid Days<br><strong style="font-size:14px">${paidDays}</strong></span>
          <span>LOP Days<br><strong style="font-size:14px">${lopDays}</strong></span>
        </div>
      </div>
    </div>
    <div class="pf-row">
      <div>PF A/C Number<strong>${escapeHtml(pfNum)}</strong></div>
      <div>UAN<strong>${escapeHtml(uan)}</strong></div>
    </div>
    <div class="pay-table-wrap">
      <table class="pay-table">
        <thead><tr><th>Earnings</th><th class="amt">Amount</th><th>Deductions</th><th class="amt">Amount</th></tr></thead>
        <tbody>
          <tr><td>Basic</td><td class="amt">₹${Number(p.base||0).toLocaleString("en-IN")}</td><td>Deductions</td><td class="amt">₹${totalDed.toLocaleString("en-IN")}</td></tr>
          <tr><td>Allowance</td><td class="amt">₹${Number(p.allowance||0).toLocaleString("en-IN")}</td><td></td><td></td></tr>
          <tr class="totals"><td>Gross Earnings</td><td class="amt">₹${gross.toLocaleString("en-IN")}</td><td>Total Deductions</td><td class="amt">₹${totalDed.toLocaleString("en-IN")}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="net-payable">
      <div><div class="np-label">Total Net Payable</div><div class="np-sub">Gross Earnings − Total Deductions</div></div>
      <div class="np-amount">₹${net.toLocaleString("en-IN",{minimumFractionDigits:2})}</div>
    </div>
    <div class="amount-words">Amount In Words : ${escapeHtml(amtWords)}</div>
    <div class="slip-footer">-- This document has been automatically generated by ${escapeHtml(companyName)}; therefore, a signature is not required. --</div>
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
  const list = [...TASK].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
  tbody.innerHTML = list.map(t => `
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
const MSG_SEEN_KEY  = "ems_user_msg_seen";
const TASK_SEEN_KEY = "ems_user_task_seen";

function getVisibleMessages() {
  return MSG.filter(m => (m.fromEmail || "").toLowerCase() !== ME.email?.toLowerCase());
}

function updateMsgBadge() {
  const badge = $("#msgBadge");
  if (!badge) return;
  const seen   = parseInt(localStorage.getItem(MSG_SEEN_KEY) || "0", 10);
  const unread = Math.max(0, getVisibleMessages().length - seen);
  if (unread > 0) {
    badge.textContent = unread > 99 ? "99+" : unread;
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }
}

document.querySelector('.tab-btn[data-tab="messages"]')?.addEventListener("click", () => {
  localStorage.setItem(MSG_SEEN_KEY, getVisibleMessages().length);
  updateMsgBadge();
});

function updateTaskBadge() {
  const badge = $("#taskBadge");
  if (!badge) return;
  const seen   = parseInt(localStorage.getItem(TASK_SEEN_KEY) || "0", 10);
  const unread = Math.max(0, TASK.length - seen);
  if (unread > 0) {
    badge.textContent = unread > 99 ? "99+" : unread;
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }
}

document.querySelector('.tab-btn[data-tab="tasks"]')?.addEventListener("click", () => {
  localStorage.setItem(TASK_SEEN_KEY, TASK.length);
  updateTaskBadge();
});

function notifyNewTasks() {
  const prev = localStorage.getItem(TASK_SEEN_KEY);
  if (prev === null) {
    localStorage.setItem(TASK_SEEN_KEY, TASK.length);
    return;
  }
  const seen = parseInt(prev, 10) || 0;
  if (TASK.length > seen) {
    const count = TASK.length - seen;
    alert(`You have ${count} new task${count === 1 ? "" : "s"} assigned.`);
  }
}

function notifyNewMessages() {
  const prev = localStorage.getItem(MSG_SEEN_KEY);
  const visible = getVisibleMessages();
  if (prev === null) {
    localStorage.setItem(MSG_SEEN_KEY, visible.length);
    return;
  }
  const seen = parseInt(prev, 10) || 0;
  if (visible.length > seen) {
    const count = visible.length - seen;
    alert(`You have ${count} new message${count === 1 ? "" : "s"}.`);
  }
}

/* ══════════════════════════════════════════
   MESSAGES
══════════════════════════════════════════ */
function renderMessages() {
  const listEl = $("#msgList");
  if (!listEl) return;
  if (!MSG.length) { listEl.innerHTML = `<li>No messages yet.</li>`; return; }
  listEl.innerHTML = [...MSG]
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    })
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
    updateTaskBadge();
    notifyNewTasks();
    notifyNewMessages();

    const roleBadge = $("#roleBadge");
    if (roleBadge) roleBadge.textContent = "Employee";

  } catch (err) {
    console.error("Failed to load user data:", err);
  }
}

init();