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
          <button class="btn view" onclick="viewEmployee('${e._id}')">View</button>
          <button class="btn ghost admin-only" onclick="editEmployee('${e._id}')">Edit</button>
          <button class="btn danger admin-only" onclick="deleteEmployee('${e._id}')">Delete</button>
        </td>
      </tr>`;
  });
}

function viewEmployee(eid) {
  const emp = EMP.find(x => x._id === eid);
  if (!emp) return;

  const modal = document.getElementById("viewEmpModal");
  if (!modal) return;

  // Banner avatar + header
  const initials = (emp.name || "?").split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
  document.getElementById("vempAvatar").textContent   = initials;
  document.getElementById("vempName").textContent     = emp.name || "—";
  document.getElementById("vempPosition").textContent = (emp.position || "") + (emp.department ? " · " + emp.department : "");
  const statusBadge = document.getElementById("vempStatus");
  statusBadge.textContent = emp.employeeStatus || "Active";
  statusBadge.className = "vemp-status-badge vemp-status-" + (emp.employeeStatus || "Active").toLowerCase().replace(/\s+/g,"-");

  // Fill all fields
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || "—"; };
  set("v-employeeId",      emp.employeeId || emp.employeeCode);
  set("v-name",            emp.name);
  set("v-email",           emp.email);
  set("v-phone",           emp.phone);
  set("v-gender",          emp.gender);
  set("v-dob",             emp.dob ? String(emp.dob).slice(0,10) : "");
  set("v-bloodGroup",      emp.bloodGroup);
  set("v-maritalStatus",   emp.maritalStatus);
  set("v-nationality",     emp.nationality);
  set("v-employeeCode",    emp.employeeCode);
  set("v-department",      emp.department);
  set("v-position",        emp.position);
  set("v-employmentType",  emp.employmentType);
  set("v-workLocation",    emp.workLocation);
  set("v-reportingManager",emp.reportingManager);
  set("v-dateOfJoin",      emp.dateOfJoin ? String(emp.dateOfJoin).slice(0,10) : "");
  set("v-confirmationDate",emp.confirmationDate ? String(emp.confirmationDate).slice(0,10) : "");
  set("v-employeeStatus",  emp.employeeStatus);
  set("v-salary",          emp.salary ? "₹" + Number(emp.salary).toLocaleString("en-IN") : "");
  set("v-qualification",   emp.qualification);
  set("v-university",      emp.university);
  set("v-passingYear",     emp.passingYear);
  set("v-skills",          emp.skills);
  set("v-certifications",  emp.certifications);
  set("v-prevCompany",     emp.prevCompany);
  set("v-prevDesignation", emp.prevDesignation);
  set("v-experience",      emp.experience);
  set("v-resumeLink",      emp.resumeLink);
  set("v-accountHolder",   emp.accountHolder);
  set("v-bankName",        emp.bankName);
  set("v-branch",          emp.branch);
  set("v-ifsc",            emp.ifsc);
  set("v-accountNumber",   emp.accountNumber);
  set("v-upiId",           emp.upiId);

  // Reset to first tab
  document.querySelectorAll(".vemp-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".vemp-section").forEach(s => s.classList.remove("active"));
  document.querySelector(".vemp-tab").classList.add("active");
  document.getElementById("vsec-basic").classList.add("active");

  modal.classList.add("show");
}
window.viewEmployee = viewEmployee;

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

$("#refreshAttBtn")?.addEventListener("click", async () => {
  ATT = await api.get("/api/attendance");
  renderAttendance();
});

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

  list = [...list].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });

  if (!list.length) { tbody.innerHTML = `<tr><td colspan="7">No leave records.</td></tr>`; return; }

  const statusStyle = s => {
    if (s === "Approved") return "background:#dcfce7;color:#15803d;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;";
    if (s === "Declined") return "background:#fee2e2;color:#b91c1c;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;";
    return "background:#fef9c3;color:#92400e;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;";
  };

  tbody.innerHTML = list.map(l => `
    <tr>
      <td>${escapeHtml(l.emp)}</td>
      <td>${escapeHtml(l.from)}</td>
      <td>${escapeHtml(l.to)}</td>
      <td>${escapeHtml(l.type)}</td>
      <td><span style="${statusStyle(l.status)}">${escapeHtml(l.status)}</span></td>
      <td>${escapeHtml(l.remark || "")}</td>
      <td>
        ${l.attachment
          ? `<a href="${escapeHtml(l.attachment)}" target="_blank" style="background:#dbeafe;color:#1d4ed8;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;text-decoration:none;">📎 View Doc</a>`
          : `<span style="color:#9ca3af;font-size:12px;">—</span>`}
      </td>
      <td>
        ${CURRENT_ROLE === "admin" && l.status === "Pending" ? `
          <button class="btn primary" onclick="approveLeave('${l._id}')">Approve</button>
          <button class="btn danger"  onclick="declineLeave('${l._id}')">Decline</button>
        ` : `<span style="${statusStyle(l.status)}">${escapeHtml(l.status)}</span>`}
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
  list = [...list].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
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

/* ══════════════════════════════════════════
   PAYSLIP — Zoho-style salary slip
   Replace the existing `buildPayslipHtml` function in your JS file
   with everything below (and add the two new helper functions).
   `downloadPayslip` and `printHtml` stay exactly as they are.
══════════════════════════════════════════ */

/* Converts an amount (in ₹) to words, Indian numbering system */
function numberToWordsIndian(num) {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Zero";

  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function twoDigits(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }
  function threeDigits(n) {
    if (n < 100) return twoDigits(n);
    return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + twoDigits(n % 100) : "");
  }

  const crore    = Math.floor(num / 10000000); num %= 10000000;
  const lakh     = Math.floor(num / 100000);    num %= 100000;
  const thousand = Math.floor(num / 1000);      num %= 1000;
  const hundred  = num;

  const parts = [];
  if (crore)    parts.push(threeDigits(crore) + " Crore");
  if (lakh)     parts.push(threeDigits(lakh) + " Lakh");
  if (thousand) parts.push(threeDigits(thousand) + " Thousand");
  if (hundred)  parts.push(threeDigits(hundred));

  return parts.join(" ");
}

/* "2024-03-05" -> "March 2024"  |  already-formatted strings pass through */
function formatMonthYear(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/* "2024-03-05" -> "05/03/2024" */
function formatDDMMYYYY(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function buildPayslipHtml(p, emp) {
  const gross     = Number(p.base || 0) + Number(p.allowance || 0);
  const totalDed  = Number(p.deduction || 0);
  const net       = Number(p.net || (gross - totalDed));
  const monthYear = formatMonthYear(p.date);
  const payDate   = formatDDMMYYYY(p.date);
  const joinDate  = formatDDMMYYYY(emp.dateOfJoin);
  const amountWords = `Indian Rupee ${numberToWordsIndian(net)} Only`;

  const companyName     = emp.companyName || "EMS";
  const companyLocation = emp.companyLocation || "";
  const employeeId      = emp.employeeCode || emp.employeeId || "—";
  const pfNumber        = emp.pfNumber || "—";
  const uan             = emp.uan || "—";
  const paidDays         = p.paidDays != null ? p.paidDays : 30;
  const lopDays          = p.lopDays  != null ? p.lopDays  : 0;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Payslip - ${escapeHtml(p.emp)} - ${escapeHtml(monthYear)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #1f2430;
      margin: 0;
      padding: 32px;
      background: #fff;
    }
    .slip { max-width: 780px; margin: 0 auto; }

    /* header */
    .slip-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      padding-bottom: 20px; border-bottom: 1px solid #e5e7eb;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-mark {
      width: 44px; height: 44px; border-radius: 10px;
      background: linear-gradient(135deg,#06b6d4,#7c3aed);
      display: flex; align-items: center; justify-content: center;
      color: #fff; font-weight: 800; font-size: 18px;
    }
    .brand-text h1 { margin: 0; font-size: 20px; font-weight: 800; color: #111827; }
    .brand-text p  { margin: 2px 0 0; font-size: 13px; color: #6b7280; }
    .payslip-title { text-align: right; }
    .payslip-title span { display: block; font-size: 12px; color: #6b7280; }
    .payslip-title strong { font-size: 16px; color: #111827; }

    /* summary row */
    .summary-row { display: flex; gap: 24px; padding: 24px 0; }
    .summary-left { flex: 1.3; }
    .summary-left h3 {
      margin: 0 0 14px; font-size: 11px; letter-spacing: .06em;
      color: #6b7280; text-transform: uppercase; font-weight: 700;
    }
    .summary-grid { display: grid; grid-template-columns: 130px 1fr; row-gap: 10px; font-size: 14px; }
    .summary-grid .lbl { color: #6b7280; }
    .summary-grid .val { color: #111827; font-weight: 600; }

    .net-box {
      flex: 1; background: #f0fdf4; border: 1px solid #dcfce7; border-radius: 10px;
      padding: 18px 20px; align-self: flex-start;
    }
    .net-box .net-amount { font-size: 26px; font-weight: 800; color: #111827; border-left: 3px solid #22c55e; padding-left: 12px; }
    .net-box .net-label  { font-size: 12px; color: #6b7280; padding-left: 15px; margin-top: 2px; }
    .net-box .net-meta   { display: flex; justify-content: space-between; margin-top: 14px; padding-top: 12px; border-top: 1px dashed #d1fae5; font-size: 13px; }
    .net-box .net-meta span:first-child { color: #6b7280; }
    .net-box .net-meta strong { color: #111827; }

    /* PF / UAN row */
    .pf-row {
      display: flex; gap: 40px; font-size: 13px; padding: 14px 0;
      border-top: 1px dashed #e5e7eb; border-bottom: 1px dashed #e5e7eb; color: #374151;
    }
    .pf-row strong { color: #111827; margin-left: 6px; }

    /* earnings / deductions table */
    .pay-table-wrap { border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; margin-top: 24px; }
    table.pay-table { width: 100%; border-collapse: collapse; }
    table.pay-table th {
      background: #f5f6fb; text-align: left; font-size: 11px; letter-spacing: .04em;
      text-transform: uppercase; color: #6b7280; padding: 12px 16px; font-weight: 700;
    }
    table.pay-table th.amt, table.pay-table td.amt { text-align: right; }
    table.pay-table td { padding: 11px 16px; font-size: 14px; border-top: 1px solid #f1f2f6; color: #1f2430; }
    table.pay-table tr.totals td {
      font-weight: 800; background: #f5f6fb; border-top: 1px solid #e5e7eb;
    }

    /* net payable */
    .net-payable {
      display: flex; justify-content: space-between; align-items: center;
      border: 1px solid #e5e7eb; border-radius: 10px; padding: 18px 20px; margin-top: 20px;
    }
    .net-payable .np-label { font-weight: 800; font-size: 15px; color: #111827; }
    .net-payable .np-sub   { font-size: 12px; color: #6b7280; margin-top: 2px; }
    .net-payable .np-amount {
      background: #f0fdf4; color: #111827; font-weight: 800; font-size: 18px;
      padding: 10px 18px; border-radius: 8px;
    }

    .amount-words { text-align: right; font-size: 13px; color: #374151; margin-top: 16px; }

    .slip-footer {
      text-align: center; font-size: 12px; color: #9ca3af;
      margin-top: 28px; padding-top: 16px; border-top: 1px solid #e5e7eb;
    }

    @media print { body { padding: 0; } }
  </style></head><body>
  <div class="slip">

    <div class="slip-header">
      <div class="brand">
        <div class="brand-mark">${escapeHtml(companyName.slice(0,2).toUpperCase())}</div>
        <div class="brand-text">
          <h1>${escapeHtml(companyName)}</h1>
          ${companyLocation ? `<p>${escapeHtml(companyLocation)}</p>` : ""}
        </div>
      </div>
      <div class="payslip-title">
        <span>Payslip For the Month</span>
        <strong>${escapeHtml(monthYear)}</strong>
      </div>
    </div>

    <div class="summary-row">
      <div class="summary-left">
        <h3>Employee Summary</h3>
        <div class="summary-grid">
          <span class="lbl">Employee Name</span><span class="val">${escapeHtml(p.emp)}</span>
          <span class="lbl">Designation</span><span class="val">${escapeHtml(emp.position || "—")}</span>
          <span class="lbl">Employee ID</span><span class="val">${escapeHtml(String(employeeId))}</span>
          <span class="lbl">Date of Joining</span><span class="val">${escapeHtml(joinDate)}</span>
          <span class="lbl">Pay Period</span><span class="val">${escapeHtml(monthYear)}</span>
          <span class="lbl">Pay Date</span><span class="val">${escapeHtml(payDate)}</span>
        </div>
      </div>

      <div class="net-box">
        <div class="net-amount">₹${net.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
        <div class="net-label">Employee Net Pay</div>
        <div class="net-meta">
          <span>Paid Days<br><strong style="font-size:14px">${escapeHtml(String(paidDays))}</strong></span>
          <span>LOP Days<br><strong style="font-size:14px">${escapeHtml(String(lopDays))}</strong></span>
        </div>
      </div>
    </div>

    <div class="pf-row">
      <div>PF A/C Number<strong>${escapeHtml(pfNumber)}</strong></div>
      <div>UAN<strong>${escapeHtml(uan)}</strong></div>
    </div>

    <div class="pay-table-wrap">
      <table class="pay-table">
        <thead>
          <tr>
            <th>Earnings</th><th class="amt">Amount</th>
            <th>Deductions</th><th class="amt">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Basic</td><td class="amt">₹${Number(p.base || 0).toLocaleString("en-IN")}</td>
            <td>Deductions</td><td class="amt">₹${totalDed.toLocaleString("en-IN")}</td>
          </tr>
          <tr>
            <td>Allowance</td><td class="amt">₹${Number(p.allowance || 0).toLocaleString("en-IN")}</td>
            <td></td><td></td>
          </tr>
          <tr class="totals">
            <td>Gross Earnings</td><td class="amt">₹${gross.toLocaleString("en-IN")}</td>
            <td>Total Deductions</td><td class="amt">₹${totalDed.toLocaleString("en-IN")}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="net-payable">
      <div>
        <div class="np-label">Total Net Payable</div>
        <div class="np-sub">Gross Earnings − Total Deductions</div>
      </div>
      <div class="np-amount">₹${net.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
    </div>

    <div class="amount-words">Amount In Words : ${escapeHtml(amountWords)}</div>

    <div class="slip-footer">
      -- This document has been automatically generated by ${escapeHtml(companyName)}; therefore, a signature is not required. --
    </div>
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
    const doc = await api.post("/api/payslips", {
      date: new Date().toISOString().split("T")[0], emp, base, allowance, deduction, net
    });
    PAY.push(doc);
    renderPayslips();
    // auto-open payslip PDF
    const empObj = EMP.find(e => e.name === emp) || {};
    printHtml(buildPayslipHtml(doc, empObj));
    salaryForm.reset();
  });
}

/* ══════════════════════════════════════════
   TASKS
══════════════════════════════════════════ */
let editingTaskId = null;

function renderTasks() {
  const board = $("#taskBoardList");
  const tbody = $("#taskTable");
  if (!board && !tbody) return;
  const myName = getCurrentUserName();
  let list = CURRENT_ROLE === "admin" ? TASK : TASK.filter(t => t.emp === myName);
  list = [...list].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });

  const emptyMarkup = '<div class="task-empty">No tasks assigned yet.</div>';
  if (!list.length) {
    if (board) board.innerHTML = emptyMarkup;
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">No tasks.</td></tr>`;
    return;
  }

  const taskCards = list.map(t => {
    const progress = Number(t.progress || 0);
    const status = t.status || (progress >= 100 ? "Completed" : (progress > 0 ? "In Progress" : "Not Started"));
    const statusClass = progress >= 100 ? "completed" : (progress > 0 ? "in-progress" : "not-started");
    return `
      <article class="task-card">
        <div class="task-card-header">
          <div>
            <h4>${escapeHtml(t.title)}</h4>
            <p class="task-card-meta">Assigned to ${escapeHtml(t.emp || "—")}</p>
          </div>
          <span class="task-status-pill ${statusClass}">${escapeHtml(status)}</span>
        </div>
        <div class="task-card-body">
          <div class="task-detail">
            <span>Deadline</span>
            <strong>${escapeHtml(t.deadline || "—")}</strong>
          </div>
          <div class="task-detail">
            <span>Progress</span>
            <strong>${escapeHtml(String(progress))}%</strong>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn primary btn-sm" onclick="addProgress('${t._id}')">Update</button>
          ${CURRENT_ROLE === "admin" ? `
            <button class="btn ghost btn-sm" onclick="editTask('${t._id}')">Edit</button>
            <button class="btn danger btn-sm" onclick="deleteTask('${t._id}')">Delete</button>
          ` : ""}
        </div>
      </article>`;
  }).join("");

  if (board) board.innerHTML = taskCards;
  if (tbody) tbody.innerHTML = list.map(t => `
    <tr>
      <td>${escapeHtml(t.title)}</td>
      <td>${escapeHtml(t.emp)}</td>
      <td>${escapeHtml(t.deadline || "")}</td>
      <td>${escapeHtml(String(t.progress || 0))}%</td>
      <td>${escapeHtml(t.status || "Open")}</td>
      <td>
        <button class="btn primary btn-sm" onclick="addProgress('${t._id}')">Update</button>
        ${CURRENT_ROLE === "admin" ? `
          <button class="btn ghost btn-sm" onclick="editTask('${t._id}')">Edit</button>
          <button class="btn danger btn-sm" onclick="deleteTask('${t._id}')">Delete</button>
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
  const name  = document.body.dataset.name  || CURRENT_EMAIL.split("@")[0] || "Admin";
  const nameEl  = $("#adminProfileName");
  const emailEl = $("#adminProfileEmail");
  const avatarEl = $("#adminAvatarCircle");
  if (nameEl)  nameEl.textContent  = name;
  if (emailEl) emailEl.textContent = CURRENT_EMAIL || "—";
  if (avatarEl) avatarEl.textContent = name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
}

/* ══════════════════════════════════════════
   NOTIFICATION BADGE
══════════════════════════════════════════ */
const MSG_SEEN_KEY = "ems_admin_msg_seen";

function getVisibleMessages() {
  if (CURRENT_ROLE === "admin") return MSG.slice();
  const myName  = getCurrentUserName();
  const myEmail = CURRENT_EMAIL;
  return MSG.filter(m => {
    const fromAdmin    = m.fromRole === "admin";
    const toThisUser   = m.to === "ALL" || m.to === myName || m.to === myEmail;
    const fromThisUser = (m.fromEmail || "").toLowerCase() === myEmail;
    return (fromAdmin && toThisUser) || fromThisUser;
  });
}

function isOwnMessage(m) {
  return (m.fromEmail || "").toLowerCase() === CURRENT_EMAIL;
}

function updateMsgBadge() {
  const badge = $("#msgBadge");
  if (!badge) return;
  const seen   = parseInt(localStorage.getItem(MSG_SEEN_KEY) || "0", 10);
  const visible = getVisibleMessages().filter(m => !isOwnMessage(m));
  const unread = Math.max(0, visible.length - seen);
  if (unread > 0) {
    badge.textContent = unread > 99 ? "99+" : unread;
    badge.style.display = "inline-flex";
  } else {
    badge.style.display = "none";
  }
}

function notifyNewMessages() {
  const prev = localStorage.getItem(MSG_SEEN_KEY);
  const visible = getVisibleMessages().filter(m => !isOwnMessage(m));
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

// Mark as read when Messages tab is opened
document.querySelector('.tab-btn[data-tab="messages"]')?.addEventListener("click", () => {
  const visible = getVisibleMessages().filter(m => !isOwnMessage(m));
  localStorage.setItem(MSG_SEEN_KEY, visible.length);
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

  visible = [...visible].sort((a, b) => {
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bTime - aTime;
  });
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

// View modal close + tab switching
document.getElementById("viewEmpClose")?.addEventListener("click", () => {
  document.getElementById("viewEmpModal")?.classList.remove("show");
});
document.querySelectorAll(".vemp-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".vemp-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".vemp-section").forEach(s => s.classList.remove("active"));
    const sec = document.getElementById("vsec-" + tab.dataset.vsec);
    if (sec) sec.classList.add("active");
  });
});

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
  notifyNewMessages();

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