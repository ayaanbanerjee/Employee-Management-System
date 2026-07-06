// /* UTILITIES */
// const $ = s => document.querySelector(s);
// const $$ = s => document.querySelectorAll(s);

// /* LOGOUT */
// const logoutBtn = $("#logoutBtn");
// if (logoutBtn) {
//   logoutBtn.onclick = () => {
//     localStorage.clear();
//     location.href = "/logout";
//   };
// }

// /* THEME */
// const THEME_KEY = "ems_theme";
// const themeToggleBtn = $("#themeToggle");

// function applyThemeFromStorage() {
//   const t = localStorage.getItem(THEME_KEY) || "dark";
//   if (t === "light") {
//     document.body.classList.add("light");
//     themeToggleBtn.textContent = "🌞";
//   } else {
//     document.body.classList.remove("light");
//     themeToggleBtn.textContent = "🌓";
//   }
// }
// themeToggleBtn.onclick = () => {
//   document.body.classList.toggle("light");
//   const light = document.body.classList.contains("light");
//   localStorage.setItem(THEME_KEY, light ? "light" : "dark");
//   themeToggleBtn.textContent = light ? "🌞" : "🌓";
// };
// applyThemeFromStorage();

// /* ========== TAB SWITCHING ========== */
// const tabButtons = $$(".tab-btn");
// const tabs = $$(".tab");

// tabButtons.forEach(btn => {
//   btn.addEventListener("click", () => {
//     tabButtons.forEach(b => b.classList.remove("active"));
//     btn.classList.add("active");

//     tabs.forEach(t => t.classList.remove("active"));
//     $("#" + btn.dataset.tab).classList.add("active");

//     if (btn.dataset.tab === "analytics") drawCharts();
//   });
// });

// /* STORAGE KEYS */
// const KEY = {
//   EMP: "employees",
//   DEPT: "departments",
//   ROLES: "roles",
//   ATT: "attendance",
//   LEAVE: "leaves",
//   TASK: "tasks",
//   PAY: "payslips",
//   MSG: "messages"
// };

// /* LOAD DATA */
// let EMP  = JSON.parse(localStorage.getItem(KEY.EMP)  || "[]");
// let DEPT = JSON.parse(localStorage.getItem(KEY.DEPT) || `["HR","IT","Finance"]`);
// let ROLES = JSON.parse(localStorage.getItem(KEY.ROLES) || "{}");
// let ATT  = JSON.parse(localStorage.getItem(KEY.ATT)  || "[]");
// let LEAVE = JSON.parse(localStorage.getItem(KEY.LEAVE) || "[]");
// let TASK  = JSON.parse(localStorage.getItem(KEY.TASK)  || "[]");
// let PAY   = JSON.parse(localStorage.getItem(KEY.PAY)   || "[]");
// let MSG   = JSON.parse(localStorage.getItem(KEY.MSG)   || "[]");

// const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
// const id = () => Math.random().toString(36).slice(2);

// /* CURRENT ROLE / USER */
// const CURRENT_ROLE = localStorage.getItem("ems_role") || "user";
// const CURRENT_EMAIL = (localStorage.getItem("ems_user_email") || "").toLowerCase();
// const CURRENT_NAME_OVERRIDE = localStorage.getItem("ems_user_name") || "";

// function getCurrentUser() {
//   if (!CURRENT_EMAIL) return null;
//   return EMP.find(e => (e.email || "").toLowerCase() === CURRENT_EMAIL) || null;
// }

// function getCurrentUserName() {
//   const u = getCurrentUser();
//   return u ? u.name : CURRENT_NAME_OVERRIDE; // ← falls back to session name
// }



// /* ---------------- EMPLOYEES ---------------- */
// function renderEmployees(filter = "") {
//   const tbody = $("#employeeTableBody");
//   if (!tbody) return;
//   tbody.innerHTML = "";

//   const list = EMP.filter(e => {
//     if (!filter) return true;
//     const q = filter.toLowerCase();
//     return (
//       (e.name && e.name.toLowerCase().includes(q)) ||
//       (e.email && e.email.toLowerCase().includes(q)) ||
//       (e.position && e.position.toLowerCase().includes(q)) ||
//       (e.department && e.department.toLowerCase().includes(q))
//     );
//   });

//   list.forEach((e, i) => {
//     tbody.innerHTML += `
//       <tr>
//         <td>${i + 1}</td>
//         <td>${e.photo ? `<img src="${e.photo}" width="40" style="border-radius:6px;">` : ""}</td>
//         <td>${escapeHtml(e.name)}</td>
//         <td>${escapeHtml(e.position)}</td>
//         <td>${escapeHtml(e.department)}</td>
//         <td>${escapeHtml(e.joined)}</td>
//         <td>${escapeHtml(e.email)}</td>
//         <td>${e.salary ? "₹" + Number(e.salary).toLocaleString() : ""}</td>
//         <td>
//           <button class="btn ghost admin-only" onclick="editEmployee('${e.id}')">Edit</button>
//           <button class="btn danger admin-only" onclick="deleteEmployee('${e.id}')">Delete</button>
//         </td>
//       </tr>`;
//   });
// }

// function deleteEmployee(eid) {
//   if (CURRENT_ROLE !== "admin") return;
//   if (!confirm("Delete employee?")) return;
//   EMP = EMP.filter(e => e.id !== eid);
//   save(KEY.EMP, EMP);
//   renderEmployees();
//   renderDepartments();
// }
// window.deleteEmployee = deleteEmployee;

// function editEmployee(eid) {
//   if (CURRENT_ROLE !== "admin") return;
//   const emp = EMP.find(x => x.id === eid);
//   if (!emp) return alert("Employee not found");

//   openEmpModal();
//   $("#modalTitle").textContent = "Edit Employee";
//   $("#empId").value = emp.id;
//   $("#empPreview").src = emp.photo || "";
//   $("#name").value = emp.name || "";
//   $("#email").value = emp.email || "";
//   $("#position").value = emp.position || "";
//   $("#department").value = emp.department || "";
//   $("#joined").value = emp.joined || "";
//   $("#salary").value = emp.salary || "";
//   $("#cv").value = emp.cv || "";
// }
// window.editEmployee = editEmployee;

// /* ---------------- DEPARTMENTS & ROLES ---------------- */
// function renderDepartments() {
//   const listEl = $("#deptList");
//   if (!listEl) return;

//   listEl.innerHTML = DEPT.map(d => {
//     const safe = escapeHtml(d);
//     return `<li>${safe}
//       <span style="float:right;">
//         <button class="btn ghost admin-only" onclick="editDepartment('${encodeURIComponent(d)}')">Edit</button>
//         <button class="btn danger admin-only" onclick="deleteDepartment('${encodeURIComponent(d)}')">Delete</button>
//       </span>
//     </li>`;
//   }).join("");

//   const deptOptions = DEPT.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
//   const deptSelectEl = $("#deptSelect");
//   if (deptSelectEl) deptSelectEl.innerHTML = deptOptions;

//   renderRoles();

//   const empOptions = EMP.map(e => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
//   ["#attEmployee", "#leaveEmp", "#salaryEmp", "#taskEmp"].forEach(sel => {
//     const el = document.querySelector(sel);
//     if (el) el.innerHTML = `<option value="">-- select --</option>` + empOptions;
//   });

//   refreshMsgToOptions();
// }

// function editDepartment(encoded) {
//   if (CURRENT_ROLE !== "admin") return;
//   const old = decodeURIComponent(encoded);
//   const idx = DEPT.indexOf(old);
//   if (idx === -1) return;

//   const newName = prompt("Edit Department:", old);
//   if (!newName) return;

//   DEPT[idx] = newName;
//   ROLES[newName] = ROLES[old] || [];
//   delete ROLES[old];

//   EMP.forEach(e => { if (e.department === old) e.department = newName; });

//   save(KEY.DEPT, DEPT);
//   save(KEY.ROLES, ROLES);
//   save(KEY.EMP, EMP);

//   renderEmployees();
//   renderDepartments();
// }
// window.editDepartment = editDepartment;

// function deleteDepartment(encoded) {
//   if (CURRENT_ROLE !== "admin") return;
//   const name = decodeURIComponent(encoded);
//   if (!confirm(`Delete department "${name}"?`)) return;
//   DEPT = DEPT.filter(d => d !== name);
//   delete ROLES[name];
//   EMP.forEach(e => { if (e.department === name) e.department = ""; });
//   save(KEY.DEPT, DEPT);
//   save(KEY.ROLES, ROLES);
//   save(KEY.EMP, EMP);
//   renderEmployees();
//   renderDepartments();
// }
// window.deleteDepartment = deleteDepartment;

// function renderRoles() {
//   const deptSelect = $("#deptSelect");
//   const roleList = $("#roleList");
//   if (!deptSelect || !roleList) return;

//   const dept = deptSelect.value || DEPT[0];
//   deptSelect.value = dept || "";
//   const roles = ROLES[dept] || [];
//   roleList.innerHTML = roles.map(r => `
//     <li>${escapeHtml(r)}
//       <span style="float:right;">
//         <button class="btn ghost admin-only" onclick="editRole('${encodeURIComponent(dept)}','${encodeURIComponent(r)}')">Edit</button>
//         <button class="btn danger admin-only" onclick="deleteRole('${encodeURIComponent(dept)}','${encodeURIComponent(r)}')">Delete</button>
//       </span>
//     </li>
//   `).join("");
// }

// function editRole(encodedDept, encodedRole) {
//   if (CURRENT_ROLE !== "admin") return;
//   const dept = decodeURIComponent(encodedDept);
//   const role = decodeURIComponent(encodedRole);
//   const list = ROLES[dept] || [];
//   const idx = list.indexOf(role);
//   if (idx === -1) return;
//   const newName = prompt("Edit role name:", role);
//   if (!newName) return;
//   list[idx] = newName;
//   ROLES[dept] = list;
//   save(KEY.ROLES, ROLES);
//   renderRoles();
// }
// window.editRole = editRole;

// function deleteRole(encodedDept, encodedRole) {
//   if (CURRENT_ROLE !== "admin") return;
//   const dept = decodeURIComponent(encodedDept);
//   const role = decodeURIComponent(encodedRole);
//   ROLES[dept] = (ROLES[dept] || []).filter(r => r !== role);
//   save(KEY.ROLES, ROLES);
//   renderRoles();
// }
// window.deleteRole = deleteRole;

// /* ADD NEW DEPT & ROLE */
// const addDeptBtn  = $("#addDeptBtn");
// const deptNameInp = $("#deptName");
// const addRoleBtn  = $("#addRoleBtn");
// const roleNameInp = $("#roleName");
// const deptSelect  = $("#deptSelect");

// if (addDeptBtn && deptNameInp) {
//   addDeptBtn.addEventListener("click", () => {
//     if (CURRENT_ROLE !== "admin") return;
//     const name = (deptNameInp.value || "").trim();
//     if (!name) return alert("Please enter department name");
//     if (DEPT.includes(name)) return alert("This department already exists");
//     DEPT.push(name);
//     save(KEY.DEPT, DEPT);
//     renderDepartments();
//     deptNameInp.value = "";
//   });
// }

// if (addRoleBtn && roleNameInp && deptSelect) {
//   addRoleBtn.addEventListener("click", () => {
//     if (CURRENT_ROLE !== "admin") return;
//     const dept = deptSelect.value;
//     const role = (roleNameInp.value || "").trim();
//     if (!dept) return alert("Please select department first");
//     if (!role) return alert("Please enter role name");
//     if (!ROLES[dept]) ROLES[dept] = [];
//     if (ROLES[dept].includes(role)) return alert("This role already exists");
//     ROLES[dept].push(role);
//     save(KEY.ROLES, ROLES);
//     renderRoles();
//     roleNameInp.value = "";
//   });
// }

// /* ---------------- ATTENDANCE ---------------- */
// function renderAttendance() {
//   const tbody = $("#attendanceTable");
//   if (!tbody) return;

//   const rows = ATT.map(a => {
//     const canEdit = CURRENT_ROLE === "admin";
//     return `
//       <tr>
//         <td>${escapeHtml(a.date)}</td>
//         <td>${escapeHtml(a.emp)}</td>
//         <td>${escapeHtml(a.status)}</td>
//         <td>${escapeHtml(a.in || "")}</td>
//         <td>${escapeHtml(a.out || "")}</td>
//         <td>
//           ${canEdit ? `
//           <button class="btn ghost" onclick="editAttendance('${a.id}')">Edit</button>
//           <button class="btn danger" onclick="deleteAttendance('${a.id}')">Delete</button>
//           ` : ""}
//         </td>
//       </tr>`;
//   });

//   tbody.innerHTML = rows.join("");
// }

// function editAttendance(aid) {
//   if (CURRENT_ROLE !== "admin") return;
//   const rec = ATT.find(x => x.id === aid);
//   if (!rec) return alert("Attendance record not found");
//   const newStatus = prompt("Status (Present/Absent/Half-day/Leave/Late):", rec.status || "Present");
//   if (newStatus === null) return;
//   const newIn = prompt("Time In (HH:MM):", rec.in || "");
//   if (newIn === null) return;
//   const newOut = prompt("Time Out (HH:MM):", rec.out || "");
//   if (newOut === null) return;

//   rec.status = newStatus;
//   rec.in = newIn;
//   rec.out = newOut;
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// }
// window.editAttendance = editAttendance;

// function deleteAttendance(aid) {
//   if (CURRENT_ROLE !== "admin") return;
//   if (!confirm("Delete this attendance?")) return;
//   ATT = ATT.filter(a => a.id !== aid);
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// }
// window.deleteAttendance = deleteAttendance;

// /* Admin buttons: mark global attendance */
// $("#timeInBtn")?.addEventListener("click", () => {
//   if (CURRENT_ROLE !== "admin") return;
//   const date = $("#attDate").value;
//   const emp = $("#attEmployee").value;
//   if (!date || !emp) return alert("Select date & employee");
//   ATT.push({
//     id: id(),
//     date,
//     emp,
//     status: "Present",
//     in: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
//     out: ""
//   });
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// });

// $("#timeOutBtn")?.addEventListener("click", () => {
//   if (CURRENT_ROLE !== "admin") return;
//   const date = $("#attDate").value;
//   const emp = $("#attEmployee").value;
//   if (!date || !emp) return alert("Select date & employee");
//   const rec = [...ATT].reverse().find(r => r.emp === emp && r.date === date);
//   if (!rec) return alert("No time-in record found");
//   rec.out = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// });

// $("#markAbsentBtn")?.addEventListener("click", () => {
//   if (CURRENT_ROLE !== "admin") return;
//   const date = $("#attDate").value;
//   const emp = $("#attEmployee").value;
//   if (!date || !emp) return alert("Select date & employee");
//   ATT.push({ id: id(), date, emp, status: "Absent", in: "", out: "" });
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// });

// /* USER: Punch In / Punch Out (self only) */
// $("#userPunchInBtn")?.addEventListener("click", () => {
//   const name = getCurrentUserName();
//   if (!name) {
//     return alert("No employee profile linked to your login. Ask admin to add you in Employees.");
//   }
//   const today = new Date().toISOString().split("T")[0];
//   ATT.push({
//     id: id(),
//     date: today,
//     emp: name,
//     status: "Present",
//     in: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
//     out: ""
//   });
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// });

// $("#userPunchOutBtn")?.addEventListener("click", () => {
//   const name = getCurrentUserName();
//   if (!name) {
//     return alert("No employee profile linked to your login. Ask admin to add you in Employees.");
//   }
//   const today = new Date().toISOString().split("T")[0];
//   const rec = [...ATT].reverse().find(r => r.emp === name && r.date === today && !r.out);
//   if (!rec) return alert("No open Punch In found for today.");
//   rec.out = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
//   save(KEY.ATT, ATT);
//   renderAttendance();
//   renderMyTimeLog();
// });

// /* USER: My Time Log (filters & history) */
// function calcTotalHours(inTime, outTime) {
//   if (!inTime || !outTime) return "";
//   const [hIn, mIn] = inTime.split(":").map(n => parseInt(n, 10));
//   const [hOut, mOut] = outTime.split(":").map(n => parseInt(n, 10));
//   if (Number.isNaN(hIn) || Number.isNaN(hOut)) return "";
//   const start = hIn * 60 + mIn;
//   const end = hOut * 60 + mOut;
//   const diff = end - start;
//   if (diff <= 0) return "";
//   const hrs = Math.floor(diff / 60);
//   const mins = diff % 60;
//   return hrs + (mins ? "." + String(mins).padStart(2, "0") : "");
// }

// function renderMyTimeLog() {
//   const listEl = $("#myTimeLog");
//   if (!listEl) return;

//   const userName = getCurrentUserName();
//   if (!userName) {
//     listEl.innerHTML = `<li>No employee record linked to your login.</li>`;
//     return;
//   }

//   const monthVal = $("#attMonthFilter")?.value || "";
//   const statusVal = $("#attStatusFilter")?.value || "";

//   let rows = ATT.filter(a => a.emp === userName);

//   if (monthVal) {
//     rows = rows.filter(a => (a.date || "").startsWith(monthVal));
//   }
//   if (statusVal) {
//     rows = rows.filter(a => a.status === statusVal);
//   }

//   if (!rows.length) {
//     listEl.innerHTML = `<li>No attendance records found.</li>`;
//     return;
//   }

//   listEl.innerHTML = rows
//     .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
//     .map(a => {
//       const total = calcTotalHours(a.in, a.out);
//       return `
//         <li>
//           <strong>${escapeHtml(a.date)}</strong><br>
//           In: ${escapeHtml(a.in || "-")} | Out: ${escapeHtml(a.out || "-")}<br>
//           ${total ? `Total: ${total} hrs | ` : ""}Status: ${escapeHtml(a.status || "")}
//         </li>`;
//     }).join("");
// }

// /* Regularization request: creates a special leave entry (type REG) */
// const regForm = $("#regForm");
// if (regForm) {
//   regForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     const userName = getCurrentUserName();
//     if (!userName) return alert("No employee record linked to your login.");
//     const date = $("#regDate").value;
//     const remark = $("#regRemark").value.trim();
//     if (!date) return alert("Select date");
//     if (!remark) return alert("Add remark");
//     LEAVE.push({
//       id: id(),
//       emp: userName,
//       from: date,
//       to: date,
//       type: "REG",
//       reason: remark,
//       status: "Pending",
//       remark: ""
//     });
//     save(KEY.LEAVE, LEAVE);
//     renderLeaves();
//     renderLeaveBalance();
//     regForm.reset();
//     alert("Request sent to manager/admin.");
//   });
// }

// /* ---------------- LEAVES ---------------- */
// function renderLeaves() {
//   const tbody = $("#leaveTable");
//   if (!tbody) return;

//   const myName = getCurrentUserName();
//   let list = LEAVE;

//   if (CURRENT_ROLE !== "admin" && myName) {
//     list = LEAVE.filter(l => l.emp === myName);
//   }

//   if (!list.length) {
//     tbody.innerHTML = `<tr><td colspan="7">No leave records.</td></tr>`;
//     return;
//   }

//   tbody.innerHTML = list.map(l => `
//     <tr>
//       <td>${escapeHtml(l.emp)}</td>
//       <td>${escapeHtml(l.from)}</td>
//       <td>${escapeHtml(l.to)}</td>
//       <td>${escapeHtml(l.type)}</td>
//       <td>${escapeHtml(l.status)}</td>
//       <td>${escapeHtml(l.remark || "")}</td>
//       <td>
//         ${CURRENT_ROLE === "admin" ? `<button class="btn primary" onclick="approveLeave('${l.id}')">Approve</button>` : `-`}
//       </td>
//     </tr>`).join("");
// }

// function approveLeave(lid) {
//   if (CURRENT_ROLE !== "admin") return;
//   const req = LEAVE.find(l => l.id === lid);
//   if (!req) return;
//   const remark = prompt("Approver remarks (optional):", req.remark || "");
//   req.status = "Approved";
//   req.remark = remark || "";
//   save(KEY.LEAVE, LEAVE);
//   renderLeaves();
//   renderLeaveBalance();
// }
// window.approveLeave = approveLeave;

// const leaveForm = $("#leaveForm");
// if (leaveForm) {
//   leaveForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     const userName = getCurrentUserName();
//     const emp =
//       CURRENT_ROLE === "admin"
//         ? $("#leaveEmp").value
//         : (userName || "");

//     const from = $("#leaveFrom").value;
//     const to = $("#leaveTo").value;
//     const type = $("#leaveType").value;
//     const reason = $("#leaveReason").value.trim();
//     const attachment = $("#leaveAttachment")?.value.trim() || "";

//     if (!emp) return alert("Select employee");
//     if (!from) return alert("Select leave start date");
//     if (!to) return alert("Select leave end date");
//     if (!type) return alert("Select leave type");

//     LEAVE.push({
//       id: id(),
//       emp,
//       from,
//       to,
//       type,
//       reason,
//       attachment,
//       status: "Pending",
//       remark: ""
//     });
//     save(KEY.LEAVE, LEAVE);
//     renderLeaves();
//     renderLeaveBalance();
//     leaveForm.reset();
//   });
// }

// /* Leave balance: simple demo balance per type */
// const LEAVE_BASE_BALANCE = { CL: 12, SL: 8, EL: 10, PL: 0 };

// function renderLeaveBalance() {
//   const box = $("#leaveBalance");
//   if (!box) return;
//   const myName = getCurrentUserName();
//   if (!myName) {
//     box.innerHTML = `<span class="muted-text">Leave balance unavailable (no employee record).</span>`;
//     return;
//   }

//   const used = { CL: 0, SL: 0, EL: 0, PL: 0 };
//   LEAVE.forEach(l => {
//     if (l.emp === myName && l.status === "Approved" && used[l.type] !== undefined) {
//       used[l.type] += 1;
//     }
//   });

//   box.innerHTML = Object.keys(LEAVE_BASE_BALANCE).map(t => {
//     const total = LEAVE_BASE_BALANCE[t];
//     const u = used[t] || 0;
//     const left = Math.max(0, total - u);
//     return `<span class="pill">${t}: ${left}/${total}</span>`;
//   }).join("");
// }

// /* ---------------- PAYROLL ---------------- */
// function renderPayslips() {
//   const tbody = $("#payslipTable");
//   if (!tbody) return;

//   const myName = getCurrentUserName();
//   let list = PAY;
//   if (CURRENT_ROLE !== "admin" && myName) {
//     list = PAY.filter(p => p.emp === myName);
//   }

//   if (!list.length) {
//     tbody.innerHTML = `<tr><td colspan="6">No payslips.</td></tr>`;
//     return;
//   }

//   tbody.innerHTML = list.map(p => `
//     <tr>
//       <td>${escapeHtml(p.date)}</td>
//       <td>${escapeHtml(p.emp)}</td>
//       <td>${escapeHtml(p.base)}</td>
//       <td>${escapeHtml(p.allowance)}</td>
//       <td>${escapeHtml(p.deduction)}</td>
//       <td>${escapeHtml(p.net)}</td>
//     </tr>`).join("");
// }

// const salaryForm = $("#salaryForm");
// if (salaryForm) {
//   salaryForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     if (CURRENT_ROLE !== "admin") return;
//     const emp = $("#salaryEmp").value;
//     const base = Number($("#baseSalary").value || 0);
//     const allowance = Number($("#allowance").value || 0);
//     const deduction = Number($("#deduction").value || 0);
//     if (!emp) return alert("Select employee");
//     const net = base + allowance - deduction;
//     $("#netPay").textContent = "₹" + net;
//     PAY.push({
//       id: id(),
//       date: new Date().toISOString().split("T")[0],
//       emp,
//       base,
//       allowance,
//       deduction,
//       net
//     });
//     save(KEY.PAY, PAY);
//     renderPayslips();
//   });
// }

// /* ---------------- TASKS ---------------- */
// let editingTaskId = null;

// function renderTasks() {
//   const tbody = $("#taskTable");
//   if (!tbody) return;

//   const myName = getCurrentUserName();
//   let list = TASK;
//   if (CURRENT_ROLE !== "admin" && myName) {
//     list = TASK.filter(t => t.emp === myName);
//   }

//   if (!list.length) {
//     tbody.innerHTML = `<tr><td colspan="6">No tasks.</td></tr>`;
//     return;
//   }

//   tbody.innerHTML = list.map(t => `
//     <tr>
//       <td>${escapeHtml(t.title)}</td>
//       <td>${escapeHtml(t.emp)}</td>
//       <td>${escapeHtml(t.deadline || "")}</td>
//       <td>${escapeHtml(String(t.progress || 0))}%</td>
//       <td>${escapeHtml(t.status || "Open")}</td>
//       <td>
//         <button class="btn primary" onclick="addProgress('${t.id}')">Update</button>
//         ${CURRENT_ROLE === "admin" ? `
//           <button class="btn ghost" onclick="editTask('${t.id}')">Edit</button>
//           <button class="btn danger" onclick="deleteTask('${t.id}')">Delete</button>
//         ` : ""}
//       </td>
//     </tr>`).join("");
// }

// function addProgress(id_) {
//   const t = TASK.find(x => x.id === id_);
//   if (!t) return;
//   if (CURRENT_ROLE !== "admin") {
//     const myName = getCurrentUserName();
//     if (t.emp !== myName) return;
//   }
//   t.progress = Math.min(100, (t.progress || 0) + 10);
//   t.status = t.progress >= 100 ? "Completed" : (t.progress > 0 ? "In Progress" : "Not Started");
//   save(KEY.TASK, TASK);
//   renderTasks();
// }
// window.addProgress = addProgress;

// function editTask(tid) {
//   if (CURRENT_ROLE !== "admin") return;
//   const t = TASK.find(x => x.id === tid);
//   if (!t) return alert("Task not found");
//   editingTaskId = tid;
//   $("#taskTitle").value = t.title;
//   $("#taskEmp").value = t.emp;
//   $("#taskDeadline").value = t.deadline;
//   $("#taskProgress").value = t.progress;
//   const submitBtn = document.querySelector("#taskForm button[type='submit']");
//   if (submitBtn) submitBtn.textContent = "Update";
//   const taskTabBtn = [...tabButtons].find(b => b.dataset.tab === "tasks");
//   taskTabBtn?.click();
// }
// window.editTask = editTask;

// function deleteTask(tid) {
//   if (CURRENT_ROLE !== "admin") return;
//   if (!confirm("Delete this task?")) return;
//   TASK = TASK.filter(x => x.id !== tid);
//   save(KEY.TASK, TASK);
//   renderTasks();
// }
// window.deleteTask = deleteTask;

// const taskForm = $("#taskForm");
// if (taskForm) {
//   let submitBtn = taskForm.querySelector("button[type='submit']");
//   if (!submitBtn) {
//     submitBtn = document.createElement("button");
//     submitBtn.type = "submit";
//     submitBtn.className = "btn primary";
//     submitBtn.textContent = "Save";
//     taskForm.appendChild(submitBtn);
//   }

//   taskForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     if (CURRENT_ROLE !== "admin") return;

//     const title = $("#taskTitle").value.trim();
//     const emp = $("#taskEmp").value;
//     const deadline = $("#taskDeadline").value;
//     const progressVal = Number($("#taskProgress").value);
//     const progress = Number.isFinite(progressVal) ? Math.max(0, Math.min(100, progressVal)) : 0;
//     if (!title) return alert("Enter task title");
//     if (!emp) return alert("Select employee");

//     if (editingTaskId) {
//       const t = TASK.find(x => x.id === editingTaskId);
//       if (!t) { editingTaskId = null; return; }
//       t.title = title;
//       t.emp = emp;
//       t.deadline = deadline;
//       t.progress = progress;
//       t.status = progress >= 100 ? "Completed" : (progress > 0 ? "In Progress" : "Not Started");
//       editingTaskId = null;
//     } else {
//       TASK.push({
//         id: id(),
//         title,
//         emp,
//         deadline,
//         progress,
//         status: progress >= 100 ? "Completed" : (progress > 0 ? "In Progress" : "Not Started")
//       });
//     }

//     save(KEY.TASK, TASK);
//     renderTasks();
//     taskForm.reset();
//     submitBtn.textContent = "Save";
//   });
// }

// /* ---------------- PROFILE ---------------- */
// function loadMyProfile() {
//   const u = getCurrentUser();
//   if (!u) return;
//   $("#profilePreview").src = u.photo || "";
//   $("#profileName").value = u.name || "";
//   $("#profileEmail").value = u.email || "";
//   $("#profilePosition").value = u.position || "";
//   $("#profileDept").value = u.department || "";
//   $("#profilePhone").value = u.phone || "";
//   $("#profileAddress").value = u.address || "";
// }

// const profileForm = $("#profileForm");
// const profilePhotoInput = $("#profilePhoto");
// const profilePreview = $("#profilePreview");

// if (profileForm) {
//   profileForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     const u = getCurrentUser();
//     if (!u) return alert("No employee profile linked to your login.");
//     u.name = $("#profileName").value.trim();
//     u.email = $("#profileEmail").value.trim();
//     u.position = $("#profilePosition").value.trim();
//     u.department = $("#profileDept").value.trim();
//     u.phone = $("#profilePhone").value.trim();
//     u.address = $("#profileAddress").value.trim();
//     save(KEY.EMP, EMP);
//     renderEmployees();
//     alert("Profile updated.");
//   });

//   profilePhotoInput?.addEventListener("change", () => {
//     const file = profilePhotoInput.files?.[0];
//     if (!file) return;
//     const reader = new FileReader();
//     reader.onload = () => {
//       profilePreview.src = reader.result;
//       const u = getCurrentUser();
//       if (u) {
//         u.photo = reader.result;
//         save(KEY.EMP, EMP);
//         renderEmployees();
//       }
//     };
//     reader.readAsDataURL(file);
//   });
// }

// const viewCvBtn = $("#viewCvBtn");
// if (viewCvBtn) {
//   viewCvBtn.addEventListener("click", () => {
//     const u = getCurrentUser();
//     if (!u || !u.cv) return alert("No CV link saved for your profile.");
//     window.open(u.cv, "_blank");
//   });
// }

// /* ---------------- MESSAGES (Admin ↔ User) ---------------- */

// function refreshMsgToOptions() {
//   const sel = $("#msgTo");
//   if (!sel) return;

//   if (CURRENT_ROLE === "admin") {
//     let html = `<option value="ALL">All Users</option>`;
//     html += EMP.map(e => `<option value="${escapeHtml(e.name || "")}">${escapeHtml(e.name || "")}</option>`).join("");
//     sel.innerHTML = html;
//     sel.disabled = false;
//   } else {
//     sel.innerHTML = `<option value="ADMIN">Admin</option>`;
//     sel.disabled = true;
//   }
// }

// function renderMessages() {
//   const listEl = $("#msgList");
//   if (!listEl) return;

//   const myName = getCurrentUserName();
//   const myEmail = CURRENT_EMAIL;

//   let visible = MSG;

//   if (CURRENT_ROLE === "admin") {
//     // admin sees all messages from users + own instructions
//     visible = MSG.slice();
//   } else {
//     // user sees:
//     // - instructions from admin to ALL or specifically to them
//     // - their own messages (from this user)
//     visible = MSG.filter(m => {
//       const fromIsAdmin = m.fromRole === "admin";
//       const toThisUser = m.to === "ALL" || m.to === myName || m.to === myEmail;
//       const fromThisUser = (m.fromEmail || "").toLowerCase() === myEmail;
//       return (fromIsAdmin && toThisUser) || fromThisUser;
//     });
//   }

//   if (!visible.length) {
//     listEl.innerHTML = `<li>No messages yet.</li>`;
//     return;
//   }

//   visible.sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));

//   listEl.innerHTML = visible.map(m => {
//     const when = m.createdAt ? new Date(m.createdAt).toLocaleString() : "";
//     const roleLabel = m.fromRole === "admin" ? "Admin" : "User";
//     let toLabel = "";
//     if (m.to === "ALL") toLabel = "All Users";
//     else if (m.to === "ADMIN") toLabel = "Admin";
//     else if (m.to) toLabel = m.to;
//     return `
//       <li>
//         <div class="message-meta">
//           <strong>${escapeHtml(m.fromName || "")}</strong> (${roleLabel})
//           ${toLabel ? ` → ${escapeHtml(toLabel)}` : ""}
//           ${when ? ` • ${escapeHtml(when)}` : ""}
//         </div>
//         <div>${escapeHtml(m.text || "")}</div>
//       </li>`;
//   }).join("");
// }

// const msgForm = $("#msgForm");
// if (msgForm) {
//   msgForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     const sel = $("#msgTo");
//     const txtEl = $("#msgText");
//     if (!txtEl) return;

//     const text = (txtEl.value || "").trim();
//     if (!text) return alert("Write a message first.");

//     let toVal = sel?.value || "";
//     if (!toVal) {
//       if (CURRENT_ROLE === "admin") toVal = "ALL";
//       else toVal = "ADMIN";
//     }

//     const u = getCurrentUser();

//     MSG.push({
//       id: id(),
//       fromRole: CURRENT_ROLE,
//       fromName: (u && u.name) || (CURRENT_ROLE === "admin" ? "Admin" : "User"),
//       fromEmail: CURRENT_EMAIL,
//       to: toVal,
//       text,
//       createdAt: new Date().toISOString()
//     });

//     save(KEY.MSG, MSG);
//     txtEl.value = "";
//     renderMessages();
//     alert("Message sent.");
//   });
// }

// /* ---------------- ANALYTICS ---------------- */
// let a1, a2, a3;

// function drawCharts() {
//   const c1 = $("#chartAttendance");
//   const c2 = $("#chartDept");
//   const c3 = $("#chartSalary");
//   if (!c1 || !c2 || !c3 || typeof Chart === "undefined") return;

//   if (a1) a1.destroy();
//   if (a2) a2.destroy();
//   if (a3) a3.destroy();

//   if (CURRENT_ROLE === "admin") {
//     const deptNames = Array.from(new Set(EMP.map(e => e.department)));

//     a1 = new Chart(c1, {
//       type: "line",
//       data: {
//         labels: ATT.map(a => a.date),
//         datasets: [{ label: "Present", data: ATT.map(a => a.status === "Present" ? 1 : 0) }]
//       }
//     });

//     a2 = new Chart(c2, {
//       type: "bar",
//       data: {
//         labels: deptNames,
//         datasets: [{
//           label: "Employees",
//           data: deptNames.map(d => EMP.filter(e => e.department === d).length)
//         }]
//       }
//     });

//     a3 = new Chart(c3, {
//       type: "bar",
//       data: {
//         labels: EMP.map(e => e.name),
//         datasets: [{
//           label: "Salary",
//           data: EMP.map(e => Number(e.salary || 0))
//         }]
//       }
//     });
//   } else {
//     const myName = getCurrentUserName();

//     // Attendance (self)
//     const myAtt = ATT.filter(a => a.emp === myName);
//     a1 = new Chart(c1, {
//       type: "line",
//       data: {
//         labels: myAtt.map(a => a.date),
//         datasets: [{
//           label: "Present (1 = present)",
//           data: myAtt.map(a => a.status === "Present" ? 1 : 0)
//         }]
//       }
//     });

//     // Leaves (self, by type)
//     const types = ["CL", "SL", "EL", "PL", "REG"];
//     const counts = types.map(t =>
//       LEAVE.filter(l => l.emp === myName && l.type === t && l.status === "Approved").length
//     );
//     a2 = new Chart(c2, {
//       type: "bar",
//       data: {
//         labels: types,
//         datasets: [{
//           label: "Approved Leaves",
//           data: counts
//         }]
//       }
//     });

//     // Tasks (self, by status)
//     const myTasks = TASK.filter(t => t.emp === myName);
//     const statuses = ["Not Started", "In Progress", "Completed", "On Hold"];
//     const mapStatus = t => t.status || "Not Started";
//     const taskCounts = statuses.map(s =>
//       myTasks.filter(t => mapStatus(t) === s).length
//     );
//     a3 = new Chart(c3, {
//       type: "bar",
//       data: {
//         labels: statuses,
//         datasets: [{
//           label: "Tasks",
//           data: taskCounts
//         }]
//       }
//     });
//   }
// }

// /* ---------------- EMPLOYEE MODAL ---------------- */
// const empModal = $("#empModal");
// const addEmployeeBtn = $("#addEmployeeBtn");
// const modalClose = $("#modalClose");
// const modalCancel = $("#modalCancel");
// const employeeForm = $("#employeeForm");
// const empPhotoInput = $("#empPhoto");
// const empPreview = $("#empPreview");
// const modalTitleEl = $("#modalTitle");

// function openEmpModal() {
//   if (CURRENT_ROLE !== "admin") return;
//   empModal.classList.add("show");
//   modalTitleEl.textContent = "Add Employee";
//   employeeForm.reset();
//   $("#empId").value = "";
//   empPreview.src = "";
// }

// function closeEmpModal() {
//   empModal.classList.remove("show");
//   employeeForm.reset();
//   $("#empId").value = "";
//   empPreview.src = "";
// }

// addEmployeeBtn?.addEventListener("click", openEmpModal);
// modalClose?.addEventListener("click", closeEmpModal);
// modalCancel?.addEventListener("click", closeEmpModal);

// if (employeeForm) {
//   employeeForm.addEventListener("submit", (e) => {
//     e.preventDefault();
//     if (CURRENT_ROLE !== "admin") return;

//     const eid = $("#empId").value || id();
//     const name = $("#name").value.trim();
//     const email = $("#email").value.trim();
//     if (!name || !email) return alert("Name & email required");

//     const finalize = (photoData) => {
//       const existing = EMP.find(e => e.id === eid);
//       const payload = {
//         id: eid,
//         name,
//         email,
//         position: $("#position").value.trim(),
//         department: $("#department").value.trim(),
//         joined: $("#joined").value,
//         salary: $("#salary").value,
//         photo: photoData || (existing?.photo || ""),
//         cv: $("#cv").value.trim(),
//         phone: existing?.phone || "",
//         address: existing?.address || ""
//       };

//       if (existing) {
//         Object.assign(existing, payload);
//       } else {
//         EMP.push(payload);
//       }

//       save(KEY.EMP, EMP);
//       renderEmployees();
//       renderDepartments();
//       closeEmpModal();
//     };

//     const f = empPhotoInput.files?.[0];
//     if (f) {
//       const reader = new FileReader();
//       reader.onload = () => finalize(reader.result);
//       reader.readAsDataURL(f);
//     } else {
//       finalize(empPreview.src && empPreview.src.startsWith("data:") ? empPreview.src : "");
//     }
//   });

//   empPhotoInput?.addEventListener("change", (ev) => {
//     const f = ev.target.files[0];
//     if (!f) {
//       empPreview.src = "";
//       return;
//     }
//     const reader = new FileReader();
//     reader.onload = () => empPreview.src = reader.result;
//     reader.readAsDataURL(f);
//   });
// }

// /* ---------------- SEARCH + EXPORT ---------------- */
// $("#empSearch")?.addEventListener("input", (e) => {
//   renderEmployees(e.target.value);
// });

// const exportBtn = $("#exportCsvBtn");
// if (exportBtn) {
//   exportBtn.addEventListener("click", () => {
//     if (CURRENT_ROLE !== "admin") return;
//     if (!EMP.length) { alert("No employees to export."); return; }
//     const header = ["Name","Email","Position","Department","Joined","Salary"];
//     const rows = EMP.map(e => [
//       e.name || "", e.email || "", e.position || "", e.department || "", e.joined || "", e.salary || ""
//     ]);
//     let csv = header.map(wrapCsv).join(",") + "\n";
//     rows.forEach(r => { csv += r.map(wrapCsv).join(",") + "\n"; });
//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "employees.csv";
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     URL.revokeObjectURL(url);
//   });
// }

// /* -------------- ROLE-BASED UI HANDLING -------------- */
// function init() {
//   renderEmployees();
//   renderDepartments();
//   renderAttendance();
//   renderLeaves();
//   renderPayslips();
//   renderTasks();
//   loadMyProfile();
//   renderMyTimeLog();
//   renderLeaveBalance();
//   refreshMsgToOptions();
//   renderMessages();

//   const roleBadge = document.getElementById("roleBadge");
//   if (roleBadge) {
//     roleBadge.textContent = CURRENT_ROLE === "admin" ? "Admin" : "User";
//   }

//   // Hide admin-only UI for normal users
//   if (CURRENT_ROLE !== "admin") {
//     $$(".admin-only").forEach(el => {
//       el.style.display = "none";
//     });

//     const employeesTabBtn = document.querySelector('.tab-btn[data-tab="employees"]');
//     const employeesSection = document.getElementById("employees");
//     if (employeesTabBtn) {
//       employeesTabBtn.style.display = "none";
//       employeesTabBtn.classList.remove("active");
//     }
//     if (employeesSection) employeesSection.classList.remove("active");

//     const departmentsTabBtn = document.querySelector('.tab-btn[data-tab="departments"]');
//     const departmentsSection = document.getElementById("departments");
//     if (departmentsTabBtn) {
//       departmentsTabBtn.style.display = "none";
//       departmentsTabBtn.classList.remove("active");
//     }
//     if (departmentsSection) departmentsSection.classList.remove("active");

//     // Hide Admin attendance panel
//     const attendancePanels = document.querySelectorAll("#attendance .panel");
//     if (attendancePanels[0]) attendancePanels[0].style.display = "none";

//     // Hide task assignment panel
//     const taskPanels = document.querySelectorAll("#tasks .panel");
//     if (taskPanels[0]) taskPanels[0].style.display = "none";

//     // Hide salary form (user can only view their own payroll)
//     const salForm = $("#salaryForm");
//     if (salForm) salForm.style.display = "none";

//     // Lock leave employee select to self
//     const leaveEmpSel = $("#leaveEmp");
//     const myName = getCurrentUserName();
//     if (leaveEmpSel && myName) {
//       leaveEmpSel.value = myName;
//       leaveEmpSel.disabled = true;
//     }

//     // Rename Analytics tab to My Analytics
//     const analyticsTabBtn = document.querySelector('.tab-btn[data-tab="analytics"]');
//     if (analyticsTabBtn) analyticsTabBtn.textContent = "📈 My Analytics";

//     const analyticsPanels = document.querySelectorAll("#analytics .panel h3");
//     if (analyticsPanels[0]) analyticsPanels[0].textContent = "My Attendance";
//     if (analyticsPanels[1]) analyticsPanels[1].textContent = "My Leaves";
//     if (analyticsPanels[2]) analyticsPanels[2].textContent = "My Tasks";

//     // Make first visible tab active
//     const tabButtonsArr = Array.from(document.querySelectorAll(".tab-btn"));
//     const tabsArr = Array.from(document.querySelectorAll(".tab"));
//     const firstVisible = tabButtonsArr.find(btn => btn.style.display !== "none");
//     if (firstVisible) {
//       tabButtonsArr.forEach(b => b.classList.remove("active"));
//       firstVisible.classList.add("active");

//       const tabId = firstVisible.dataset.tab;
//       tabsArr.forEach(sec => sec.classList.remove("active"));
//       const target = document.getElementById(tabId);
//       if (target) target.classList.add("active");
//     }
//   }

//   // Attendance filters
//   $("#attMonthFilter")?.addEventListener("change", renderMyTimeLog);
//   $("#attStatusFilter")?.addEventListener("change", renderMyTimeLog);

//   const deptSelectEl = $("#deptSelect");
//   if (deptSelectEl) {
//     deptSelectEl.addEventListener("change", renderRoles);
//   }
// }
// init();

// /* HELPERS */
// function wrapCsv(s) {
//   if (s === undefined || s === null) return "";
//   const str = String(s).replace(/"/g, '""');
//   return `"${str}"`;
// }

// function escapeHtml(s) {
//   if (!s) return "";
//   return String(s)
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;")
//     .replace(/'/g, "&#039;");
// }




// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%


/* ═══════════════════════════════════════════════════════
   EMS Frontend — all data now persisted via MongoDB API
   localStorage is only used for theme preference
═══════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════
   EMS Frontend — all data now persisted via MongoDB API
   localStorage is only used for theme preference
═══════════════════════════════════════════════════════ */

/* UTILITIES */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ── API helpers ── */
const api = {
  get:    (url)       => fetch(url, { credentials: "include" }).then(r => r.json()),
  post:   (url, data) => fetch(url, { method: "POST",   credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  put:    (url, data) => fetch(url, { method: "PUT",    credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json()),
  delete: (url)       => fetch(url, { method: "DELETE", credentials: "include" }).then(r => r.json()),
};

/* ── In-memory state (populated from server on load) ── */
let EMP   = [];
let DEPT  = [];
let ROLES = {};
let ATT   = [];
let LEAVE = [];
let TASK  = [];
let PAY   = [];
let MSG   = [];

/* CURRENT ROLE / USER — still driven by session (set server-side) */
const CURRENT_ROLE  = document.body.dataset.role  || "admin"; // set this in your EJS: <body data-role="admin">
const CURRENT_EMAIL = (document.body.dataset.email || "").toLowerCase();

function getCurrentUser() {
  if (!CURRENT_EMAIL) return null;
  return EMP.find(e => (e.email || "").toLowerCase() === CURRENT_EMAIL) || null;
}

function getCurrentUserName() {
  const u = getCurrentUser();
  return u ? u.name : "";
}

/* ── Unique local id (temp, replaced by _id from DB) ── */
const uid = () => Math.random().toString(36).slice(2);

/* ══════════════════════════════════════════
   LOGOUT
══════════════════════════════════════════ */
const logoutBtn = $("#logoutBtn");
if (logoutBtn) logoutBtn.onclick = () => { location.href = "/logout"; };

/* ══════════════════════════════════════════
   THEME (localStorage is fine here — just UI pref)
══════════════════════════════════════════ */
const THEME_KEY = "ems_theme";
const themeToggleBtn = $("#themeToggle");

function applyThemeFromStorage() {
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
applyThemeFromStorage();

/* ══════════════════════════════════════════
   TAB SWITCHING
══════════════════════════════════════════ */
const tabButtons = $$(".tab-btn");
const tabs = $$(".tab");

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    tabs.forEach(t => t.classList.remove("active"));
    $("#" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "analytics") drawCharts();
  });
});

/* ══════════════════════════════════════════
   EMPLOYEES
══════════════════════════════════════════ */
function renderEmployees(filter = "") {
  const tbody = $("#employeeTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  const list = EMP.filter(e => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      (e.name       && e.name.toLowerCase().includes(q)) ||
      (e.email      && e.email.toLowerCase().includes(q)) ||
      (e.position   && e.position.toLowerCase().includes(q)) ||
      (e.department && e.department.toLowerCase().includes(q))
    );
  });

  list.forEach((e, i) => {
    tbody.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(e.name)}</td>
        <td>${escapeHtml(e.position)}</td>
        <td>${escapeHtml(e.department)}</td>
        <td>${escapeHtml(e.dateOfJoin ? String(e.dateOfJoin).slice(0,10) : "")}</td>
        <td>${escapeHtml(e.email)}</td>
        <td>${e.salary ? "₹" + Number(e.salary).toLocaleString() : ""}</td>
        <td>
          <button class="btn ghost admin-only" onclick="editEmployee('${e._id}')">Edit</button>
          <button class="btn danger admin-only" onclick="deleteEmployee('${e._id}')">Delete</button>
        </td>
      </tr>`;
  });
}

async function deleteEmployee(eid) {
  if (CURRENT_ROLE !== "admin") return;
  if (!confirm("Delete employee?")) return;
  await api.delete(`/api/employees/${eid}`);
  EMP = EMP.filter(e => e._id !== eid);
  renderEmployees();
  renderDepartments();
}
window.deleteEmployee = deleteEmployee;

async function editEmployee(eid) {
  if (CURRENT_ROLE !== "admin") return;
  const emp = EMP.find(x => x._id === eid);
  if (!emp) return alert("Employee not found");

  openEmpModal();
  if (modalTitleEl) modalTitleEl.textContent = "Edit Employee";
  $("#empId").value            = emp._id;
  $("#employeeId").value       = emp.employeeId || "";
  $("#name").value             = emp.name || "";
  $("#email").value            = emp.email || "";
  $("#gender").value           = emp.gender || "";
  $("#phone").value            = emp.phone || "";
  $("#dob").value              = emp.dob || "";
  $("#bloodGroup").value       = emp.bloodGroup || "";
  $("#maritalStatus").value    = emp.maritalStatus || "";
  $("#nationality").value      = emp.nationality || "";
  $("#employeeCode").value     = emp.employeeCode || "";
  $("#department").value       = emp.department || "";
  $("#position").value         = emp.position || "";
  $("#employmentType").value   = emp.employmentType || "";
  $("#workLocation").value     = emp.workLocation || "";
  $("#reportingManager").value = emp.reportingManager || "";
  $("#joined").value           = emp.dateOfJoin ? String(emp.dateOfJoin).slice(0,10) : "";
  $("#confirmationDate").value = emp.confirmationDate || "";
  $("#employeeStatus").value   = emp.employeeStatus || "Active";
  $("#salary").value           = emp.salary || "";
  $("#qualification").value    = emp.qualification || "";
  $("#university").value       = emp.university || "";
  $("#passingYear").value      = emp.passingYear || "";
  $("#skills").value           = emp.skills || "";
  $("#certifications").value   = emp.certifications || "";
  $("#prevCompany").value      = emp.prevCompany || "";
  $("#prevDesignation").value  = emp.prevDesignation || "";
  $("#experience").value       = emp.experience || "";
  $("#cv").value               = emp.resumeLink || "";
  $("#accountHolder").value    = emp.accountHolder || "";
  $("#bankName").value         = emp.bankName || "";
  $("#branch").value           = emp.branch || "";
  $("#ifsc").value             = emp.ifsc || "";
  $("#accountNumber").value    = emp.accountNumber || "";
  $("#upiId").value            = emp.upiId || "";
}
window.editEmployee = editEmployee;

/* ══════════════════════════════════════════
   DEPARTMENTS & ROLES
══════════════════════════════════════════ */
function renderDepartments() {
  const listEl = $("#deptList");
  if (!listEl) return;

  listEl.innerHTML = DEPT.map(d => {
    const safe = escapeHtml(d.name);
    return `<li>${safe}
      <span style="float:right;">
        <button class="btn ghost admin-only" onclick="editDepartment('${d.id}')">Edit</button>
        <button class="btn danger admin-only" onclick="deleteDepartment('${d.id}')">Delete</button>
      </span>
    </li>`;
  }).join("");

  const deptOptions = DEPT.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`).join("");
  const deptSelectEl = $("#deptSelect");
  if (deptSelectEl) deptSelectEl.innerHTML = deptOptions;

  renderRoles();

  const empOptions = EMP.map(e => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
  ["#attEmployee", "#leaveEmp", "#salaryEmp", "#taskEmp"].forEach(sel => {
    const el = document.querySelector(sel);
    if (el) el.innerHTML = `<option value="">-- select --</option>` + empOptions;
  });

  refreshMsgToOptions();
}

async function editDepartment(deptId) {
  if (CURRENT_ROLE !== "admin") return;
  const dept = DEPT.find(d => d.id === deptId);
  if (!dept) return;
  const newName = prompt("Edit Department:", dept.name);
  if (!newName) return;

  const updated = await api.put(`/api/departments/${deptId}`, { name: newName });
  // update employees in DB that had this dept
  const oldName = dept.name;
  dept.name = newName;
  if (ROLES[oldName]) { ROLES[newName] = ROLES[oldName]; delete ROLES[oldName]; }

  // update employee dept names in memory & DB
  for (const e of EMP) {
    if (e.department === oldName) {
      e.department = newName;
      await api.put(`/api/employees/${e._id}`, { ...e, department: newName });
    }
  }

  renderEmployees();
  renderDepartments();
}
window.editDepartment = editDepartment;

async function deleteDepartment(deptId) {
  if (CURRENT_ROLE !== "admin") return;
  const dept = DEPT.find(d => d.id === deptId);
  if (!dept || !confirm(`Delete department "${dept.name}"?`)) return;
  await api.delete(`/api/departments/${deptId}`);
  DEPT = DEPT.filter(d => d.id !== deptId);
  renderEmployees();
  renderDepartments();
}
window.deleteDepartment = deleteDepartment;

function renderRoles() {
  const deptSelect = $("#deptSelect");
  const roleList   = $("#roleList");
  if (!deptSelect || !roleList) return;

  const dept  = deptSelect.value || (DEPT[0] && DEPT[0].name) || "";
  deptSelect.value = dept;
  const roles = ROLES[dept] || [];

  roleList.innerHTML = roles.map(r => `
    <li>${escapeHtml(r)}
      <span style="float:right;">
        <button class="btn ghost admin-only" onclick="editRole('${encodeURIComponent(dept)}','${encodeURIComponent(r)}')">Edit</button>
        <button class="btn danger admin-only" onclick="deleteRole('${encodeURIComponent(dept)}','${encodeURIComponent(r)}')">Delete</button>
      </span>
    </li>
  `).join("");
}

async function editRole(encodedDept, encodedRole) {
  if (CURRENT_ROLE !== "admin") return;
  const dept = decodeURIComponent(encodedDept);
  const role = decodeURIComponent(encodedRole);
  const list = ROLES[dept] || [];
  const idx  = list.indexOf(role);
  if (idx === -1) return;
  const newName = prompt("Edit role name:", role);
  if (!newName) return;
  list[idx] = newName;
  ROLES[dept] = list;
  await api.put(`/api/roles/${encodeURIComponent(dept)}`, { roles: list });
  renderRoles();
}
window.editRole = editRole;

async function deleteRole(encodedDept, encodedRole) {
  if (CURRENT_ROLE !== "admin") return;
  const dept = decodeURIComponent(encodedDept);
  const role = decodeURIComponent(encodedRole);
  ROLES[dept] = (ROLES[dept] || []).filter(r => r !== role);
  await api.put(`/api/roles/${encodeURIComponent(dept)}`, { roles: ROLES[dept] });
  renderRoles();
}
window.deleteRole = deleteRole;

/* ADD DEPT / ROLE */
const addDeptBtn  = $("#addDeptBtn");
const deptNameInp = $("#deptName");
const addRoleBtn  = $("#addRoleBtn");
const roleNameInp = $("#roleName");
const deptSelect  = $("#deptSelect");

if (addDeptBtn && deptNameInp) {
  addDeptBtn.addEventListener("click", async () => {
    if (CURRENT_ROLE !== "admin") return;
    const name = (deptNameInp.value || "").trim();
    if (!name) return alert("Please enter department name");
    if (DEPT.find(d => d.name === name)) return alert("This department already exists");
    const doc = await api.post("/api/departments", { name });
    DEPT.push({ id: doc._id, name: doc.name });
    renderDepartments();
    deptNameInp.value = "";
  });
}

if (addRoleBtn && roleNameInp && deptSelect) {
  addRoleBtn.addEventListener("click", async () => {
    if (CURRENT_ROLE !== "admin") return;
    const dept = deptSelect.value;
    const role = (roleNameInp.value || "").trim();
    if (!dept) return alert("Please select department first");
    if (!role) return alert("Please enter role name");
    if (!ROLES[dept]) ROLES[dept] = [];
    if (ROLES[dept].includes(role)) return alert("This role already exists");
    ROLES[dept].push(role);
    await api.put(`/api/roles/${encodeURIComponent(dept)}`, { roles: ROLES[dept] });
    renderRoles();
    roleNameInp.value = "";
  });
}

/* ══════════════════════════════════════════
   ATTENDANCE
══════════════════════════════════════════ */
function renderAttendance() {
  const tbody = $("#attendanceTable");
  if (!tbody) return;

  tbody.innerHTML = ATT.map(a => {
    const canEdit = CURRENT_ROLE === "admin";
    return `
      <tr>
        <td>${escapeHtml(a.date)}</td>
        <td>${escapeHtml(a.emp)}</td>
        <td>${escapeHtml(a.status)}</td>
        <td>${escapeHtml(a.in || "")}</td>
        <td>${escapeHtml(a.out || "")}</td>
        <td>
          ${canEdit ? `
          <button class="btn ghost" onclick="editAttendance('${a._id}')">Edit</button>
          <button class="btn danger" onclick="deleteAttendance('${a._id}')">Delete</button>
          ` : ""}
        </td>
      </tr>`;
  }).join("");
}

async function editAttendance(aid) {
  if (CURRENT_ROLE !== "admin") return;
  const rec = ATT.find(x => x._id === aid);
  if (!rec) return alert("Attendance record not found");
  const newStatus = prompt("Status (Present/Absent/Half-day/Leave/Late):", rec.status || "Present");
  if (newStatus === null) return;
  const newIn  = prompt("Time In (HH:MM):", rec.in || "");
  if (newIn === null) return;
  const newOut = prompt("Time Out (HH:MM):", rec.out || "");
  if (newOut === null) return;

  const updated = await api.put(`/api/attendance/${aid}`, { status: newStatus, in: newIn, out: newOut });
  Object.assign(rec, updated);
  renderAttendance();
  renderMyTimeLog();
}
window.editAttendance = editAttendance;

async function deleteAttendance(aid) {
  if (CURRENT_ROLE !== "admin") return;
  if (!confirm("Delete this attendance?")) return;
  await api.delete(`/api/attendance/${aid}`);
  ATT = ATT.filter(a => a._id !== aid);
  renderAttendance();
  renderMyTimeLog();
}
window.deleteAttendance = deleteAttendance;

/* Admin: mark attendance */
async function pushAtt(payload) {
  const doc = await api.post("/api/attendance", payload);
  ATT.push(doc);
  renderAttendance();
  renderMyTimeLog();
}

$("#timeInBtn")?.addEventListener("click", async () => {
  if (CURRENT_ROLE !== "admin") return;
  const date = $("#attDate").value, emp = $("#attEmployee").value;
  if (!date || !emp) return alert("Select date & employee");
  await pushAtt({ date, emp, status: "Present", in: nowTime(), out: "" });
});

$("#timeOutBtn")?.addEventListener("click", async () => {
  if (CURRENT_ROLE !== "admin") return;
  const date = $("#attDate").value, emp = $("#attEmployee").value;
  if (!date || !emp) return alert("Select date & employee");
  const rec = [...ATT].reverse().find(r => r.emp === emp && r.date === date);
  if (!rec) return alert("No time-in record found");
  const updated = await api.put(`/api/attendance/${rec._id}`, { out: nowTime() });
  Object.assign(rec, updated);
  renderAttendance();
  renderMyTimeLog();
});

$("#markAbsentBtn")?.addEventListener("click", async () => {
  if (CURRENT_ROLE !== "admin") return;
  const date = $("#attDate").value, emp = $("#attEmployee").value;
  if (!date || !emp) return alert("Select date & employee");
  await pushAtt({ date, emp, status: "Absent", in: "", out: "" });
});

/* User: punch in/out */
$("#userPunchInBtn")?.addEventListener("click", async () => {
  const name = getCurrentUserName();
  if (!name) return alert("No employee profile linked to your login.");
  const today = new Date().toISOString().split("T")[0];
  await pushAtt({ date: today, emp: name, status: "Present", in: nowTime(), out: "" });
});

$("#userPunchOutBtn")?.addEventListener("click", async () => {
  const name = getCurrentUserName();
  if (!name) return alert("No employee profile linked to your login.");
  const today = new Date().toISOString().split("T")[0];
  const rec = [...ATT].reverse().find(r => r.emp === name && r.date === today && !r.out);
  if (!rec) return alert("No open Punch In found for today.");
  const updated = await api.put(`/api/attendance/${rec._id}`, { out: nowTime() });
  Object.assign(rec, updated);
  renderAttendance();
  renderMyTimeLog();
});

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function calcTotalHours(inTime, outTime) {
  if (!inTime || !outTime) return "";
  const [hIn, mIn]   = inTime.split(":").map(Number);
  const [hOut, mOut] = outTime.split(":").map(Number);
  const diff = (hOut * 60 + mOut) - (hIn * 60 + mIn);
  if (diff <= 0) return "";
  return Math.floor(diff / 60) + (diff % 60 ? "." + String(diff % 60).padStart(2, "0") : "");
}

function renderMyTimeLog() {
  const listEl = $("#myTimeLog");
  if (!listEl) return;
  const userName = getCurrentUserName();
  if (!userName) { listEl.innerHTML = `<li>No employee record linked.</li>`; return; }

  const monthVal  = $("#attMonthFilter")?.value  || "";
  const statusVal = $("#attStatusFilter")?.value || "";

  let rows = ATT.filter(a => a.emp === userName);
  if (monthVal)  rows = rows.filter(a => (a.date || "").startsWith(monthVal));
  if (statusVal) rows = rows.filter(a => a.status === statusVal);

  if (!rows.length) { listEl.innerHTML = `<li>No attendance records found.</li>`; return; }

  listEl.innerHTML = rows
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
    .map(a => {
      const total = calcTotalHours(a.in, a.out);
      return `<li>
        <strong>${escapeHtml(a.date)}</strong><br>
        In: ${escapeHtml(a.in || "-")} | Out: ${escapeHtml(a.out || "-")}<br>
        ${total ? `Total: ${total} hrs | ` : ""}Status: ${escapeHtml(a.status || "")}
      </li>`;
    }).join("");
}

/* Regularization */
const regForm = $("#regForm");
if (regForm) {
  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userName = getCurrentUserName();
    if (!userName) return alert("No employee record linked.");
    const date   = $("#regDate").value;
    const remark = $("#regRemark").value.trim();
    if (!date || !remark) return alert("Select date and add remark");
    const doc = await api.post("/api/leaves", {
      emp: userName, from: date, to: date, type: "REG", reason: remark, status: "Pending", remark: ""
    });
    LEAVE.push(doc);
    renderLeaves();
    renderLeaveBalance();
    regForm.reset();
    alert("Request sent to manager/admin.");
  });
}

/* ══════════════════════════════════════════
   LEAVES
══════════════════════════════════════════ */
function renderLeaves() {
  const tbody = $("#leaveTable");
  if (!tbody) return;

  const myName = getCurrentUserName();
  let list = CURRENT_ROLE === "admin" ? LEAVE : LEAVE.filter(l => l.emp === myName);

  if (!list.length) { tbody.innerHTML = `<tr><td colspan="7">No leave records.</td></tr>`; return; }

  tbody.innerHTML = list.map(l => `
    <tr>
      <td>${escapeHtml(l.emp)}</td>
      <td>${escapeHtml(l.from)}</td>
      <td>${escapeHtml(l.to)}</td>
      <td>${escapeHtml(l.type)}</td>
      <td>${escapeHtml(l.status)}</td>
      <td>${escapeHtml(l.remark || "")}</td>
      <td>
        ${CURRENT_ROLE === "admin" && l.status === "Pending" ? `
          <button class="btn primary" onclick="approveLeave('${l._id}')">Approve</button>
          <button class="btn danger"  onclick="declineLeave('${l._id}')">Decline</button>
        ` : escapeHtml(l.status)}
      </td>
    </tr>`).join("");
}

async function approveLeave(lid) {
  if (CURRENT_ROLE !== "admin") return;
  const req = LEAVE.find(l => l._id === lid);
  if (!req) return;
  const remark = prompt("Approver remarks (optional):", req.remark || "");
  if (remark === null) return;
  const updated = await api.put(`/api/leaves/${lid}`, { status: "Approved", remark: remark || "" });
  Object.assign(req, updated);
  renderLeaves();
  renderLeaveBalance();
}
window.approveLeave = approveLeave;

async function declineLeave(lid) {
  if (CURRENT_ROLE !== "admin") return;
  const req = LEAVE.find(l => l._id === lid);
  if (!req) return;
  const remark = prompt("Decline reason:", "");
  if (remark === null) return;
  const updated = await api.put(`/api/leaves/${lid}`, { status: "Declined", remark: remark || "" });
  Object.assign(req, updated);
  renderLeaves();
  renderLeaveBalance();
}
window.declineLeave = declineLeave;

const leaveForm = $("#leaveForm");
if (leaveForm) {
  leaveForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const userName = getCurrentUserName();
    const emp  = CURRENT_ROLE === "admin" ? $("#leaveEmp").value : (userName || "");
    const from = $("#leaveFrom").value;
    const to   = $("#leaveTo").value;
    const type = $("#leaveType").value;
    const reason     = $("#leaveReason").value.trim();
    const attachment = $("#leaveAttachment")?.value.trim() || "";
    if (!emp || !from || !to || !type) return alert("Fill all required fields");
    if (!reason) return alert("Reason is required.");

    const doc = await api.post("/api/leaves", { emp, from, to, type, reason, attachment, status: "Pending", remark: "" });
    LEAVE.push(doc);
    renderLeaves();
    renderLeaveBalance();
    leaveForm.reset();
  });
}

const LEAVE_BASE_BALANCE = { CL: 12, SL: 8, EL: 10, PL: 0 };

function renderLeaveBalance() {
  const box = $("#leaveBalance");
  if (!box) return;
  const myName = getCurrentUserName();
  if (!myName) { box.innerHTML = `<span class="muted-text">Leave balance unavailable.</span>`; return; }

  const used = { CL: 0, SL: 0, EL: 0, PL: 0 };
  LEAVE.forEach(l => {
    if (l.emp === myName && l.status === "Approved" && used[l.type] !== undefined) used[l.type]++;
  });

  box.innerHTML = Object.keys(LEAVE_BASE_BALANCE).map(t => {
    const left = Math.max(0, LEAVE_BASE_BALANCE[t] - (used[t] || 0));
    return `<span class="pill">${t}: ${left}/${LEAVE_BASE_BALANCE[t]}</span>`;
  }).join("");
}

/* ══════════════════════════════════════════
   PAYROLL
══════════════════════════════════════════ */
function renderPayslips() {
  const tbody = $("#payslipTable");
  if (!tbody) return;
  const myName = getCurrentUserName();
  let list = CURRENT_ROLE === "admin" ? PAY : PAY.filter(p => p.emp === myName);
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="7">No payslips.</td></tr>`; return; }
  tbody.innerHTML = list.map((p, i) => `
    <tr>
      <td>${escapeHtml(p.date)}</td><td>${escapeHtml(p.emp)}</td>
      <td>₹${Number(p.base).toLocaleString()}</td><td>₹${Number(p.allowance).toLocaleString()}</td>
      <td>₹${Number(p.deduction).toLocaleString()}</td><td><strong>₹${Number(p.net).toLocaleString()}</strong></td>
      <td><button class="btn pdf" onclick="downloadPayslip(${i})">⬇ PDF</button></td>
    </tr>`).join("");
}

function downloadPayslip(idx) {
  const myName = getCurrentUserName();
  const list = CURRENT_ROLE === "admin" ? PAY : PAY.filter(p => p.emp === myName);
  const p = list[idx];
  if (!p) return;
  const emp = EMP.find(e => e.name === p.emp) || {};
  const html = buildPayslipHtml(p, emp);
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

const salaryForm = $("#salaryForm");
if (salaryForm) {
  salaryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (CURRENT_ROLE !== "admin") return;
    const emp        = $("#salaryEmp").value;
    const base       = Number($("#baseSalary").value || 0);
    const allowance  = Number($("#allowance").value  || 0);
    const deduction  = Number($("#deduction").value  || 0);
    if (!emp) return alert("Select employee");
    const net = base + allowance - deduction;
    $("#netPay").textContent = "₹" + net;
    const doc = await api.post("/api/payslips", {
      date: new Date().toISOString().split("T")[0], emp, base, allowance, deduction, net
    });
    PAY.push(doc);
    renderPayslips();
  });
}

/* ══════════════════════════════════════════
   TASKS
══════════════════════════════════════════ */
let editingTaskId = null;

function renderTasks() {
  const tbody = $("#taskTable");
  if (!tbody) return;
  const myName = getCurrentUserName();
  let list = CURRENT_ROLE === "admin" ? TASK : TASK.filter(t => t.emp === myName);
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="6">No tasks.</td></tr>`; return; }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>${escapeHtml(t.title)}</td>
      <td>${escapeHtml(t.emp)}</td>
      <td>${escapeHtml(t.deadline || "")}</td>
      <td>${escapeHtml(String(t.progress || 0))}%</td>
      <td>${escapeHtml(t.status || "Open")}</td>
      <td>
        <button class="btn primary" onclick="addProgress('${t._id}')">Update</button>
        ${CURRENT_ROLE === "admin" ? `
          <button class="btn ghost"   onclick="editTask('${t._id}')">Edit</button>
          <button class="btn danger"  onclick="deleteTask('${t._id}')">Delete</button>
        ` : ""}
      </td>
    </tr>`).join("");
}

async function addProgress(tid) {
  const t = TASK.find(x => x._id === tid);
  if (!t) return;
  if (CURRENT_ROLE !== "admin" && t.emp !== getCurrentUserName()) return;
  t.progress = Math.min(100, (t.progress || 0) + 10);
  t.status   = t.progress >= 100 ? "Completed" : (t.progress > 0 ? "In Progress" : "Not Started");
  const updated = await api.put(`/api/tasks/${tid}`, { progress: t.progress, status: t.status });
  Object.assign(t, updated);
  renderTasks();
}
window.addProgress = addProgress;

async function editTask(tid) {
  if (CURRENT_ROLE !== "admin") return;
  const t = TASK.find(x => x._id === tid);
  if (!t) return alert("Task not found");
  editingTaskId = tid;
  $("#taskTitle").value    = t.title;
  $("#taskEmp").value      = t.emp;
  $("#taskDeadline").value = t.deadline;
  $("#taskProgress").value = t.progress;
  const submitBtn = document.querySelector("#taskForm button[type='submit']");
  if (submitBtn) submitBtn.textContent = "Update";
  const taskTabBtn = [...tabButtons].find(b => b.dataset.tab === "tasks");
  taskTabBtn?.click();
}
window.editTask = editTask;

async function deleteTask(tid) {
  if (CURRENT_ROLE !== "admin") return;
  if (!confirm("Delete this task?")) return;
  await api.delete(`/api/tasks/${tid}`);
  TASK = TASK.filter(x => x._id !== tid);
  renderTasks();
}
window.deleteTask = deleteTask;

const taskForm = $("#taskForm");
if (taskForm) {
  let submitBtn = taskForm.querySelector("button[type='submit']");
  if (!submitBtn) {
    submitBtn = document.createElement("button");
    submitBtn.type = "submit"; submitBtn.className = "btn primary"; submitBtn.textContent = "Save";
    taskForm.appendChild(submitBtn);
  }

  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (CURRENT_ROLE !== "admin") return;
    const title    = $("#taskTitle").value.trim();
    const emp      = $("#taskEmp").value;
    const deadline = $("#taskDeadline").value;
    const progress = Math.max(0, Math.min(100, Number($("#taskProgress").value) || 0));
    const status   = progress >= 100 ? "Completed" : (progress > 0 ? "In Progress" : "Not Started");
    if (!title) return alert("Enter task title");
    if (!emp)   return alert("Select employee");

    if (editingTaskId) {
      const t = TASK.find(x => x._id === editingTaskId);
      if (t) {
        const updated = await api.put(`/api/tasks/${editingTaskId}`, { title, emp, deadline, progress, status });
        Object.assign(t, updated);
      }
      editingTaskId = null;
    } else {
      const doc = await api.post("/api/tasks", { title, emp, deadline, progress, status });
      TASK.push(doc);
    }

    renderTasks();
    taskForm.reset();
    submitBtn.textContent = "Save";
  });
}

/* ══════════════════════════════════════════
   PROFILE (Admin — shows session data)
══════════════════════════════════════════ */
function loadMyProfile() {
  // Admin profile: show name/email from session (body data attributes)
  const nameEl  = $("#adminProfileName");
  const emailEl = $("#adminProfileEmail");
  if (nameEl)  nameEl.textContent  = document.body.dataset.name  || CURRENT_EMAIL.split("@")[0] || "Admin";
  if (emailEl) emailEl.textContent = CURRENT_EMAIL || "—";
}

/* ══════════════════════════════════════════
   NOTIFICATION BADGE
══════════════════════════════════════════ */
const MSG_SEEN_KEY = "ems_admin_msg_seen";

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

// Mark as read when Messages tab is opened
document.querySelector('.tab-btn[data-tab="messages"]')?.addEventListener("click", () => {
  localStorage.setItem(MSG_SEEN_KEY, MSG.length);
  updateMsgBadge();
});

/* ══════════════════════════════════════════
   MESSAGES
══════════════════════════════════════════ */
function refreshMsgToOptions() {
  const sel = $("#msgTo");
  if (!sel) return;
  if (CURRENT_ROLE === "admin") {
    sel.innerHTML = `<option value="ALL">All Users</option>` +
      EMP.map(e => `<option value="${escapeHtml(e.name || "")}">${escapeHtml(e.name || "")}</option>`).join("");
    sel.disabled = false;
  } else {
    sel.innerHTML = `<option value="ADMIN">Admin</option>`;
    sel.disabled = true;
  }
}

function renderMessages() {
  const listEl = $("#msgList");
  if (!listEl) return;
  const myName  = getCurrentUserName();
  const myEmail = CURRENT_EMAIL;
  let visible   = MSG;

  if (CURRENT_ROLE !== "admin") {
    visible = MSG.filter(m => {
      const fromAdmin    = m.fromRole === "admin";
      const toThisUser   = m.to === "ALL" || m.to === myName || m.to === myEmail;
      const fromThisUser = (m.fromEmail || "").toLowerCase() === myEmail;
      return (fromAdmin && toThisUser) || fromThisUser;
    });
  }

  if (!visible.length) { listEl.innerHTML = `<li>No messages yet.</li>`; return; }

  visible.sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
  listEl.innerHTML = visible.map(m => {
    const when = m.createdAt ? new Date(m.createdAt).toLocaleString() : "";
    const toLabel = m.to === "ALL" ? "All Users" : m.to === "ADMIN" ? "Admin" : m.to;
    return `<li>
      <div class="message-meta">
        <strong>${escapeHtml(m.fromName || "")}</strong> (${m.fromRole === "admin" ? "Admin" : "User"})
        ${toLabel ? ` → ${escapeHtml(toLabel)}` : ""} ${when ? `• ${escapeHtml(when)}` : ""}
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
    const toVal = $("#msgTo")?.value || (CURRENT_ROLE === "admin" ? "ALL" : "ADMIN");
    const u     = getCurrentUser();
    const doc   = await api.post("/api/messages", {
      fromRole: CURRENT_ROLE,
      fromName: (u && u.name) || (CURRENT_ROLE === "admin" ? "Admin" : "User"),
      fromEmail: CURRENT_EMAIL,
      to: toVal,
      text,
      createdAt: new Date().toISOString()
    });
    MSG.push(doc);
    if (txtEl) txtEl.value = "";
    renderMessages();
    updateMsgBadge();
    alert("Message sent.");
  });
}

/* ══════════════════════════════════════════
   ANALYTICS
══════════════════════════════════════════ */
let a1, a2, a3;

function drawCharts() {
  const c1 = $("#chartAttendance"), c2 = $("#chartDept"), c3 = $("#chartSalary");
  if (!c1 || !c2 || !c3 || typeof Chart === "undefined") return;
  if (a1) a1.destroy(); if (a2) a2.destroy(); if (a3) a3.destroy();

  if (CURRENT_ROLE === "admin") {
    const deptNames = Array.from(new Set(EMP.map(e => e.department)));
    a1 = new Chart(c1, { type: "line", data: { labels: ATT.map(a => a.date), datasets: [{ label: "Present", data: ATT.map(a => a.status === "Present" ? 1 : 0) }] } });
    a2 = new Chart(c2, { type: "bar",  data: { labels: deptNames, datasets: [{ label: "Employees", data: deptNames.map(d => EMP.filter(e => e.department === d).length) }] } });
    a3 = new Chart(c3, { type: "bar",  data: { labels: EMP.map(e => e.name), datasets: [{ label: "Salary", data: EMP.map(e => Number(e.salary || 0)) }] } });
  } else {
    const myName = getCurrentUserName();
    const myAtt  = ATT.filter(a => a.emp === myName);
    a1 = new Chart(c1, { type: "line", data: { labels: myAtt.map(a => a.date), datasets: [{ label: "Present", data: myAtt.map(a => a.status === "Present" ? 1 : 0) }] } });

    const types  = ["CL", "SL", "EL", "PL", "REG"];
    a2 = new Chart(c2, { type: "bar", data: { labels: types, datasets: [{ label: "Approved Leaves", data: types.map(t => LEAVE.filter(l => l.emp === myName && l.type === t && l.status === "Approved").length) }] } });

    const statuses = ["Not Started", "In Progress", "Completed", "On Hold"];
    const myTasks  = TASK.filter(t => t.emp === myName);
    a3 = new Chart(c3, { type: "bar", data: { labels: statuses, datasets: [{ label: "Tasks", data: statuses.map(s => myTasks.filter(t => (t.status || "Not Started") === s).length) }] } });
  }
}

/* ══════════════════════════════════════════
   EMPLOYEE MODAL
══════════════════════════════════════════ */
const empModal       = $("#empModal");
const addEmployeeBtn = $("#addEmployeeBtn");
const modalClose     = $("#modalClose");
const employeeForm   = $("#employeeForm");
const modalTitleEl   = $("#modalTitle");

function openEmpModal() {
  if (CURRENT_ROLE !== "admin") return;
  empModal.classList.add("show");
  if (modalTitleEl) modalTitleEl.textContent = "Add Employee";
  employeeForm.reset();
  $("#empId").value = "";
  $("#employeeId").value = "Auto Generated";
  // reset to first tab
  $$("#empModal .emp-tab").forEach(t => t.classList.remove("active"));
  $$("#empModal .emp-section").forEach(s => s.classList.remove("active"));
  const firstTab = $("#empModal .emp-tab");
  if (firstTab) firstTab.classList.add("active");
  const firstSec = $("#sec-basic");
  if (firstSec) firstSec.classList.add("active");
}

function closeEmpModal() {
  empModal.classList.remove("show");
  employeeForm.reset();
  $("#empId").value = "";
}

addEmployeeBtn?.addEventListener("click", openEmpModal);
modalClose?.addEventListener("click", closeEmpModal);

// Tab switching inside modal
$$("#empModal .emp-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    $$("#empModal .emp-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    $$("#empModal .emp-section").forEach(s => s.classList.remove("active"));
    const sec = $("#sec-" + tab.dataset.sec);
    if (sec) sec.classList.add("active");
  });
});

if (employeeForm) {
  employeeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (CURRENT_ROLE !== "admin") return;
    const eid   = $("#empId").value;
    const name  = $("#name").value.trim();
    const email = $("#email").value.trim();
    if (!name || !email) return alert("Name & email required");

    const payload = {
      name, email,
      gender:           $("#gender").value,
      phone:            $("#phone").value.trim(),
      dob:              $("#dob").value,
      bloodGroup:       $("#bloodGroup").value,
      maritalStatus:    $("#maritalStatus").value,
      nationality:      $("#nationality").value.trim(),
      password:         $("#empPassword").value.trim(),
      employeeCode:     $("#employeeCode").value.trim(),
      department:       $("#department").value,
      position:         $("#position").value.trim(),
      employmentType:   $("#employmentType").value,
      workLocation:     $("#workLocation").value.trim(),
      reportingManager: $("#reportingManager").value.trim(),
      dateOfJoin:       $("#joined").value,
      confirmationDate: $("#confirmationDate").value,
      employeeStatus:   $("#employeeStatus").value,
      salary:           $("#salary").value,
      qualification:    $("#qualification").value.trim(),
      university:       $("#university").value.trim(),
      passingYear:      $("#passingYear").value.trim(),
      skills:           $("#skills").value.trim(),
      certifications:   $("#certifications").value.trim(),
      prevCompany:      $("#prevCompany").value.trim(),
      prevDesignation:  $("#prevDesignation").value.trim(),
      experience:       $("#experience").value.trim(),
      resumeLink:       $("#cv").value.trim(),
      accountHolder:    $("#accountHolder").value.trim(),
      bankName:         $("#bankName").value.trim(),
      branch:           $("#branch").value.trim(),
      ifsc:             $("#ifsc").value.trim(),
      accountNumber:    $("#accountNumber").value.trim(),
      upiId:            $("#upiId").value.trim(),
    };

    const existing = EMP.find(e => e._id === eid);
    if (existing) {
      const updated = await api.put(`/api/employees/${eid}`, payload);
      Object.assign(existing, updated);
    } else {
      const doc = await api.post("/api/employees", payload);
      EMP.push(doc);
    }
    renderEmployees();
    renderDepartments();
    closeEmpModal();
  });
}

/* ══════════════════════════════════════════
   SEARCH + EXPORT
══════════════════════════════════════════ */
$("#empSearch")?.addEventListener("input", (e) => renderEmployees(e.target.value));

$("#exportCsvBtn")?.addEventListener("click", () => {
  if (CURRENT_ROLE !== "admin") return;
  if (!EMP.length) return alert("No employees to export.");
  const header = ["Name","Email","Position","Department","Joined","Salary"];
  const rows   = EMP.map(e => [e.name||"", e.email||"", e.position||"", e.department||"", e.dateOfJoin||"", e.salary||""]);
  let csv = header.map(wrapCsv).join(",") + "\n";
  rows.forEach(r => { csv += r.map(wrapCsv).join(",") + "\n"; });
  const blob = new Blob([csv], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = "employees.csv";
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
});

/* ══════════════════════════════════════════
   ROLE-BASED UI + INIT
══════════════════════════════════════════ */
async function init() {
  // Load all data from server in parallel
  [EMP, DEPT, ROLES, ATT, LEAVE, TASK, PAY, MSG] = await Promise.all([
    api.get("/api/employees"),
    api.get("/api/departments"),
    api.get("/api/roles"),
    api.get("/api/attendance"),
    api.get("/api/leaves"),
    api.get("/api/tasks"),
    api.get("/api/payslips"),
    api.get("/api/messages"),
  ]);

  renderEmployees();
  renderDepartments();
  renderAttendance();
  renderLeaves();
  renderPayslips();
  renderTasks();
  loadMyProfile();
  renderMyTimeLog();
  renderLeaveBalance();
  refreshMsgToOptions();
  renderMessages();
  updateMsgBadge();

  const roleBadge = document.getElementById("roleBadge");
  if (roleBadge) roleBadge.textContent = CURRENT_ROLE === "admin" ? "Admin" : "User";

  if (CURRENT_ROLE !== "admin") {
    $$(".admin-only").forEach(el => el.style.display = "none");
    ['.tab-btn[data-tab="employees"]', '.tab-btn[data-tab="departments"]'].forEach(sel => {
      const btn = document.querySelector(sel);
      const sec = document.getElementById(sel.match(/\["(.+)"\]/)?.[1]);
      if (btn) { btn.style.display = "none"; btn.classList.remove("active"); }
      if (sec) sec.classList.remove("active");
    });
    document.querySelectorAll("#attendance .panel")?.[0]?.style.setProperty("display", "none");
    document.querySelectorAll("#tasks .panel")?.[0]?.style.setProperty("display", "none");
    const salForm = $("#salaryForm");
    if (salForm) salForm.style.display = "none";

    const leaveEmpSel = $("#leaveEmp");
    const myName = getCurrentUserName();
    if (leaveEmpSel && myName) { leaveEmpSel.value = myName; leaveEmpSel.disabled = true; }

    const analyticsTabBtn = document.querySelector('.tab-btn[data-tab="analytics"]');
    if (analyticsTabBtn) analyticsTabBtn.textContent = "📈 My Analytics";

    const analyticsPanels = document.querySelectorAll("#analytics .panel h3");
    if (analyticsPanels[0]) analyticsPanels[0].textContent = "My Attendance";
    if (analyticsPanels[1]) analyticsPanels[1].textContent = "My Leaves";
    if (analyticsPanels[2]) analyticsPanels[2].textContent = "My Tasks";

    const firstVisible = Array.from(document.querySelectorAll(".tab-btn")).find(btn => btn.style.display !== "none");
    if (firstVisible) {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      firstVisible.classList.add("active");
      document.querySelectorAll(".tab").forEach(sec => sec.classList.remove("active"));
      const target = document.getElementById(firstVisible.dataset.tab);
      if (target) target.classList.add("active");
    }
  }

  $("#attMonthFilter")?.addEventListener("change", renderMyTimeLog);
  $("#attStatusFilter")?.addEventListener("change", renderMyTimeLog);
  $("#deptSelect")?.addEventListener("change", renderRoles);
}

init();

/* ══════════════════════════════════════════
   HELPERS
══════════════════════════════════════════ */
function wrapCsv(s) {
  if (s == null) return "";
  return `"${String(s).replace(/"/g, '""')}"`;
}

function escapeHtml(s) {
  if (!s) return "";
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}