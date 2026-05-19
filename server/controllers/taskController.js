const Task = require('../models/Task');
const Project = require('../models/Project');
const logActivity = require('../utils/logger');

// @desc    Get all tasks (with search, filter, sort, pagination)
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    const { projectId, search, status, priority, assignedTo, sortBy, order, page, limit } = req.query;
    let filter = {};

    // Base filter by project or role
    if (projectId) {
      filter.project = projectId;
    } else {
      if (req.user.role === 'admin') {
        filter.createdBy = req.user.id;
      } else {
        filter.assignedTo = req.user.id;
      }
    }

    // Search by title
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // Filter by status
    if (status && ['todo', 'in-progress', 'done'].includes(status)) {
      filter.status = status;
    }

    // Filter by priority
    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      filter.priority = priority;
    }

    // Filter by assigned user
    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    // Build query
    let query = Task.find(filter).populate('assignedTo createdBy project', 'name email avatar name');

    // Sort
    const sortField = sortBy || 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;
    query = query.sort({ [sortField]: sortOrder });

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 100);
    const skip = (pageNum - 1) * limitNum;
    const total = await Task.countDocuments(filter);

    query = query.skip(skip).limit(limitNum);

    const tasks = await query;

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: tasks,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;

    const task = await Task.create(req.body);

    // Add task to project
    await Project.findByIdAndUpdate(req.body.project, {
      $push: { tasks: task._id }
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(req.body.project.toString()).emit('taskCreated', task);

    // Log activity
    await logActivity({
      action: 'Task Created',
      project: req.body.project,
      task: task._id,
      user: req.user.id,
      details: `Task "${task.title}" was created.`
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Members can only update status of their own tasks
    if (req.user.role === 'member' && task.assignedTo.toString() !== req.user.id) {
        return res.status(401).json({ success: false, message: 'Not authorized to update this task' });
    }

    // If member, only allow status update
    if (req.user.role === 'member') {
        const { status } = req.body;
        task = await Task.findByIdAndUpdate(req.params.id, { status }, {
            new: true,
            runValidators: true,
        });
    } else {
        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(task.project.toString()).emit('taskUpdated', task);

    // Log activity
    await logActivity({
      action: 'Task Updated',
      project: task.project,
      task: task._id,
      user: req.user.id,
      details: `Task "${task.title}" was updated to status: ${task.status}.`
    });

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin only)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Make sure user is admin or creator
    if (task.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this task' });
    }

    // Remove from project
    await Project.findByIdAndUpdate(task.project, {
        $pull: { tasks: task._id }
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(task.project.toString()).emit('taskDeleted', task._id);
    }

    await task.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Upload an attachment for a task
// @route   POST /api/tasks/:id/attachments
// @access  Private
exports.uploadAttachment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Only admin or assigned member can upload
    if (req.user.role === 'member' && task.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to upload attachments for this task' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File is required' });
    }

    const url = `/uploads/${req.file.filename}`;

    const attachment = {
      originalName: req.file.originalname,
      fileName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url,
      uploadedBy: req.user.id,
      uploadedAt: new Date(),
    };

    task.attachments = task.attachments || [];
    task.attachments.push(attachment);
    await task.save();

    const updated = await Task.findById(task._id).populate('assignedTo createdBy project', 'name email avatar name');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(task.project.toString()).emit('taskAttachmentAdded', { taskId: task._id, attachment });
      io.to(task.project.toString()).emit('taskUpdated', updated);
    }

    // Log activity
    await logActivity({
      action: 'Attachment Uploaded',
      project: task.project,
      task: task._id,
      user: req.user.id,
      details: `An attachment "${attachment.originalName}" was uploaded.`,
    });

    res.status(201).json({ success: true, data: attachment });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
