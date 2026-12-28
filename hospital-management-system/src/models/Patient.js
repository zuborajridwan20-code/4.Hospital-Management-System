const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  patientId: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  age: { type: Number, min: 0, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
  phone: { type: String, required: true },
  email: String,
  address: String,
  bloodGroup: String,
  medicalNote: String
}, { timestamps: true });
schema.pre("save", function(next) {
  if (!this.patientId) this.patientId = "PAT-" + Date.now().toString().slice(-8);
  next();
});
module.exports = mongoose.model("Patient", schema);
