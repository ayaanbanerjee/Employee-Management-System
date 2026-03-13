const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/emsDatabase");

const userSchema = mongoose.Schema({
    name : String,
    email : String,
    image : String,
    position : String,
    department: String,
    password: String,
    dateOfJoin : Date,
    salary : Number,
    resumeLink : String,
    phone: String,        
    address: String 

})

module.exports = mongoose.model("user" , userSchema);