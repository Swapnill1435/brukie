const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole, deleteUser, getAnalytics } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require auth + admin
router.use(protect, adminOnly);

router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAnalytics);

module.exports = router;
