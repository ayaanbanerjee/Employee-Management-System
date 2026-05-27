// const express = require('express');
// const session = require('express-session'); 
// const app = express();
// const userModel = require("./models/user");
// const adminModel = require("./models/admin");
// const path = require("path");

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname, 'public'), {
//   index: false  
// }));
// app.use(express.static(path.join(__dirname, 'public'), { index: false }));
// app.set("view engine", "ejs");

// app.use(session({
//   secret: "ems_secret_key",   // change this in production
//   resave: false,
//   saveUninitialized: false
// }));

// // Middleware to protect dashboard routes
// function requireAdmin(req, res, next) {
//   if (!req.session.admin) return res.redirect('/');
//   next();
// }

// app.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "landing.html"));
// });

// app.get('/login', (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "login.html"));
// });

// app.get('/dashboard', requireAdmin, (req, res) => {
//   res.render("adminDashboard", { admin: req.session.admin });
// });

// app.post('/login', async (req, res) => {
//   const { role, email, password } = req.body;

//   if (role === "admin") {
//     // ⚠️ IMPORTANT: Never store plain-text passwords in DB.
//     // Use bcrypt.compare() instead. This matches your current setup for now.
//     const adminData = await adminModel.findOne({ email, password });

//     if (adminData) {
//       req.session.admin = {
//         id: adminData._id,
//         email: adminData.email,
//         name: adminData.name || "Admin"   // store name if your model has it
//       };
//       res.redirect('/dashboard');
//     } else {
//       res.send("Invalid credentials");
//     }
//   } else {
//     res.send("Invalid role selected");
//   }
// });

// app.post('/createEmp' , async function(req, res){

//   let {image , name , email , position , dateOfJoin, salary, resumeLink } = req.body
//   const newEmployee = await userModel.create({
//     image, 
//     name , 
//     email , 
//     position , 
//     dateOfJoin,
//     salary,
//     resumeLink
//   })

//   res.send(newEmployee)
// } )


// app.get('/logout', (req, res) => {
//   req.session.destroy();
//   res.redirect('/');
// });

// app.listen(3000);


// %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%


const express = require('express');
const session = require('express-session');
const app = express();
const userModel = require("./models/user");
const adminModel = require("./models/admin");
const path = require("path");
const mongoose = require("mongoose");

// mongoose.connect("mongodb+srv://banerjeeayan444_db_user:8a6o4Mcn4CURsnDj@cluster999.d2xy0iv.mongodb.net/?appName=Cluster999");

mongoose.connect("mongodb://127.0.0.1:27017/emsDatabase").then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ DB Error:", err));
/* ── DB MODELS ── */
const deptSchema  = new mongoose.Schema({ name: String });
const attSchema   = new mongoose.Schema({ date: String, emp: String, status: String, in: String, out: String });
const leaveSchema = new mongoose.Schema({ emp: String, from: String, to: String, type: String, reason: String, attachment: String, status: { type: String, default: "Pending" }, remark: String });
const taskSchema  = new mongoose.Schema({ title: String, emp: String, deadline: String, progress: { type: Number, default: 0 }, status: { type: String, default: "Not Started" } });
const paySchema   = new mongoose.Schema({ date: String, emp: String, base: Number, allowance: Number, deduction: Number, net: Number });
const msgSchema   = new mongoose.Schema({ fromRole: String, fromName: String, fromEmail: String, to: String, text: String, createdAt: String });
const roleSchema  = new mongoose.Schema({ dept: String, roles: [String] });

const Dept  = mongoose.model("dept",       deptSchema);
const Att   = mongoose.model("attendance", attSchema);
const Leave = mongoose.model("leave",      leaveSchema);
const Task  = mongoose.model("task",       taskSchema);
const Pay   = mongoose.model("payslip",    paySchema);
const Msg   = mongoose.model("message",    msgSchema);
const Role  = mongoose.model("role",       roleSchema);

mongoose.connect("mongodb://127.0.0.1:27017/emsDatabase")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ DB Error:", err));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.set("view engine", "ejs");

app.use(session({
  secret: "ems_secret_key",
  resave: false,
  saveUninitialized: false
}));

/* ── MIDDLEWARE ── */
function requireAdmin(req, res, next) {
  if (!req.session.admin) return res.status(401).json({ error: "Unauthorized" });
  next();
}

function requireUser(req, res, next) {
  if (!req.session.user) return res.redirect('/');
  next();
}

/* ══════════════════════════════════════════
   AUTH ROUTES
══════════════════════════════════════════ */
app.get('/', (req, res) => res.sendFile(path.join(__dirname, "public", "landing.html")));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, "public", "login.html")));

app.get('/dashboard', requireAdmin, (req, res) => {
  res.render("adminDashboard", { admin: req.session.admin });
});

app.get('/user-dashboard', requireUser, (req, res) => {
  res.render("userDashboard", { user: req.session.user });
});

app.post('/login', async (req, res) => {
  const { role, email, password } = req.body;

  if (role === "admin") {
    const adminData = await adminModel.findOne({ email, password });
    if (adminData) {
      req.session.admin = { id: adminData._id, email: adminData.email, name: adminData.name || "Admin" };
      return res.redirect('/dashboard');
    }
    return res.send("Invalid credentials");
  }

  if (role === "user") {
    const userData = await userModel.findOne({ email, password });
    if (userData) {
      req.session.user = { id: userData._id, email: userData.email, name: userData.name };
      return res.redirect('/user-dashboard');
    }
    return res.send("Invalid credentials");
  }

  res.send("Invalid role selected");
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

/* ══════════════════════════════════════════
   USER API ROUTES  /api/user/*
══════════════════════════════════════════ */
app.get('/api/user/me', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id).lean();
  res.json(user);
});

app.get('/api/user/attendance', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id);
  res.json(await Att.find({ emp: user.name }).lean());
});

app.get('/api/user/leaves', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id);
  res.json(await Leave.find({ emp: user.name }).lean());
});

app.get('/api/user/tasks', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id);
  res.json(await Task.find({ emp: user.name }).lean());
});

app.get('/api/user/payslips', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id);
  res.json(await Pay.find({ emp: user.name }).lean());
});

app.get('/api/user/messages', requireUser, async (req, res) => {
  const user = await userModel.findById(req.session.user.id);
  res.json(await Msg.find({ $or: [{ to: "ALL" }, { to: user.name }, { fromEmail: user.email }] }).lean());
});

app.post('/api/user/leaves', requireUser, async (req, res) => {
  res.json(await Leave.create(req.body));
});

app.post('/api/user/attendance', requireUser, async (req, res) => {
  res.json(await Att.create(req.body));
});

app.post('/api/user/messages', requireUser, async (req, res) => {
  res.json(await Msg.create(req.body));
});

app.put('/api/user/attendance/:id', requireUser, async (req, res) => {
  res.json(await Att.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

app.put('/api/user/tasks/:id', requireUser, async (req, res) => {
  res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

app.put('/api/user/me', requireUser, async (req, res) => {
  res.json(await userModel.findByIdAndUpdate(req.session.user.id, req.body, { new: true }));
});

/* ══════════════════════════════════════════
   EMPLOYEES  /api/employees
══════════════════════════════════════════ */
app.get('/api/employees', requireAdmin, async (req, res) => {
  res.json(await userModel.find().lean());
});

app.post('/api/employees', requireAdmin, async (req, res) => {
  const { name, email, position, department, joined, salary, photo, cv, phone, address, password } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name & email required" });
  const emp = await userModel.create({ name, email, position, department, dateOfJoin: joined, salary, image: photo, resumeLink: cv, phone, address, password });
  res.json(emp);
});

app.put('/api/employees/:id', requireAdmin, async (req, res) => {
  const { name, email, position, department, joined, salary, photo, cv, phone, address, password } = req.body;
  const emp = await userModel.findByIdAndUpdate(req.params.id, {
    name, email, position, department, dateOfJoin: joined, salary, image: photo, resumeLink: cv, phone, address, password
  }, { new: true });
  res.json(emp);
});

app.delete('/api/employees/:id', requireAdmin, async (req, res) => {
  await userModel.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ══════════════════════════════════════════
   DEPARTMENTS  /api/departments
══════════════════════════════════════════ */
app.get('/api/departments', requireAdmin, async (req, res) => {
  const docs = await Dept.find().lean();
  res.json(docs.map(d => ({ id: d._id, name: d.name })));
});

app.post('/api/departments', requireAdmin, async (req, res) => {
  res.json(await Dept.create({ name: req.body.name }));
});

app.put('/api/departments/:id', requireAdmin, async (req, res) => {
  res.json(await Dept.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true }));
});

app.delete('/api/departments/:id', requireAdmin, async (req, res) => {
  await Dept.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ══════════════════════════════════════════
   ROLES  /api/roles
══════════════════════════════════════════ */
app.get('/api/roles', requireAdmin, async (req, res) => {
  const docs = await Role.find().lean();
  const map = {};
  docs.forEach(d => { map[d.dept] = d.roles; });
  res.json(map);
});

app.put('/api/roles/:dept', requireAdmin, async (req, res) => {
  res.json(await Role.findOneAndUpdate({ dept: req.params.dept }, { roles: req.body.roles }, { upsert: true, new: true }));
});

/* ══════════════════════════════════════════
   ATTENDANCE  /api/attendance
══════════════════════════════════════════ */
app.get('/api/attendance',     requireAdmin, async (req, res) => { res.json(await Att.find().lean()); });
app.post('/api/attendance',    requireAdmin, async (req, res) => { res.json(await Att.create(req.body)); });
app.put('/api/attendance/:id', requireAdmin, async (req, res) => { res.json(await Att.findByIdAndUpdate(req.params.id, req.body, { new: true })); });
app.delete('/api/attendance/:id', requireAdmin, async (req, res) => { await Att.findByIdAndDelete(req.params.id); res.json({ success: true }); });

/* ══════════════════════════════════════════
   LEAVES  /api/leaves
══════════════════════════════════════════ */
app.get('/api/leaves',     requireAdmin, async (req, res) => { res.json(await Leave.find().lean()); });
app.post('/api/leaves',    requireAdmin, async (req, res) => { res.json(await Leave.create(req.body)); });
app.put('/api/leaves/:id', requireAdmin, async (req, res) => { res.json(await Leave.findByIdAndUpdate(req.params.id, req.body, { new: true })); });

/* ══════════════════════════════════════════
   TASKS  /api/tasks
══════════════════════════════════════════ */
app.get('/api/tasks',     requireAdmin, async (req, res) => { res.json(await Task.find().lean()); });
app.post('/api/tasks',    requireAdmin, async (req, res) => { res.json(await Task.create(req.body)); });
app.put('/api/tasks/:id', requireAdmin, async (req, res) => { res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })); });
app.delete('/api/tasks/:id', requireAdmin, async (req, res) => { await Task.findByIdAndDelete(req.params.id); res.json({ success: true }); });

/* ══════════════════════════════════════════
   PAYSLIPS  /api/payslips
══════════════════════════════════════════ */
app.get('/api/payslips',  requireAdmin, async (req, res) => { res.json(await Pay.find().lean()); });
app.post('/api/payslips', requireAdmin, async (req, res) => { res.json(await Pay.create(req.body)); });

/* ══════════════════════════════════════════
   MESSAGES  /api/messages
══════════════════════════════════════════ */
app.get('/api/messages',  requireAdmin, async (req, res) => { res.json(await Msg.find().lean()); });
app.post('/api/messages', requireAdmin, async (req, res) => { res.json(await Msg.create(req.body)); });

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));