const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  department: String,
  availability: { type: String, default: "Available" }
}, { timestamps: true });
module.exports = mongoose.model("Doctor", schema);
