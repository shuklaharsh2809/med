import * as Notifications from 'expo-notifications';

import { planNotifications } from '@/engine/notifications';
import { makeDose } from '@/engine/testing/fixtures';

import { dismissAnswered, syncNotifications } from './notifications';

jest.mock('expo-notifications', () => {
  const waiting = new Map<string, object>();
  return {
    AndroidImportance: { HIGH: 6 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationHandler: jest.fn(),
    getAllScheduledNotificationsAsync: jest.fn(async () => [...waiting.values()]),
    scheduleNotificationAsync: jest.fn(async (request: { identifier: string }) => waiting.set(request.identifier, request)),
    cancelScheduledNotificationAsync: jest.fn(async (id: string) => waiting.delete(id)),
    getPresentedNotificationsAsync: jest.fn(async () => []),
    dismissNotificationAsync: jest.fn(async () => {}),
  };
});

const mocked = jest.mocked(Notifications);
const start = Date.now() + 3_600_000;
const dose = makeDose({ scheduledAt: start, cycleStartAt: start });
const plan = planNotifications([dose], Date.now());
const waiting = async () => (await Notifications.getAllScheduledNotificationsAsync()).map((item) => item.content.title);

beforeEach(async () => {
  await syncNotifications([], 'en', true);
  jest.clearAllMocks();
});

test('schedules each reminder with sound, and changes nothing the second time', async () => {
  await syncNotifications(plan, 'en', true);
  expect(await waiting()).toEqual(['Time for your medicine', 'Reminder again']);
  expect(mocked.scheduleNotificationAsync.mock.calls[0][0]).toMatchObject({
    content: { body: 'Medicine A', sound: 'reminder_chime.wav' },
    trigger: { date: start, delivery: 'alarmClock' },
  });
  await syncNotifications(plan, 'en', true);
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(2);
});

test('answering a dose cancels what is waiting', async () => {
  await syncNotifications(plan, 'en', true);
  await syncNotifications(planNotifications([{ ...dose, takenAt: 1 }], Date.now()), 'en', true);
  expect(await waiting()).toEqual([]);
});

test('changing the language or allowing alarms sets the reminders again', async () => {
  await syncNotifications(plan, 'en', false);
  await syncNotifications(plan, 'en', true);
  expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(4);
  await syncNotifications(plan, 'hi', true);
  expect(await waiting()).toEqual(['आपकी दवा का समय हो गया है', 'फिर से याद दिला रहे हैं']);
});

test('clears shown notifications only for answered doses', async () => {
  const shown = (identifier: string, doseId: string) => ({ request: { identifier, content: { data: { doseId } } } });
  mocked.getPresentedNotificationsAsync.mockResolvedValue([shown('a_1', 'a'), shown('b_1', 'b')] as never);
  await dismissAnswered(new Set(['a']));
  expect(mocked.dismissNotificationAsync.mock.calls).toEqual([['b_1']]);
});
