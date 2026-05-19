const Activity = require('../models/Activity');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

const logActivity = async ({ action, project, task, user, details }) => {
  try {
    const activity = await Activity.create({
      action,
      project,
      task,
      user,
      details,
    });

    // Fan out notifications to project members (except actor)
    const proj = await Project.findById(project).select('admin members name');
    if (proj) {
      const targets = new Set([
        proj.admin?.toString(),
        ...(proj.members || []).map((m) => m.toString()),
      ]);
      targets.delete(user?.toString());

      const docs = Array.from(targets)
        .filter(Boolean)
        .map((uid) => ({
          user: uid,
          type: 'activity',
          title: action,
          message: details || `${action} in ${proj.name}`,
          project,
          task,
        }));

      if (docs.length) {
        await Notification.insertMany(docs);
      }
    }

    return activity;
  } catch (err) {
    console.error('Activity Logging Error:', err);
    return null;
  }
};

module.exports = logActivity;
