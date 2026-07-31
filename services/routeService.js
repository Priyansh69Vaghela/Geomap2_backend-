const Route = require('../models/routeModel');
const LiveLocation = require('../models/liveLocationModel');
const { isOutOfRoute } = require('../utils/distanceUtils');

// Assign or update route for a family member
const assignRoute = async ({ memberId, startLatitude, startLongitude, endLatitude, endLongitude }) => {
  let route = await Route.findOne({ memberId });

  if (route) {
    route.startLatitude = startLatitude;
    route.startLongitude = startLongitude;
    route.endLatitude = endLatitude;
    route.endLongitude = endLongitude;
    route.status = 'assigned';
    route.wrongRoutePoints = [];
    await route.save();
  } else {
    route = await Route.create({
      memberId,
      startLatitude,
      startLongitude,
      endLatitude,
      endLongitude,
      status: 'assigned',
      wrongRoutePoints: []
    });
  }

  const User = require('../models/userModel');
  const RouteHistory = require('../models/routeHistoryModel');

  const member = await User.findById(memberId);
  if (member) {
    await RouteHistory.create({
      memberId,
      memberName: member.name,
      memberEmail: member.email,
      startLatitude,
      startLongitude,
      endLatitude,
      endLongitude,
      status: 'assigned'
    });
  }

  return route;
};



// Get route for a member
const getMemberRoute = async (memberId) => {
  return await Route.findOne({ memberId });
};

// Update live location and check out-of-route status
const updateLiveLocation = async (memberId, latitude, longitude) => {
  // Update or insert live location
  const liveLocation = await LiveLocation.findOneAndUpdate(
    { memberId },
    { latitude, longitude, updatedAt: new Date() },
    { upsert: true, new: true }
  );

  // Check against assigned route
  const route = await Route.findOne({ memberId });
  let alertStatus = { outOfRoute: false, distanceMeters: 0, newlyTriggered: false };

  if (route) {
    alertStatus = isOutOfRoute(
      latitude,
      longitude,
      route.startLatitude,
      route.startLongitude,
      route.endLatitude,
      route.endLongitude
    );

    const previousStatus = route.status;

    if (alertStatus.outOfRoute) {
      route.status = 'off_route';
      if (!route.wrongRoutePoints) {
        route.wrongRoutePoints = [];
      }
      route.wrongRoutePoints.push({
        latitude,
        longitude,
        timestamp: new Date()
      });

      // Mark newlyTriggered = true ONLY when transitioning into off_route state
      if (previousStatus !== 'off_route') {
        alertStatus.newlyTriggered = true;
      }
    } else {
      route.status = 'active';
    }
    await route.save();
  }

  return { liveLocation, route, alertStatus };
};


module.exports = {
  assignRoute,
  getMemberRoute,
  updateLiveLocation
};
