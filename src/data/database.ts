export type SqlValue = string | number | null;

export type Reader = {
  all: <T>(sql: string, params?: SqlValue[]) => Promise<T[]>;
  first: <T>(sql: string, params?: SqlValue[]) => Promise<T | null>;
};

export type Writer = Reader & {
  run: (sql: string, params?: SqlValue[]) => Promise<void>;
  exec: (script: string) => Promise<void>;
};

/**
 * Changes are only possible inside `write`, which is one transaction: all of it is saved, or none.
 * Do not call `write` from inside `write`; pass the Writer along instead.
 */
export type Database = Reader & {
  write: <T>(task: (writer: Writer) => Promise<T>) => Promise<T>;
};

/** Runs writes one after another, so one write can never land inside another's transaction. */
export function createWriteQueue() {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const result = last.then(task);
    // The caller handles a failure; the queue only needs to move on.
    last = result.catch(() => undefined);
    return result;
  };
}

export async function updateRow(writer: Writer, table: string, id: string, changes: Record<string, SqlValue>) {
  const columns = Object.keys(changes).map((column) => `${column} = ?`);
  await writer.run(`UPDATE ${table} SET ${columns.join(', ')} WHERE id = ?`, [...Object.values(changes), id]);
}

export async function insertRow(writer: Writer, table: string, row: Record<string, SqlValue>) {
  const columns = Object.keys(row);
  const marks = columns.map(() => '?').join(', ');
  await writer.run(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${marks})`, Object.values(row));
}
