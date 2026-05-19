const Comment = require('../models/Comment');
const Task = require('../models/Task');
const logActivity = require('../utils/logger');

// @desc    Get all comments for a task
// @route   GET /api/tasks/:taskId/comments
// @access  Private
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: comments.length, data: comments });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Add a comment
// @route   POST /api/tasks/:taskId/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    req.body.task = req.params.taskId;
    req.body.user = req.user.id;

    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const comment = await Comment.create(req.body);

    // Log activity
    await logActivity({
      action: 'Comment Added',
      project: task.project,
      task: task._id,
      user: req.user.id,
      details: `User ${req.user.name} commented on task "${task.title}".`
    });

    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
