const mongoose = require('mongoose');

// Route History Schema representing historical route assignments
const routeHistorySchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    memberName: {
      type: String,
      required: true
    },
    memberEmail: {
      type: String,
      required: true
    },
    startLatitude: {
      type: Number,
      required: true
    },
    startLongitude: {
      type: Number,
      required: true
    },
    endLatitude: {
      type: Number,
      required: true
    },
    endLongitude: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['assigned', 'active', 'completed', 'off_route'],
      default: 'assigned'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    wrongRoutePoints: [
      {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        timestamp: { type: Date, default: Date.now }
      }
    ],
    wrongRouteDeviations: [
      {
        startTime: { type: Date, default: Date.now },
        endTime: { type: Date },
        points: [
          {
            latitude: { type: Number, required: true },
            longitude: { type: Number, required: true },
            timestamp: { type: Date, default: Date.now }
          }
        ]
      }
    ]
  },
  {
    timestamps: true
  }
);

const RouteHistory = mongoose.model('RouteHistory', routeHistorySchema);
module.exports = RouteHistory;
