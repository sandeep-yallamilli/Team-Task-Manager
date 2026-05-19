const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Activity = require('./models/Activity');

dotenv.config();

const seedData = async () => {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing. Please set it in server/.env.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();
    await Activity.deleteMany();

    // 1. Create Admin User
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });

    // 2. Create a Team Member
    const member = await User.create({
      name: 'John Doe',
      email: 'john@test.com',
      password: 'password123',
      role: 'member'
    });

    // 3. Create a Project
    const project = await Project.create({
      name: 'Website Redesign',
      description: 'Overhaul the company website with a modern look and feel.',
      admin: admin._id,
      members: [admin._id, member._id]
    });

    // 4. Create Tasks
    const tasks = [
      {
        title: 'Design Hero Section',
        description: 'Create a stunning hero section with glassmorphism.',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        priority: 'high',
        status: 'in-progress',
        assignedTo: member._id,
        project: project._id,
        createdBy: admin._id
      },
      {
        title: 'Fix Navigation Bug',
        description: 'The mobile menu is not closing on link click.',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        priority: 'medium',
        status: 'todo',
        assignedTo: member._id,
        project: project._id,
        createdBy: admin._id
      },
      {
        title: 'Setup MongoDB Connection',
        description: 'Ensure the server connects to the database correctly.',
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
        priority: 'high',
        status: 'done',
        assignedTo: admin._id,
        project: project._id,
        createdBy: admin._id
      }
    ];

    const createdTasks = await Task.insertMany(tasks);
    
    // Link tasks back to project
    project.tasks = createdTasks.map(t => t._id);
    await project.save();

    // 5. Create some activities
    const activities = [
      {
        user: admin._id,
        project: project._id,
        task: createdTasks[2]._id,
        action: 'task_completed',
        details: 'completed the task: Setup MongoDB Connection'
      },
      {
        user: admin._id,
        project: project._id,
        task: createdTasks[0]._id,
        action: 'task_assigned',
        details: 'assigned Design Hero Section to John Doe'
      }
    ];
    await Activity.insertMany(activities);

    console.log('✅ Seed Data Created Successfully!');
    console.log('Admin User: admin@test.com / password123');
    console.log('Member User: john@test.com / password123');
    console.log(`Created 1 project, ${createdTasks.length} tasks, and 2 activities.`);
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedData();
