import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

const LONGEST_MS = 4000;

let player: AudioPlayer | null = null;
let finishCurrent: (() => void) | null = null;

/** Finishes when the chime ends or is stopped. */
export async function playChime() {
  player ??= createAudioPlayer(require('../../assets/sounds/reminder_chime.wav'));
  const chime = player;
  await chime.seekTo(0);
  await new Promise<void>((resolve) => {
    const subscription = chime.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) finish();
    });
    const timer = setTimeout(() => finish(), LONGEST_MS);
    const finish = () => {
      clearTimeout(timer);
      subscription.remove();
      finishCurrent = null;
      resolve();
    };
    finishCurrent = finish;
    chime.play();
  });
}

export function stopChime() {
  player?.pause();
  finishCurrent?.();
}
