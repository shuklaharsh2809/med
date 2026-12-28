import { createAnnouncer } from './announcer';

/** A player whose sounds end only when the test says so. */
function setUp() {
  const log: string[] = [];
  let finish = () => {};
  const wait = (name: string) => {
    log.push(name);
    return new Promise<void>((resolve) => {
      finish = resolve;
    });
  };
  const announce = createAnnouncer({
    playChime: () => wait('chime'),
    speak: (text) => wait(text),
    stop: () => {
      log.push('stop');
      finish();
    },
  });
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  const end = async () => {
    finish();
    await settle();
  };
  return { log, announce, end, settle };
}

const a = { key: 'a', text: 'A' };
const b = { key: 'b', text: 'B' };

test('plays chime then voice, once, however often the screen refreshes', async () => {
  const { log, announce, end } = setUp();
  void announce([a]);
  void announce([a]);
  await end();
  await end();
  void announce([a]);
  await end();
  expect(log).toEqual(['chime', 'A']);
});

test('two due medicines are announced one after another', async () => {
  const { log, announce, end } = setUp();
  void announce([a, b]);
  await end();
  expect(log).toEqual(['chime', 'A']);
  await end();
  await end();
  await end();
  expect(log).toEqual(['chime', 'A', 'chime', 'B']);
});

test('confirming during the chime or voice stops it, and the next one still plays', async () => {
  const { log, announce, end, settle } = setUp();
  void announce([a, b]);
  void announce([b]);
  await settle();
  expect(log).toEqual(['chime', 'stop', 'chime']);
  await end();
  void announce([]);
  await settle();
  expect(log).toEqual(['chime', 'stop', 'chime', 'B', 'stop']);
});

test('only the chime plays when voice is off', async () => {
  const { log, announce, end } = setUp();
  void announce([{ key: 'a', text: null }]);
  await end();
  expect(log).toEqual(['chime']);
});

test('a sound that fails does not block later reminders', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  const speak = jest.fn(async () => {});
  const playChime = jest.fn().mockRejectedValueOnce(new Error('no sound')).mockResolvedValue(undefined);
  await createAnnouncer({ playChime, speak, stop: () => {} })([a, b]);
  expect(speak.mock.calls).toEqual([['B']]);
  error.mockRestore();
});
