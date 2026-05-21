import * as Battery from 'expo-battery';

export async function canRunBackgroundSync() {
  const [batteryLevel, batteryState] = await Promise.all([
    Battery.getBatteryLevelAsync(),
    Battery.getBatteryStateAsync(),
  ]);

  const criticallyLow = batteryLevel >= 0 && batteryLevel <= 0.15;
  const charging =
    batteryState === Battery.BatteryState.CHARGING ||
    batteryState === Battery.BatteryState.FULL;

  return {
    allowed: !criticallyLow || charging,
    batteryLevel,
    charging,
    reason: criticallyLow && !charging ? 'Battery is critically low. Background sync paused.' : '',
  };
}
