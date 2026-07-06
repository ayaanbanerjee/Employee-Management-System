const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
  // ── Basic Information ──
  employeeId:      { type: String, unique: true, sparse: true },
  name:            String,
  gender:          String,
  phone:           String,
  dob:             String,
  bloodGroup:      String,
  maritalStatus:   String,
  nationality:     String,

  // ── Employment Information ──
  employeeCode:    String,
  department:      String,
  position:        String,   // designation
  employmentType:  String,
  workLocation:    String,
  reportingManager:String,
  dateOfJoin:      String,
  confirmationDate:String,
  employeeStatus:  { type: String, default: "Active" },

  // ── Professional Information ──
  qualification:   String,
  university:      String,
  passingYear:     String,
  skills:          String,
  certifications:  String,
  prevCompany:     String,
  prevDesignation: String,
  experience:      String,
  resumeLink:      String,

  // ── Bank Details ──
  accountHolder:   String,
  bankName:        String,
  branch:          String,
  ifsc:            String,
  accountNumber:   String,
  upiId:           String,

  // ── Auth / misc ──
  email:           String,
  password:        String,
  salary:          Number,
  address:         String,
  image:           String,
});

module.exports = mongoose.model("user", userSchema);
