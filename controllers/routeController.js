const Group = require('../models/groupModel');
const Route = require('../models/routeModel');
const LiveLocation = require('../models/liveLocationModel');
const routeService = require('../services/routeService');

// GET /routes - Admin Route Assignment Page
const renderRoutesPage = async (req, res) => {
  try {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members', 'name email');
    const members = group ? group.members : [];

    const selectedMemberId = req.query.memberId || (members.length > 0 ? members[0]._id : null);
    let assignedRoute = null;

    if (selectedMemberId) {
      assignedRoute = await Route.findOne({ memberId: selectedMemberId });
    }

    res.render('routes', {
      title: 'Assign Route - Guardian System',
      members,
      selectedMemberId,
      assignedRoute,
      error: null,
      success: null
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Route Error', message: error.message });
  }
};

// POST /routes/assign - Save Assigned Route
const handleAssignRoute = async (req, res) => {
  try {
    const { memberId, startLatitude, startLongitude, endLatitude, endLongitude } = req.body;

    if (!memberId || !startLatitude || !startLongitude || !endLatitude || !endLongitude) {
      throw new Error('Please provide member selection and all start/end coordinates.');
    }

    const assignedRoute = await routeService.assignRoute({
      memberId,
      startLatitude: parseFloat(startLatitude),
      startLongitude: parseFloat(startLongitude),
      endLatitude: parseFloat(endLatitude),
      endLongitude: parseFloat(endLongitude)
    });

    const group = await Group.findOne({ adminId: req.user._id }).populate('members');

    res.render('routes', {
      title: 'Assign Route - Guardian System',
      members: group ? group.members : [],
      selectedMemberId: memberId,
      assignedRoute,
      error: null,
      success: 'Route assigned successfully!'
    });
  } catch (error) {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members');
    res.render('routes', {
      title: 'Assign Route - Guardian System',
      members: group ? group.members : [],
      selectedMemberId: req.body.memberId,
      assignedRoute: null,
      error: error.message,
      success: null
    });
  }
};

// GET /my-route - Member View Assigned Route
const renderMemberRoutePage = async (req, res) => {
  try {
    const assignedRoute = await Route.findOne({ memberId: req.user._id });
    const liveLocation = await LiveLocation.findOne({ memberId: req.user._id });

    res.render('my-route', {
      title: 'My Assigned Route - Guardian System',
      assignedRoute,
      liveLocation
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Route Error', message: error.message });
  }
};

// GET /share-location - Member Share Location Page
const renderShareLocationPage = async (req, res) => {
  try {
    const assignedRoute = await Route.findOne({ memberId: req.user._id });
    const liveLocation = await LiveLocation.findOne({ memberId: req.user._id });

    res.render('share-location', {
      title: 'Share Location - Guardian System',
      assignedRoute,
      liveLocation
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Location Error', message: error.message });
  }
};

// GET /tracking - Admin Live Tracking Map
const renderLiveTrackingPage = async (req, res) => {
  try {
    const group = await Group.findOne({ adminId: req.user._id }).populate('members', 'name email');
    res.render('tracking', {
      title: 'Live Tracking Map - Guardian System',
      group,
      members: group ? group.members : []
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Tracking Error', message: error.message });
  }
};

// POST /api/location/update - JSON API endpoint for Live GPS updates
const apiUpdateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (!latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'Latitude and Longitude are required.' });
    }

    const result = await routeService.updateLiveLocation(
      req.user._id,
      parseFloat(latitude),
      parseFloat(longitude)
    );

    // Emit Socket.IO Real-Time Alert to Admin Portal ONLY when new out-of-route event triggers
    if (result.alertStatus && result.alertStatus.outOfRoute && result.alertStatus.newlyTriggered && req.io) {
      const now = new Date();
      req.io.emit('out_of_route_alert', {
        memberEmail: result.memberEmail || (req.user ? req.user.email : ''),
        memberName: result.memberName || (req.user ? req.user.name : ''),
        date: now.toLocaleDateString(),
        time: now.toLocaleTimeString(),
        message: 'Member has left the assigned route.'
      });
    }


    return res.json({
      success: true,
      data: result.liveLocation,
      routeStatus: result.route ? result.route.status : 'no_route',
      alert: result.alertStatus
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


// GET /api/location/group-locations - JSON API endpoint for Admin live map polling
const apiGetGroupLocations = async (req, res) => {
  try {
    const group = await Group.findOne({ adminId: req.user._id });
    if (!group) {
      return res.json({ success: true, data: [] });
    }

    const memberIds = group.members;
    const locations = await LiveLocation.find({ memberId: { $in: memberIds } }).populate('memberId', 'name email');
    const routes = await Route.find({ memberId: { $in: memberIds } }).populate('memberId', 'name email');

    return res.json({
      success: true,
      locations,
      routes
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
// GET /api/location/wrong-route-history/:memberId - JSON API endpoint for member wrong route history
const apiGetWrongRouteHistory = async (req, res) => {
  try {
    const { memberId } = req.params;
    const route = await Route.findOne({ memberId });
    return res.json({
      success: true,
      wrongRoutePoints: route ? route.wrongRoutePoints || [] : []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /route-history - Render Route Assignment History Page
const renderRouteHistoryPage = async (req, res) => {
  try {
    const RouteHistory = require('../models/routeHistoryModel');
    const group = await Group.findOne({ adminId: req.user._id });
    let historyList = [];

    if (group && group.members && group.members.length > 0) {
      historyList = await RouteHistory.find({ memberId: { $in: group.members } }).sort({ assignedAt: -1 });
    }

    res.render('route-history', {
      title: 'Route Assignment History - Guardian System',
      historyList
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Route History Error', message: error.message });
  }
};

// GET /route-history/:historyId - Render Isolated Route History Viewer Page
const renderRouteHistoryViewerPage = async (req, res) => {
  try {
    const RouteHistory = require('../models/routeHistoryModel');
    const historyRecord = await RouteHistory.findById(req.params.historyId);
    if (!historyRecord) {
      return res.status(404).render('error', { title: 'Not Found', message: 'Route history record not found.' });
    }

    const route = await Route.findOne({ memberId: historyRecord.memberId });

    const wrongRouteDeviations = (historyRecord.wrongRouteDeviations && historyRecord.wrongRouteDeviations.length > 0)
      ? historyRecord.wrongRouteDeviations
      : (route ? route.wrongRouteDeviations || [] : []);

    const wrongRoutePoints = (historyRecord.wrongRoutePoints && historyRecord.wrongRoutePoints.length > 0)
      ? historyRecord.wrongRoutePoints
      : (route ? route.wrongRoutePoints || [] : []);

    res.render('route-history-viewer', {
      title: 'Historical Route Viewer - Guardian System',
      historyRecord,
      wrongRouteDeviations,
      wrongRoutePoints
    });
  } catch (error) {
    res.status(500).render('error', { title: 'Viewer Error', message: error.message });
  }
};

module.exports = {
  renderRoutesPage,
  handleAssignRoute,
  renderMemberRoutePage,
  renderShareLocationPage,
  renderLiveTrackingPage,
  apiUpdateLocation,
  apiGetGroupLocations,
  apiGetWrongRouteHistory,
  renderRouteHistoryPage,
  renderRouteHistoryViewerPage
};

