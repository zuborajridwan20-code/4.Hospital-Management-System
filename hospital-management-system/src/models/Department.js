const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String,
  headDoctor: String
}, { timestamps: true });
module.exports = mongoose.model("Department", schema);
