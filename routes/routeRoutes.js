const express = require('express');
const router = express.Router();
const routeController = require('../controllers/routeController');
const { protect, adminOnly, memberOnly } = require('../middleware/authMiddleware');

// Admin Route Assignment & Live Map Routes
router.get('/routes', protect, adminOnly, routeController.renderRoutesPage);
router.post('/routes/assign', protect, adminOnly, routeController.handleAssignRoute);
router.get('/tracking', protect, adminOnly, routeController.renderLiveTrackingPage);

// Member Route & Location Sharing Routes
router.get('/my-route', protect, memberOnly, routeController.renderMemberRoutePage);
router.get('/share-location', protect, memberOnly, routeController.renderShareLocationPage);

// JSON API Endpoints
router.post('/api/location/update', protect, routeController.apiUpdateLocation);
router.get('/api/location/group-locations', protect, adminOnly, routeController.apiGetGroupLocations);
router.get('/api/location/wrong-route-history/:memberId', protect, routeController.apiGetWrongRouteHistory);

// Route History Routes (Admin only)
router.get('/route-history', protect, adminOnly, routeController.renderRouteHistoryPage);
router.get('/route-history/:historyId', protect, adminOnly, routeController.renderRouteHistoryViewerPage);

module.exports = router;

