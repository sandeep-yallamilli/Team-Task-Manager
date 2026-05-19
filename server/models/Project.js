const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a project name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  admin: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  members: [
    {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
    }
  ],
  tasks: [
    {
      type: mongoose.Schema.ObjectId,
      ref: 'Task',
    }
  ],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Project', projectSchema);
