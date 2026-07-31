const Group = require('../models/groupModel');
const groupService = require('../services/groupService');

// GET /group - Render Group Page
const renderGroupPage = async (req, res) => {
  try {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members', 'name email role');
    res.render('group', {
      title: 'Family Group - Guardian System',
      group,
      error: null,
      success: null
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Group Error', message: error.message });
  }
};

// POST /group/create - Create Family Group
const handleCreateGroup = async (req, res) => {
  try {
    const { groupName } = req.body;
    if (!groupName) {
      const group = await Group.findOne({ adminId: req.user._id });
      return res.render('group', {
        title: 'Family Group - Guardian System',
        group,
        error: 'Group name is required.',
        success: null
      });
    }

    const group = await groupService.createFamilyGroup(req.user._id, groupName);
    res.render('group', {
      title: 'Family Group - Guardian System',
      group,
      error: null,
      success: 'Family group created successfully!'
    });
  } catch (error) {
    const group = await Group.findOne({ adminId: req.user._id });
    res.render('group', {
      title: 'Family Group - Guardian System',
      group,
      error: error.message,
      success: null
    });
  }
};

// GET /members - Render Members Management Page
const renderMembersPage = async (req, res) => {
  try {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members', 'name email role');
    res.render('members', {
      title: 'Manage Members - Guardian System',
      group,
      members: group ? group.members : [],
      error: null,
      success: null
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Members Error', message: error.message });
  }
};

// POST /members/add - Add Member to Group
const handleAddMember = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email) {
      const group = await Group.findOne({ adminId: req.user._id }).populate('members');
      return res.render('members', {
        title: 'Manage Members - Guardian System',
        group,
        members: group ? group.members : [],
        error: 'Member name and email are required.',
        success: null
      });
    }

    await groupService.addMemberToGroup(req.user._id, { name, email, password });
    const updatedGroup = await Group.findOne({ adminId: req.user._id }).populate('members');

    res.render('members', {
      title: 'Manage Members - Guardian System',
      group: updatedGroup,
      members: updatedGroup.members,
      error: null,
      success: `Member ${name} added to family group!`
    });
  } catch (error) {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members');
    res.render('members', {
      title: 'Manage Members - Guardian System',
      group,
      members: group ? group.members : [],
      error: error.message,
      success: null
    });
  }
};

// POST /members/delete/:memberId - Delete Member and clean up data
const handleDeleteMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    await groupService.deleteMember(req.user._id, memberId);

    const group = await Group.findOne({ adminId: req.user._id }).populate('members');

    res.render('members', {
      title: 'Manage Members - Guardian System',
      group,
      members: group ? group.members : [],
      error: null,
      success: 'Member and all associated data permanently deleted!'
    });
  } catch (error) {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members');
    res.render('members', {
      title: 'Manage Members - Guardian System',
      group,
      members: group ? group.members : [],
      error: error.message,
      success: null
    });
  }
};

module.exports = {
  renderGroupPage,
  handleCreateGroup,
  renderMembersPage,
  handleAddMember,
  handleDeleteMember
};

