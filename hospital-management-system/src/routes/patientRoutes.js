const router = require("express").Router();
const Patient = require("../models/Patient");
const auth = require("../middleware/auth");
router.use(auth);
router.get("/", async (req, res, next) => { try {
  const q = req.query.q ? { $or: [{ name: new RegExp(req.query.q, "i") }, { patientId: new RegExp(req.query.q, "i") }, { phone: new RegExp(req.query.q, "i") }] } : {};
  res.json(await Patient.find(q).sort({ createdAt: -1 }));
} catch(e) { next(e); }});
router.post("/", async (req, res, next) => { try { res.status(201).json(await Patient.create(req.body)); } catch(e) { next(e); }});
router.put("/:id", async (req, res, next) => { try {
  const item = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Patient not found" }); res.json(item);
} catch(e) { next(e); }});
router.delete("/:id", async (req, res, next) => { try {
  const item = await Patient.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Patient not found" }); res.json({ message: "Patient deleted" });
} catch(e) { next(e); }});
module.exports = router;
