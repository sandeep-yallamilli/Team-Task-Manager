const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getProjectMessages, sendProjectMessage } = require('../controllers/chatController');

const router = express.Router();

router.use(protect);

router.get('/projects/:projectId/messages', getProjectMessages);
router.post('/projects/:projectId/messages', sendProjectMessage);

module.exports = router;

