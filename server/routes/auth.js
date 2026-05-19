const express = require('express');
const { register, login, getMe, updateDetails, updatePassword, getAllUsers } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { signupRules, loginRules } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/signup', authLimiter, signupRules, register);
router.post('/login', authLimiter, loginRules, login);
router.get('/profile', protect, getMe);
router.get('/users', protect, getAllUsers);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);

module.exports = router;
