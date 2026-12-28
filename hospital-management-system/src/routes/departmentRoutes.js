const router = require("express").Router();
const Department = require("../models/Department");
const auth = require("../middleware/auth");
router.use(auth);
router.get("/", async (req, res, next) => { try { res.json(await Department.find().sort({ name: 1 })); } catch(e) { next(e); }});
router.post("/", async (req, res, next) => { try { res.status(201).json(await Department.create(req.body)); } catch(e) { next(e); }});
router.delete("/:id", async (req, res, next) => { try {
 const item = await Department.findByIdAndDelete(req.params.id);
 if (!item) return res.status(404).json({ message: "Department not found" }); res.json({ message: "Department deleted" });
} catch(e) { next(e); }});
module.exports = router;
