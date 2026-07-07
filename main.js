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
const nodemailer = require('nodemailer');
const multer = require('multer');
const app = express();
const userModel = require("./models/user");
const adminModel = require("./models/admin");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

require('dotenv').config();

// ✅ Single connection using environment variable
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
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

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.set("view engine", "ejs");

// multer — save leave docs to /public/uploads/leaves/
const uploadsDir = path.join(__dirname, 'public', 'uploads', 'leaves');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename:    (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.use(session({
  secret: process.env.SESSION_SECRET || "ems_secret_key",
  resave: false,
  saveUninitialized: false
}));

/* ── MIDDLEWARE ── */
function requireAdmin(req, res, next) {
  if (!req.session.admin) return res.redirect('/login');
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
  const { role, email, password, agree } = req.body;

  if (agree !== "yes") return res.redirect('/login?error=agree');

  if (role === "admin") {
    const adminData = await adminModel.findOne({ email, password });
    if (adminData) {
      req.session.admin = { id: adminData._id, email: adminData.email, name: adminData.name || "Admin" };
      return res.redirect('/dashboard');
    }
    return res.redirect('/login?error=invalid');
  }

  if (role === "user") {
    const userData = await userModel.findOne({ email, password });
    if (userData) {
      req.session.user = { id: userData._id, email: userData.email, name: userData.name };
      return res.redirect('/user-dashboard');
    }
    return res.redirect('/login?error=invalid');
  }

  res.redirect('/login?error=invalid');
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

app.post('/api/user/leaves', requireUser, upload.single('attachment'), async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.attachment = '/uploads/leaves/' + req.file.filename;
  res.json(await Leave.create(data));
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
  if (!req.body.name || !req.body.email) return res.status(400).json({ error: "Name & email required" });
  // auto-generate employeeId
  const count = await userModel.countDocuments();
  req.body.employeeId = req.body.employeeId || `EMP${String(count + 1).padStart(4, '0')}`;
  const emp = await userModel.create(req.body);
  res.json(emp);
});

app.put('/api/employees/:id', requireAdmin, async (req, res) => {
  const emp = await userModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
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
app.get('/api/attendance',        requireAdmin, async (req, res) => { res.json(await Att.find().lean()); });
app.post('/api/attendance',       requireAdmin, async (req, res) => { res.json(await Att.create(req.body)); });
app.put('/api/attendance/:id',    requireAdmin, async (req, res) => { res.json(await Att.findByIdAndUpdate(req.params.id, req.body, { new: true })); });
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
app.get('/api/tasks',        requireAdmin, async (req, res) => { res.json(await Task.find().lean()); });
app.post('/api/tasks',       requireAdmin, async (req, res) => { res.json(await Task.create(req.body)); });
app.put('/api/tasks/:id',    requireAdmin, async (req, res) => { res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })); });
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

/* ══════════════════════════════════════════
   CONTACT / GET STARTED FORM  /contact
══════════════════════════════════════════ */
app.post('/contact', async (req, res) => {
  const { name, email, phone, company, sector } = req.body;
  if (!name || !email || !phone || !company || !sector)
    return res.json({ ok: false, error: 'All fields are required.' });

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    await transporter.sendMail({
      from: `"EMS Enquiry" <${process.env.MAIL_USER}>`,
      to: 'banerjeeayan444@gmail.com',
      subject: `New EMS Enquiry from ${name} — ${company}`,
      html: `
        <h2 style="color:#3b82f6">New Get Started Enquiry</h2>
        <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
          <tr><td style="padding:6px 16px 6px 0;color:#64748b"><b>Name</b></td><td>${name}</td></tr>
          <tr><td style="padding:6px 16px 6px 0;color:#64748b"><b>Email</b></td><td>${email}</td></tr>
          <tr><td style="padding:6px 16px 6px 0;color:#64748b"><b>Phone</b></td><td>${phone}</td></tr>
          <tr><td style="padding:6px 16px 6px 0;color:#64748b"><b>Company</b></td><td>${company}</td></tr>
          <tr><td style="padding:6px 16px 6px 0;color:#64748b"><b>Sector</b></td><td>${sector}</td></tr>
        </table>
      `
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Mail error:', err.message);
    res.json({ ok: false, error: 'Failed to send email. Please try again.' });
  }
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));