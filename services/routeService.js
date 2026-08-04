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
    route.wrongRouteDeviations = [];
    await route.save();
  } else {
    route = await Route.create({
      memberId,
      startLatitude,
      startLongitude,
      endLatitude,
      endLongitude,
      status: 'assigned',
      wrongRoutePoints: [],
      wrongRouteDeviations: []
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
  const User = require('../models/userModel');

  // Update or insert live location
  const liveLocation = await LiveLocation.findOneAndUpdate(
    { memberId },
    { latitude, longitude, updatedAt: new Date() },
    { upsert: true, new: true }
  );

  const member = await User.findById(memberId);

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
    const now = new Date();

    if (!route.wrongRouteDeviations) {
      route.wrongRouteDeviations = [];
    }
    if (!route.wrongRoutePoints) {
      route.wrongRoutePoints = [];
    }

    if (alertStatus.outOfRoute) {
      route.status = 'off_route';
      route.wrongRoutePoints.push({
        latitude,
        longitude,
        timestamp: now
      });

      if (previousStatus !== 'off_route') {
        // Transition from on-route to off-route: create a NEW separate deviation history
        alertStatus.newlyTriggered = true;
        route.wrongRouteDeviations.push({
          startTime: now,
          points: [{ latitude, longitude, timestamp: now }]
        });
      } else {
        // Continuously append to current active deviation history segment
        let activeDev = route.wrongRouteDeviations[route.wrongRouteDeviations.length - 1];
        if (!activeDev || activeDev.endTime) {
          route.wrongRouteDeviations.push({
            startTime: now,
            points: [{ latitude, longitude, timestamp: now }]
          });
        } else {
          activeDev.points.push({ latitude, longitude, timestamp: now });
        }
        alertStatus.newlyTriggered = false;
      }
    } else {
      // Return to assigned route: stop recording current deviation
      if (previousStatus === 'off_route') {
        const activeDev = route.wrongRouteDeviations[route.wrongRouteDeviations.length - 1];
        if (activeDev && !activeDev.endTime) {
          activeDev.endTime = now;
        }
      }
      route.status = 'active';
      alertStatus.newlyTriggered = false;
    }
    await route.save();

    // Also sync off-route points and deviations to the latest RouteHistory record for permanent persistence
    const RouteHistory = require('../models/routeHistoryModel');
    const latestHistory = await RouteHistory.findOne({ memberId }).sort({ assignedAt: -1 });
    if (latestHistory) {
      latestHistory.wrongRoutePoints = route.wrongRoutePoints;
      latestHistory.wrongRouteDeviations = route.wrongRouteDeviations;
      latestHistory.status = route.status;
      await latestHistory.save();
    }
  }

  return {
    liveLocation,
    route,
    alertStatus,
    memberEmail: member ? member.email : '',
    memberName: member ? member.name : ''
  };
};


module.exports = {
  assignRoute,
  getMemberRoute,
  updateLiveLocation
};
