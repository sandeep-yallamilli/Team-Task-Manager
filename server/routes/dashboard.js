const express = require('express');
const { getStats } = require('../controllers/dashboardController');
const { getRecentActivity } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, getStats);
router.get('/activities', protect, getRecentActivity);

module.exports = router;
