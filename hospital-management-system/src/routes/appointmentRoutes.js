const router = require("express").Router();
const Appointment = require("../models/Appointment");
const auth = require("../middleware/auth");
router.use(auth);
router.get("/", async (req, res, next) => { try {
 res.json(await Appointment.find().populate("patient", "name patientId").populate("doctor", "name specialty").sort({ date: 1 }));
} catch(e) { next(e); }});
router.post("/", async (req, res, next) => { try { res.status(201).json(await Appointment.create(req.body)); } catch(e) { next(e); }});
router.patch("/:id/status", async (req, res, next) => { try {
 const item = await Appointment.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
 if (!item) return res.status(404).json({ message: "Appointment not found" }); res.json(item);
} catch(e) { next(e); }});
router.delete("/:id", async (req, res, next) => { try {
 const item = await Appointment.findByIdAndDelete(req.params.id);
 if (!item) return res.status(404).json({ message: "Appointment not found" }); res.json({ message: "Appointment deleted" });
} catch(e) { next(e); }});
module.exports = router;
