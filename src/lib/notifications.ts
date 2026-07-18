import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const REMINDER_OFFSETS_DAYS = [30, 7, 1];

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Připomínky expirací',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

async function ensurePermissions(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Naplánuje připomínky 30/7/1 den před expirací; termíny v minulosti přeskočí. */
export async function scheduleReminders(title: string, expiresAt: string): Promise<string[]> {
  if (Platform.OS === 'web') return [];

  await ensureAndroidChannel();
  const granted = await ensurePermissions();
  if (!granted) return [];

  const expirationDate = new Date(expiresAt);
  const ids: string[] = [];

  for (const daysBefore of REMINDER_OFFSETS_DAYS) {
    const triggerDate = new Date(expirationDate);
    triggerDate.setDate(triggerDate.getDate() - daysBefore);
    triggerDate.setHours(9, 0, 0, 0);
    if (triggerDate.getTime() <= Date.now()) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: daysBefore === 1 ? 'Vyprší zítra' : `Vyprší za ${daysBefore} dní`,
        body: title,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    });
    ids.push(id);
  }

  return ids;
}

export async function cancelReminders(ids: string[]) {
  await Promise.all(ids.map(id => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
}
