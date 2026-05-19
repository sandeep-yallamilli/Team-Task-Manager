const Project = require('../models/Project');
const User = require('../models/User');
const logActivity = require('../utils/logger');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (req.user.role === 'admin') {
      filter.admin = req.user.id;
    } else {
      filter.members = req.user.id;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(filter).populate('admin members', 'name email avatar');

    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin only)
exports.createProject = async (req, res) => {
  try {
    req.body.admin = req.user.id;
    
    // Add admin as a member too
    if (!req.body.members) {
      req.body.members = [req.user.id];
    } else if (!req.body.members.includes(req.user.id)) {
      req.body.members.push(req.user.id);
    }

    const project = await Project.create(req.body);

    // Log activity
    await logActivity({
      action: 'Project Created',
      project: project._id,
      user: req.user.id,
      details: `Project "${project.name}" was created.`
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin only)
exports.updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Make sure user is admin
    if (project.admin.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update this project' });
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Log activity
    await logActivity({
      action: 'Project Updated',
      project: project._id,
      user: req.user.id,
      details: `Project "${project.name}" was updated.`
    });

    res.status(200).json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Make sure user is admin
    if (project.admin.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this project' });
    }

    await project.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Add member to project via email
// @route   POST /api/projects/:id/members
// @access  Private (Admin only)
exports.addMember = async (req, res) => {
  try {
    const { email } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (project.members.includes(user._id)) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    project.members.push(user._id);
    await project.save();

    // Log activity
    await logActivity({
      action: 'Member Added',
      project: project._id,
      user: req.user.id,
      details: `User ${user.name} was added to project "${project.name}".`
    });

    const populated = await Project.findById(project._id).populate('members', 'name email avatar');
    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Admin only)
exports.removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Cannot remove the admin from the project
    if (project.admin.toString() === req.params.userId) {
      return res.status(400).json({ success: false, message: 'Cannot remove the project admin' });
    }

    const memberIndex = project.members.findIndex(
      (m) => m.toString() === req.params.userId
    );

    if (memberIndex === -1) {
      return res.status(404).json({ success: false, message: 'User is not a member of this project' });
    }

    const removedUser = await User.findById(req.params.userId);

    project.members.splice(memberIndex, 1);
    await project.save();

    // Log activity
    await logActivity({
      action: 'Member Removed',
      project: project._id,
      user: req.user.id,
      details: `User ${removedUser?.name || 'Unknown'} was removed from project "${project.name}".`
    });

    const populated = await Project.findById(project._id).populate('members', 'name email avatar');
    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
