/**
 * Device recognition and history management.
 */

const registerDevice = (user, deviceData) => {
  const { deviceId, deviceName, userAgent } = deviceData;

  if (!deviceId) return null;

  const existingIndex = user.devices.findIndex((d) => d.deviceId === deviceId);

  if (existingIndex >= 0) {
    user.devices[existingIndex].lastUsedAt = new Date();
    if (deviceName) user.devices[existingIndex].deviceName = deviceName;
    if (userAgent) user.devices[existingIndex].userAgent = userAgent;
    return user.devices[existingIndex];
  }

  const newDevice = {
    deviceId,
    deviceName: deviceName || 'Unknown Device',
    userAgent,
    lastUsedAt: new Date(),
    isTrusted: false,
  };

  user.devices.push(newDevice);
  return newDevice;
};

const isKnownDevice = (user, deviceId) => {
  if (!deviceId) return false;
  return user.devices.some((d) => d.deviceId === deviceId);
};

const trustDevice = (user, deviceId) => {
  const device = user.devices.find((d) => d.deviceId === deviceId);
  if (device) {
    device.isTrusted = true;
    return device;
  }
  return null;
};

const getDeviceHistory = (user) => {
  return user.devices.sort(
    (a, b) => new Date(b.lastUsedAt) - new Date(a.lastUsedAt)
  );
};

module.exports = {
  registerDevice,
  isKnownDevice,
  trustDevice,
  getDeviceHistory,
};
