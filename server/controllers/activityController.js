const Activity = require('../models/Activity');

// @desc    Get all activities for a project
// @route   GET /api/projects/:projectId/activities
// @access  Private
exports.getActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ project: req.params.projectId })
      .populate('user', 'name avatar')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ success: true, count: activities.length, data: activities });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Get recent activities for the user
// @route   GET /api/dashboard/activities
// @access  Private
exports.getRecentActivity = async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user.id })
      .populate('user', 'name avatar')
      .populate('task', 'title')
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({ success: true, count: activities.length, data: activities });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
