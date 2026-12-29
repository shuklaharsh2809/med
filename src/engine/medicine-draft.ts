import { tidyAmount } from './stock';
import type { Medicine } from './types';

/** What the Add and Edit form holds. Amounts stay as typed text until they are saved. */
export type MedicineDraft = Pick<Medicine, 'name' | 'doseText' | 'unit' | 'times' | 'startDate' | 'endDate'> & {
  // These start empty: guessing them could put a wrong instruction in front of the patient.
  food: Medicine['food'] | null;
  expiryDate: string | null;
  qtyPerDose: string;
  stock: string;
};

export type DraftProblem =
  | 'name'
  | 'doseText'
  | 'food'
  | 'noTimes'
  | 'sameTime'
  | 'endDate'
  | 'qtyPerDose'
  | 'stock'
  | 'expiryDate';

export function emptyDraft(today: string): MedicineDraft {
  return {
    name: '',
    doseText: '',
    food: null,
    times: [],
    startDate: today,
    endDate: null,
    unit: 'tablet',
    qtyPerDose: '1',
    stock: '',
    expiryDate: null,
  };
}

export function draftOf(medicine: Medicine): MedicineDraft {
  const { name, doseText, food, times, startDate, endDate, unit, expiryDate } = medicine;
  const amounts = { qtyPerDose: String(medicine.qtyPerDose), stock: String(medicine.stock) };
  return { name, doseText, food, times, startDate, endDate, unit, expiryDate, ...amounts };
}

/** Null for anything that is not a plain number of 0 or more, such as "1,5" or "-1". */
function parseAmount(text: string) {
  return /^(\d+\.?\d*|\.\d+)$/.test(text.trim()) ? Number(text) : null;
}

/** Everything to correct before saving, in the order the form shows it. */
export function findProblems(draft: MedicineDraft): DraftProblem[] {
  const checks: [DraftProblem, boolean][] = [
    ['name', draft.name.trim() === ''],
    ['doseText', draft.doseText.trim() === ''],
    ['food', draft.food === null],
    ['noTimes', draft.times.length === 0],
    ['sameTime', new Set(draft.times).size < draft.times.length],
    ['endDate', draft.endDate !== null && draft.endDate < draft.startDate],
    ['qtyPerDose', !parseAmount(draft.qtyPerDose)],
    ['stock', parseAmount(draft.stock) === null],
    ['expiryDate', draft.expiryDate === null],
  ];
  return checks.filter(([, isWrong]) => isWrong).map(([problem]) => problem);
}

function valuesOf(draft: MedicineDraft) {
  const { food, expiryDate } = draft;
  const qtyPerDose = parseAmount(draft.qtyPerDose);
  const stock = parseAmount(draft.stock);
  if (food === null || expiryDate === null || !qtyPerDose || stock === null) {
    throw new Error('Check the draft with findProblems before saving it');
  }
  return { ...draft, name: draft.name.trim(), doseText: draft.doseText.trim(), food, expiryDate, qtyPerDose, stock };
}

export function newMedicine(draft: MedicineDraft, ids: Pick<Medicine, 'id' | 'patientId'>, now: number): Medicine {
  return { ...ids, ...valuesOf(draft), scheduleFrom: now, archivedAt: null };
}

/**
 * `opened` is the form as it was first shown. Stock is replaced only if the user changed it,
 * because a dose may have been confirmed while the form was open. For `from`, see `editStartsAt`.
 */
export function editMedicine(current: Medicine, opened: MedicineDraft, draft: MedicineDraft, from: number): Medicine {
  const values = valuesOf(draft);
  const stock = draft.stock === opened.stock ? current.stock : values.stock;
  return { ...current, ...values, stock, scheduleFrom: from };
}

export const addTime = (times: string[], time: string) => [...times, time].sort();

/** For the plus and minus buttons beside an amount. */
export function stepAmount(text: string, change: number) {
  return String(Math.max(Math.abs(change), tidyAmount((parseAmount(text) ?? 0) + change)));
}
