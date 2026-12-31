import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { addPrescription, deletePrescription, listPrescriptions } from '@/data/prescriptions';
import { useDatabase } from '@/data/StorageProvider';
import type { Prescription } from '@/engine/types';
import type { TextKey } from '@/i18n/en';

import { deletePhoto, takeLeftoverPhoto, takePhoto, type PhotoSource } from './photos';

/** `prescriptions` is null until they are loaded. */
export function usePrescriptions() {
  const database = useDatabase();
  const [prescriptions, setPrescriptions] = useState<Prescription[] | null>(null);
  const [problem, setProblem] = useState<TextKey | null>(null);
  const isBusy = useRef(false);

  /** Runs one change at a time, so a double tap cannot open two cameras. */
  const run = useCallback(
    async (task: () => Promise<TextKey | null>, failed: TextKey) => {
      if (isBusy.current) return false;
      isBusy.current = true;
      let result: TextKey | null;
      try {
        result = await task();
        setPrescriptions(await listPrescriptions(database));
      } catch (error) {
        console.error('Could not update prescriptions', error);
        result = failed;
      }
      isBusy.current = false;
      setProblem(result);
      return result === null;
    },
    [database],
  );

  const save = useCallback(
    async (photo: { fileName: string } | null) => {
      if (!photo) return;
      try {
        await addPrescription(database, photo.fileName, Date.now());
      } catch (error) {
        deletePhoto(photo.fileName);
        throw error;
      }
    },
    [database],
  );

  // Every time the screen comes into view, because a photo may have been deleted on the other one.
  useFocusEffect(
    useCallback(() => {
      const leftover = takeLeftoverPhoto(Date.now());
      const load = () =>
        run(async () => {
          await save(await leftover);
          return null;
        }, 'prescriptions.failed');
      leftover.then(load, load);
    }, [run, save]),
  );

  return {
    prescriptions,
    problem,
    add: (source: PhotoSource) =>
      run(async () => {
        const photo = await takePhoto(source, Date.now());
        if (photo === 'cameraOff') return 'prescriptions.cameraOff';
        await save(photo);
        return null;
      }, 'prescriptions.failed'),
    remove: ({ id, fileUri }: Prescription) =>
      run(async () => {
        await deletePrescription(database, id);
        deletePhoto(fileUri);
        return null;
      }, 'error.save'),
  };
}
