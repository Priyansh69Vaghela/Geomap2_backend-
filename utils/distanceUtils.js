// Calculate Haversine Distance in meters between two lat/lng coordinates
const haversineDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
};

// Calculate minimum perpendicular distance (meters) from point P to line segment S -> E
const distanceFromRouteSegment = (pLat, pLng, sLat, sLng, eLat, eLng) => {
  const R = 6371000;
  const rad = Math.PI / 180;

  // Convert to planar projection relative to start point
  const xP = (pLng - sLng) * Math.cos(((sLat + pLat) / 2) * rad) * rad * R;
  const yP = (pLat - sLat) * rad * R;

  const xE = (eLng - sLng) * Math.cos(((sLat + eLat) / 2) * rad) * rad * R;
  const yE = (eLat - sLat) * rad * R;

  const segLenSq = xE * xE + yE * yE;

  if (segLenSq === 0) {
    return haversineDistanceMeters(pLat, pLng, sLat, sLng);
  }

  // Projection parameter t (clamped to 0..1 for line segment bounds)
  let t = (xP * xE + yP * yE) / segLenSq;
  t = Math.max(0, Math.min(1, t));

  // Projected point on segment
  const projX = t * xE;
  const projY = t * yE;

  const dx = xP - projX;
  const dy = yP - projY;

  return Math.sqrt(dx * dx + dy * dy);
};

// Check if user is out of route (threshold: 50 meters for precise detection)
const isOutOfRoute = (pLat, pLng, sLat, sLng, eLat, eLng, thresholdMeters = 50) => {
  const distance = distanceFromRouteSegment(pLat, pLng, sLat, sLng, eLat, eLng);
  return {
    outOfRoute: distance > thresholdMeters,
    distanceMeters: Math.round(distance)
  };
};

module.exports = {
  haversineDistanceMeters,
  distanceFromRouteSegment,
  isOutOfRoute
};
