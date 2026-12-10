const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { LearningProgress, SecurityFinding, UserProfile } = require('../models');
router.use(protect);

router.get('/progress', async (req, res, next) => {
  try { res.json(await LearningProgress.find({ user: req.user._id }).populate('course').sort({ updatedAt: -1 })); }
  catch (e) { next(e); }
});
router.get('/findings', async (req, res, next) => {
  try { res.json(await SecurityFinding.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50)); }
  catch (e) { next(e); }
});
router.get('/profile', async (req, res, next) => {
  try {
    let profile = await UserProfile.findOne({ user: req.user._id });
    if (!profile) profile = await UserProfile.create({ user: req.user._id });
    res.json({ user: { name: req.user.name, email: req.user.email }, profile });
  } catch (e) { next(e); }
});
router.put('/profile', async (req, res, next) => {
  try {
    const profile = await UserProfile.findOneAndUpdate(
      { user: req.user._id },
      { bio: String(req.body.bio || '').slice(0, 300), college: String(req.body.college || '').slice(0, 120) },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(profile);
  } catch (e) { next(e); }
});
module.exports = router;
