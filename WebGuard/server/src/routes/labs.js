const router = require('express').Router();
const { VulnerabilityLab, LabAttempt, SecurityFinding, SecurityModule, LearningProgress } = require('../models');
const { protect } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const labs = await VulnerabilityLab.find().populate({ path: 'module', populate: { path: 'course' } });
    res.json(labs);
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const lab = await VulnerabilityLab.findById(req.params.id).populate('module');
    if (!lab) return res.status(404).json({ message: 'Lab not found.' });
    res.json(lab);
  } catch (e) { next(e); }
});

// Safe educational checker: input is treated only as plain text, never executed.
router.post('/:id/attempt', protect, async (req, res, next) => {
  try {
    const lab = await VulnerabilityLab.findById(req.params.id);
    if (!lab) return res.status(404).json({ message: 'Lab not found.' });
    const answer = String(req.body.answer || '').slice(0, 2000);
    const normalized = answer.toLowerCase();
    const matched = (lab.expectedKeywords || []).filter(k => normalized.includes(k.toLowerCase()));
    const score = lab.expectedKeywords.length ? Math.round(matched.length / lab.expectedKeywords.length * 100) : 0;
    const passed = score >= 60;
    const feedback = passed
      ? 'Good work. Your answer includes key defensive concepts.'
      : 'Not quite yet. Review the hint and explain the defensive approach in your own words.';
    const attempt = await LabAttempt.create({ user: req.user._id, lab: lab._id, answer, passed, score, feedback });
    if (passed) {
      await SecurityFinding.create({
        user: req.user._id, attempt: attempt._id, title: `${lab.vulnerabilityType} mitigation reviewed`,
        severity: 'Info', recommendation: 'Keep using parameterized queries, contextual output encoding, and secure defaults.'
      });
      const module = await SecurityModule.findById(lab.module);
      if (module) {
        const progress = await LearningProgress.findOneAndUpdate(
          { user: req.user._id, course: module.course },
          { $addToSet: { completedLabs: lab._id }, $setOnInsert: { percent: 0 } },
          { upsert: true, new: true }
        );
        const total = await VulnerabilityLab.countDocuments({ module: { $in: await SecurityModule.find({ course: module.course }).distinct('_id') } });
        progress.percent = total ? Math.round(progress.completedLabs.length / total * 100) : 0;
        await progress.save();
      }
    }
    res.status(201).json({ attempt, passed, score, feedback });
  } catch (e) { next(e); }
});
module.exports = router;
