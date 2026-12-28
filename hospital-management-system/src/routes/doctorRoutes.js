const router = require("express").Router();
const Doctor = require("../models/Doctor");
const auth = require("../middleware/auth");
router.use(auth);
router.get("/", async (req, res, next) => { try { res.json(await Doctor.find().sort({ name: 1 })); } catch(e) { next(e); }});
router.post("/", async (req, res, next) => { try { res.status(201).json(await Doctor.create(req.body)); } catch(e) { next(e); }});
router.put("/:id", async (req, res, next) => { try {
 const item = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
 if (!item) return res.status(404).json({ message: "Doctor not found" }); res.json(item);
} catch(e) { next(e); }});
router.delete("/:id", async (req, res, next) => { try {
 const item = await Doctor.findByIdAndDelete(req.params.id);
 if (!item) return res.status(404).json({ message: "Doctor not found" }); res.json({ message: "Doctor deleted" });
} catch(e) { next(e); }});
module.exports = router;
