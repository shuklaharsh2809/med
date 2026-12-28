export type Announcement = { key: string; text: string | null };

type Player = {
  playChime: () => Promise<void>;
  /** Finishes when the voice stops, for any reason. */
  speak: (text: string) => Promise<void>;
  stop: () => void;
};

/** Plays each announcement once, one after another: the chime, then the voice. */
export function createAnnouncer(player: Player) {
  const announced = new Set<string>();
  let wanted: Announcement[] = [];
  let current: string | null = null;

  const isWanted = (key: string) => wanted.some((item) => item.key === key);

  async function run() {
    if (current !== null) return;
    for (;;) {
      const next = wanted.find((item) => !announced.has(item.key));
      if (!next) return;
      announced.add(next.key);
      current = next.key;
      try {
        await player.playChime();
        if (next.text !== null && isWanted(next.key)) await player.speak(next.text);
      } catch (error) {
        // The reminder is still on screen, so carry on with the next one.
        console.error('Could not play the reminder', error);
      } finally {
        current = null;
      }
    }
  }

  /** Give it everything that is due now. Anything no longer listed goes quiet. */
  return (items: Announcement[]) => {
    wanted = items;
    if (current !== null && !isWanted(current)) player.stop();
    return run();
  };
}
