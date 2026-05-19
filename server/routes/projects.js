const express = require('express');
const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} = require('../controllers/projectController');
const { getActivities } = require('../controllers/activityController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { projectRules } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getProjects)
  .post(authorize('admin'), projectRules, createProject);

router
  .route('/:id')
  .put(authorize('admin'), updateProject)
  .delete(authorize('admin'), deleteProject);

router.post('/:id/members', authorize('admin'), addMember);
router.delete('/:id/members/:userId', authorize('admin'), removeMember);

router.get('/:projectId/activities', getActivities);

module.exports = router;
