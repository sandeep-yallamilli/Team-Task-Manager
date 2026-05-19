const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const role = req.user.role;

    let totalProjects, totalTasks, completedTasks, pendingTasks, overdueTasks;
    let taskFilter;

    if (role === 'admin') {
      totalProjects = await Project.countDocuments({ admin: userId });
      taskFilter = { createdBy: userId };
    } else {
      totalProjects = await Project.countDocuments({ members: userId });
      taskFilter = { assignedTo: userId };
    }

    totalTasks = await Task.countDocuments(taskFilter);
    completedTasks = await Task.countDocuments({ ...taskFilter, status: 'done' });
    pendingTasks = await Task.countDocuments({ ...taskFilter, status: { $ne: 'done' } });
    overdueTasks = await Task.countDocuments({ 
      ...taskFilter, 
      status: { $ne: 'done' },
      dueDate: { $lt: new Date() }
    });

    // Tasks per status for pie chart
    const matchCondition = role === 'admin' 
      ? { createdBy: userObjectId } 
      : { assignedTo: userObjectId };

    const statusStats = await Task.aggregate([
      { $match: matchCondition },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Tasks per priority for bar chart
    const priorityStats = await Task.aggregate([
      { $match: matchCondition },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Tasks per user (for admin) - shows task distribution across team members
    let tasksPerUser = [];
    if (role === 'admin') {
      tasksPerUser = await Task.aggregate([
        { $match: { createdBy: userObjectId } },
        { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$user.name', 'Unassigned'] }, count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);
    }

    // Project progress - percentage of completed tasks per project
    let projectProgress = [];
    const projectIds = role === 'admin'
      ? await Project.find({ admin: userId }).select('_id name')
      : await Project.find({ members: userId }).select('_id name');

    for (const proj of projectIds) {
      const total = await Task.countDocuments({ project: proj._id });
      const done = await Task.countDocuments({ project: proj._id, status: 'done' });
      projectProgress.push({
        _id: proj._id,
        name: proj.name,
        total,
        completed: done,
        progress: total > 0 ? Math.round((done / total) * 100) : 0,
      });
    }

    // Productivity trends - tasks completed per day over last 14 days
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const productivityTrends = await Task.aggregate([
      {
        $match: {
          ...matchCondition,
          status: 'done',
          updatedAt: { $gte: fourteenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill in missing days with 0
    const trends = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const found = productivityTrends.find((t) => t._id === dateStr);
      trends.push({
        date: dateStr,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: found ? found.count : 0,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProjects,
          totalTasks,
          completedTasks,
          pendingTasks,
          overdueTasks,
        },
        charts: {
          status: statusStats,
          priority: priorityStats,
          tasksPerUser,
          projectProgress,
          productivityTrends: trends,
        }
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
