const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  description: { type: String, required: true },
  amount: { type: Number, min: 0, required: true },
  paymentStatus: { type: String, enum: ["Paid", "Unpaid", "Partial"], default: "Unpaid" },
  paymentDate: Date
}, { timestamps: true });
module.exports = mongoose.model("Bill", schema);
