const router = require('express').Router();
const { SecurityCourse, SecurityModule, VulnerabilityLab } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try { res.json(await SecurityCourse.find({ published: true }).sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const course = await SecurityCourse.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    const modules = await SecurityModule.find({ course: course._id }).sort({ order: 1 });
    const labs = await VulnerabilityLab.find({ module: { $in: modules.map(m => m._id) } });
    res.json({ course, modules, labs });
  } catch (e) { next(e); }
});
router.post('/', protect, adminOnly, async (req, res, next) => {
  try { res.status(201).json(await SecurityCourse.create(req.body)); } catch (e) { next(e); }
});
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const course = await SecurityCourse.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json(course);
  } catch (e) { next(e); }
});
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const course = await SecurityCourse.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    const modules = await SecurityModule.find({ course: course._id }).select('_id');
    await VulnerabilityLab.deleteMany({ module: { $in: modules.map(m => m._id) } });
    await SecurityModule.deleteMany({ course: course._id });
    res.json({ message: 'Course and its modules/labs deleted.' });
  } catch (e) { next(e); }
});
module.exports = router;
