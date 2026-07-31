const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Group management routes (Admin only)
router.get('/group', protect, adminOnly, groupController.renderGroupPage);
router.post('/group/create', protect, adminOnly, groupController.handleCreateGroup);

// Member management routes (Admin only)
router.get('/members', protect, adminOnly, groupController.renderMembersPage);
router.post('/members/add', protect, adminOnly, groupController.handleAddMember);
router.post('/members/delete/:memberId', protect, adminOnly, groupController.handleDeleteMember);

module.exports = router;

