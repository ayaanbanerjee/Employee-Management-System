
const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
    name: String,
    email: String,
    image: String,
    position: String,
    department: String,
    password: String,
    dateOfJoin: Date,
    salary: Number,
    resumeLink: String,
    phone: String,
    address: String
});

module.exports = mongoose.model("user", userSchema);