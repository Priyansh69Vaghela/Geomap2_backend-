const mongoose = require('mongoose');

// Route Schema representing assigned safe route for a family member
const routeSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    startLatitude: {
      type: Number,
      required: [true, 'Start latitude is required']
    },
    startLongitude: {
      type: Number,
      required: [true, 'Start longitude is required']
    },
    endLatitude: {
      type: Number,
      required: [true, 'End latitude is required']
    },
    endLongitude: {
      type: Number,
      required: [true, 'End longitude is required']
    },
    status: {
      type: String,
      enum: ['assigned', 'active', 'completed', 'off_route'],
      default: 'assigned'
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

const Route = mongoose.model('Route', routeSchema);
module.exports = Route;
