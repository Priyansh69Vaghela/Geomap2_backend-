const mongoose = require('mongoose');

// Live Location Schema tracking real-time coordinates of family members
const liveLocationSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true // Each member has one active live location record
    },
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }
);

const LiveLocation = mongoose.model('LiveLocation', liveLocationSchema);
module.exports = LiveLocation;
