require('dotenv').config();
const mongoose = require('mongoose');
const userModel = require('./models/user');

const employees = [
  {
    name: "Priya Sharma", gender: "Female", phone: "9876543210", dob: "1995-03-12",
    bloodGroup: "B+", maritalStatus: "Single", nationality: "Indian",
    employeeCode: "EC001", department: "Engineering", position: "Software Engineer",
    employmentType: "Full-Time", workLocation: "Mumbai", reportingManager: "Ayan Banerjee",
    dateOfJoin: "2022-01-10", confirmationDate: "2022-07-10", employeeStatus: "Active",
    qualification: "B.Tech", university: "Mumbai University", passingYear: "2017",
    skills: "React, Node.js, MongoDB", certifications: "AWS Certified Developer",
    prevCompany: "Infosys", prevDesignation: "Junior Developer", experience: "3 years",
    email: "priya.sharma@ems.com", password: "Priya@123", salary: 75000,
    address: "12, Andheri West, Mumbai",
    bankName: "HDFC Bank", branch: "Andheri", ifsc: "HDFC0001234",
    accountNumber: "50100123456789", accountHolder: "Priya Sharma", upiId: "priya@hdfc"
  },
  {
    name: "Rohan Mehta", gender: "Male", phone: "9123456780", dob: "1993-07-25",
    bloodGroup: "O+", maritalStatus: "Married", nationality: "Indian",
    employeeCode: "EC002", department: "HR", position: "HR Manager",
    employmentType: "Full-Time", workLocation: "Delhi", reportingManager: "Ayan Banerjee",
    dateOfJoin: "2021-06-01", confirmationDate: "2021-12-01", employeeStatus: "Active",
    qualification: "MBA (HR)", university: "Delhi University", passingYear: "2016",
    skills: "Recruitment, Payroll, Compliance", certifications: "SHRM-CP",
    prevCompany: "Wipro", prevDesignation: "HR Executive", experience: "5 years",
    email: "rohan.mehta@ems.com", password: "Rohan@123", salary: 85000,
    address: "45, Lajpat Nagar, New Delhi",
    bankName: "SBI", branch: "Lajpat Nagar", ifsc: "SBIN0005678",
    accountNumber: "32109876543210", accountHolder: "Rohan Mehta", upiId: "rohan@sbi"
  },
  {
    name: "Sneha Patil", gender: "Female", phone: "9988776655", dob: "1997-11-08",
    bloodGroup: "A+", maritalStatus: "Single", nationality: "Indian",
    employeeCode: "EC003", department: "Finance", position: "Financial Analyst",
    employmentType: "Full-Time", workLocation: "Pune", reportingManager: "Rohan Mehta",
    dateOfJoin: "2023-02-15", confirmationDate: "2023-08-15", employeeStatus: "Active",
    qualification: "B.Com, CA Inter", university: "Pune University", passingYear: "2019",
    skills: "Tally, Excel, Financial Modelling", certifications: "CA Inter",
    prevCompany: "Deloitte", prevDesignation: "Accounts Executive", experience: "2 years",
    email: "sneha.patil@ems.com", password: "Sneha@123", salary: 65000,
    address: "78, Kothrud, Pune",
    bankName: "ICICI Bank", branch: "Kothrud", ifsc: "ICIC0002345",
    accountNumber: "123456789012", accountHolder: "Sneha Patil", upiId: "sneha@icici"
  },
  {
    name: "Arjun Nair", gender: "Male", phone: "9871234560", dob: "1990-05-30",
    bloodGroup: "AB+", maritalStatus: "Married", nationality: "Indian",
    employeeCode: "EC004", department: "Engineering", position: "Senior Developer",
    employmentType: "Full-Time", workLocation: "Bangalore", reportingManager: "Ayan Banerjee",
    dateOfJoin: "2020-09-01", confirmationDate: "2021-03-01", employeeStatus: "Active",
    qualification: "B.E. Computer Science", university: "VTU", passingYear: "2013",
    skills: "Java, Spring Boot, Microservices, Docker", certifications: "Oracle Java SE 11",
    prevCompany: "TCS", prevDesignation: "Software Developer", experience: "7 years",
    email: "arjun.nair@ems.com", password: "Arjun@123", salary: 110000,
    address: "22, Koramangala, Bangalore",
    bankName: "Axis Bank", branch: "Koramangala", ifsc: "UTIB0003456",
    accountNumber: "9876543210123", accountHolder: "Arjun Nair", upiId: "arjun@axis"
  },
  {
    name: "Kavya Reddy", gender: "Female", phone: "9765432109", dob: "1996-09-14",
    bloodGroup: "O-", maritalStatus: "Single", nationality: "Indian",
    employeeCode: "EC005", department: "Marketing", position: "Marketing Executive",
    employmentType: "Full-Time", workLocation: "Hyderabad", reportingManager: "Rohan Mehta",
    dateOfJoin: "2022-11-01", confirmationDate: "2023-05-01", employeeStatus: "Active",
    qualification: "MBA (Marketing)", university: "Osmania University", passingYear: "2020",
    skills: "SEO, Google Ads, Content Marketing", certifications: "Google Analytics",
    prevCompany: "HCL", prevDesignation: "Marketing Intern", experience: "2 years",
    email: "kavya.reddy@ems.com", password: "Kavya@123", salary: 60000,
    address: "5, Banjara Hills, Hyderabad",
    bankName: "Kotak Mahindra", branch: "Banjara Hills", ifsc: "KKBK0004567",
    accountNumber: "1234567890123", accountHolder: "Kavya Reddy", upiId: "kavya@kotak"
  },
  {
    name: "Vikram Singh", gender: "Male", phone: "9654321098", dob: "1988-12-20",
    bloodGroup: "B-", maritalStatus: "Married", nationality: "Indian",
    employeeCode: "EC006", department: "Operations", position: "Operations Manager",
    employmentType: "Full-Time", workLocation: "Chennai", reportingManager: "Ayan Banerjee",
    dateOfJoin: "2019-04-15", confirmationDate: "2019-10-15", employeeStatus: "Active",
    qualification: "B.Tech (Mechanical)", university: "Anna University", passingYear: "2011",
    skills: "Supply Chain, Logistics, ERP", certifications: "Six Sigma Green Belt",
    prevCompany: "Mahindra", prevDesignation: "Operations Executive", experience: "9 years",
    email: "vikram.singh@ems.com", password: "Vikram@123", salary: 95000,
    address: "33, T. Nagar, Chennai",
    bankName: "Bank of Baroda", branch: "T. Nagar", ifsc: "BARB0005678",
    accountNumber: "2345678901234", accountHolder: "Vikram Singh", upiId: "vikram@bob"
  },
  {
    name: "Ananya Das", gender: "Female", phone: "9543210987", dob: "1999-02-18",
    bloodGroup: "A-", maritalStatus: "Single", nationality: "Indian",
    employeeCode: "EC007", department: "Engineering", position: "UI/UX Designer",
    employmentType: "Full-Time", workLocation: "Kolkata", reportingManager: "Arjun Nair",
    dateOfJoin: "2023-07-01", confirmationDate: "2024-01-01", employeeStatus: "Active",
    qualification: "B.Des", university: "Jadavpur University", passingYear: "2021",
    skills: "Figma, Adobe XD, Sketch, CSS", certifications: "Google UX Design Certificate",
    prevCompany: "Freshworks", prevDesignation: "Design Intern", experience: "1 year",
    email: "ananya.das@ems.com", password: "Ananya@123", salary: 55000,
    address: "10, Salt Lake, Kolkata",
    bankName: "UCO Bank", branch: "Salt Lake", ifsc: "UCBA0006789",
    accountNumber: "3456789012345", accountHolder: "Ananya Das", upiId: "ananya@uco"
  },
  {
    name: "Karan Joshi", gender: "Male", phone: "9432109876", dob: "1994-06-05",
    bloodGroup: "O+", maritalStatus: "Single", nationality: "Indian",
    employeeCode: "EC008", department: "Sales", position: "Sales Executive",
    employmentType: "Full-Time", workLocation: "Ahmedabad", reportingManager: "Vikram Singh",
    dateOfJoin: "2021-03-20", confirmationDate: "2021-09-20", employeeStatus: "Active",
    qualification: "BBA", university: "Gujarat University", passingYear: "2016",
    skills: "CRM, Lead Generation, Negotiation", certifications: "Salesforce Admin",
    prevCompany: "Reliance", prevDesignation: "Sales Associate", experience: "4 years",
    email: "karan.joshi@ems.com", password: "Karan@123", salary: 58000,
    address: "67, Navrangpura, Ahmedabad",
    bankName: "Punjab National Bank", branch: "Navrangpura", ifsc: "PUNB0007890",
    accountNumber: "4567890123456", accountHolder: "Karan Joshi", upiId: "karan@pnb"
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  let added = 0;
  const count = await userModel.countDocuments();

  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const exists = await userModel.findOne({ email: emp.email });
    if (exists) { console.log(`⏭  Skipped (exists): ${emp.name}`); continue; }
    emp.employeeId = `EMP${String(count + added + 1).padStart(4, '0')}`;
    await userModel.create(emp);
    console.log(`✅ Added: ${emp.name} (${emp.employeeId})`);
    added++;
  }

  console.log(`\n🎉 Done — ${added} employee(s) inserted.`);
  mongoose.disconnect();
}

seed().catch(err => { console.error(err); mongoose.disconnect(); });
