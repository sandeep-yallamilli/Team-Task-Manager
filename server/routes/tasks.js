const express = require('express');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  uploadAttachment
} = require('../controllers/taskController');
const { getComments, addComment } = require('../controllers/commentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { taskRules } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(authorize('admin'), taskRules, createTask);

router
  .route('/:id')
  .put(updateTask)
  .delete(authorize('admin'), deleteTask);

router.post('/:id/attachments', upload.single('file'), uploadAttachment);

router
  .route('/:taskId/comments')
  .get(getComments)
  .post(addComment);

module.exports = router;
