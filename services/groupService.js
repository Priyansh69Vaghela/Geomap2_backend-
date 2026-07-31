const Group = require('../models/groupModel');
const User = require('../models/userModel');

// Create family group for Admin
const createFamilyGroup = async (adminId, groupName) => {
  // Check if admin already has a group
  const existingGroup = await Group.findOne({ adminId });
  if (existingGroup) {
    throw new Error('You have already created a family group.');
  }

  // Create new group
  const group = await Group.create({
    groupName,
    adminId,
    members: []
  });

  // Assign group ID to admin user
  await User.findByIdAndUpdate(adminId, { groupId: group._id });
  return group;
};

// Add family member to admin group
const addMemberToGroup = async (adminId, { name, email, password }) => {
  const group = await Group.findOne({ adminId });
  if (!group) {
    throw new Error('Please create a family group first.');
  }

  // Check if user with email already exists
  let member = await User.findOne({ email });

  if (member) {
    if (member.groupId) {
      throw new Error('This user already belongs to a family group.');
    }
    member.groupId = group._id;
    await member.save();
  } else {
    // Create new member user account
    member = await User.create({
      name,
      email,
      password: password || '123456', // default password if not provided
      role: 'member',
      groupId: group._id
    });
  }

  // Add to group members array if not already present
  if (!group.members.includes(member._id)) {
    group.members.push(member._id);
    await group.save();
  }

  return member;
};

// Delete member and perform complete data cleanup
const deleteMember = async (adminId, memberId) => {
  const Group = require('../models/groupModel');
  const User = require('../models/userModel');
  const Route = require('../models/routeModel');
  const LiveLocation = require('../models/liveLocationModel');
  const RouteHistory = require('../models/routeHistoryModel');

  const group = await Group.findOne({ adminId });
  if (!group) {
    throw new Error('Family group not found.');
  }

  // Remove member from group's member list
  group.members = group.members.filter(mId => mId.toString() !== memberId.toString());
  await group.save();

  // Perform clean up across all related collections
  await User.findByIdAndDelete(memberId);
  await Route.deleteMany({ memberId });
  await LiveLocation.deleteMany({ memberId });
  await RouteHistory.deleteMany({ memberId });

  return true;
};

module.exports = {
  createFamilyGroup,
  addMemberToGroup,
  deleteMember
};

