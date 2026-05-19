const Project = require('../models/Project');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

const canAccessProject = (project, userId) => {
  const uid = userId.toString();
  if (project.admin?.toString() === uid) return true;
  return (project.members || []).some((m) => m.toString() === uid);
};

// @desc    Get messages for a project (latest first)
// @route   GET /api/chat/projects/:projectId/messages
// @access  Private
exports.getProjectMessages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);

    const project = await Project.findById(projectId).select('_id admin members');
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    if (!canAccessProject(project, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to view messages for this project' });
    }

    const messages = await Message.find({ project: projectId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('sender', 'name email avatar role');

    res.status(200).json({ success: true, count: messages.length, data: messages.reverse() });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Send a message to a project (persists + emits)
// @route   POST /api/chat/projects/:projectId/messages
// @access  Private
exports.sendProjectMessage = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { text } = req.body;

    const project = await Project.findById(projectId).select('_id admin members name');
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    if (!canAccessProject(project, req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to send messages to this project' });
    }
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    const message = await Message.create({
      project: projectId,
      sender: req.user.id,
      text: text.trim(),
    });

    const populated = await Message.findById(message._id).populate('sender', 'name email avatar role');

    const io = req.app.get('io');
    if (io) {
      io.to(projectId.toString()).emit('chatMessage', populated);
    }

    // Create notifications for other members in the project
    const targets = new Set([
      project.admin?.toString(),
      ...(project.members || []).map((m) => m.toString()),
    ]);
    targets.delete(req.user.id.toString());

    const docs = Array.from(targets)
      .filter(Boolean)
      .map((uid) => ({
        user: uid,
        type: 'chat',
        title: `New message in ${project.name || 'project'}`,
        message: `${req.user.name}: ${text.trim().slice(0, 120)}${text.trim().length > 120 ? '…' : ''}`,
        project: projectId,
      }));

    if (docs.length) {
      await Notification.insertMany(docs);
      if (io) {
        docs.forEach((d) => {
          io.to(`user:${d.user}`).emit('notification', d);
        });
      }
    }

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

