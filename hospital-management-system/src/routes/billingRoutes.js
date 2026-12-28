const router = require("express").Router();
const Bill = require("../models/Bill");
const auth = require("../middleware/auth");
router.use(auth);
router.get("/", async (req, res, next) => { try { res.json(await Bill.find().populate("patient", "name patientId").sort({ createdAt: -1 })); } catch(e) { next(e); }});
router.post("/", async (req, res, next) => { try { res.status(201).json(await Bill.create(req.body)); } catch(e) { next(e); }});
router.patch("/:id/payment", async (req, res, next) => { try {
 const item = await Bill.findByIdAndUpdate(req.params.id, { paymentStatus: req.body.paymentStatus, paymentDate: req.body.paymentStatus === "Paid" ? new Date() : null }, { new: true, runValidators: true });
 if (!item) return res.status(404).json({ message: "Bill not found" }); res.json(item);
} catch(e) { next(e); }});
router.delete("/:id", async (req, res, next) => { try {
 const item = await Bill.findByIdAndDelete(req.params.id);
 if (!item) return res.status(404).json({ message: "Bill not found" }); res.json({ message: "Bill deleted" });
} catch(e) { next(e); }});
module.exports = router;
