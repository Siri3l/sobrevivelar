import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { HomeItem } from './api';

const channel = 'sobrevivelar-home';
const prefix = 'sobrevivelar:home:';
let queue: Promise<unknown> = Promise.resolve();

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
    }),
  });
}

const key = (userId: string) => prefix + userId;
const granted = (permissions: Notifications.NotificationPermissionsStatus) =>
  permissions.granted || permissions.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

export async function enableReminders(userId: string) {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(channel, { name: 'Lembretes da casa', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (!granted(permission)) return false;
  await AsyncStorage.setItem(key(userId), 'true');
  return true;
}

export async function remindersEnabled(userId: string) {
  return Platform.OS !== 'web' && await AsyncStorage.getItem(key(userId)) === 'true' &&
    granted(await Notifications.getPermissionsAsync());
}

export async function disableReminders(userId: string) {
  await AsyncStorage.removeItem(key(userId));
  await syncReminders(null, []);
}

function scheduleTime(item: HomeItem, now: number) {
  if (!item.notify || item.done || !item.dueOn) return null;
  const [year, month, day] = item.dueOn.split('-').map(Number);
  const due = new Date(year, month - 1, day, 9);
  if (item.kind === 'stock') {
    const early = new Date(due);
    early.setDate(early.getDate() - 3);
    if (early.getTime() > now) return early;
  }
  return due.getTime() > now ? due : null;
}

export function syncReminders(userId: string | null, items: HomeItem[]) {
  if (Platform.OS === 'web') return Promise.resolve();
  const sync = async () => {
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    const previous = pending.filter((job) => job.identifier.startsWith(prefix));
    const enabled = userId !== null && await remindersEnabled(userId);
    const now = Date.now();
    const schedule = enabled ? items.flatMap((item) => {
      const date = scheduleTime(item, now);
      return date ? [{ item, date, id: prefix + userId + ':' + item.id }] : [];
    }).sort((first, second) => first.date.getTime() - second.date.getTime()).slice(0, 50) : [];
    const match = (item: HomeItem, date: Date) => item.title + '|' + date.getTime();
    for (const job of previous) {
      const keep = schedule.find((desired) => desired.id === job.identifier);
      if (!keep || job.content.data?.stamp !== match(keep.item, keep.date)) {
        await Notifications.cancelScheduledNotificationAsync(job.identifier);
      }
    }
    for (const { item, date, id } of schedule) {
      const stamp = match(item, date);
      if (previous.some((job) => job.identifier === id && job.content.data?.stamp === stamp)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: {
          title: item.kind === 'stock' ? 'Atenção à validade' : item.kind === 'expense' ? 'Conta a vencer' : 'Lembrete da casa',
          body: item.title, data: { stamp },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: channel },
      });
    }
  };
  const pending = queue.then(sync, sync);
  queue = pending;
  return pending;
}
