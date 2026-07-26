const Group = require('../models/groupModel');
const User = require('../models/userModel');
const Route = require('../models/routeModel');
const LiveLocation = require('../models/liveLocationModel');

// GET /dashboard - Main Dashboard Controller
const renderDashboard = async (req, res) => {
  try {
    const user = req.user;
    let group = null;
    let members = [];
    let activeRoutes = 0;
    let activeAlerts = 0;

    if (user.role === 'admin') {
      // Find admin's group
      group = await Group.findOne({ adminId: user._id }).populate('members', 'name email role');
      if (group) {
        members = group.members || [];
        const memberIds = members.map(m => m._id);
        
        // Count active routes & alerts
        activeRoutes = await Route.countDocuments({ memberId: { $in: memberIds }, status: { $in: ['assigned', 'active'] } });
        activeAlerts = await Route.countDocuments({ memberId: { $in: memberIds }, status: 'off_route' });
      }
    } else {
      // Find member's group
      if (user.groupId) {
        group = await Group.findById(user.groupId).populate('adminId', 'name email');
      }
    }

    res.render('dashboard', {
      title: 'Dashboard - Family Guardian',
      user,
      group,
      members,
      activeRoutes,
      activeAlerts
    });
  } catch (error) {
    res.status(500).render('error', {
      title: 'Dashboard Error',
      message: error.message
    });
  }
};

module.exports = {
  renderDashboard
};
