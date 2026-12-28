/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite';

import { createWriteQueue, type Database, type SqlValue, type Writer } from '../database';

/** Real SQLite for tests. Pass a file path to test closing and reopening. */
export function openTestDatabase(path = ':memory:'): Database & { close: () => void } {
  const sqlite = new DatabaseSync(path);
  sqlite.exec('PRAGMA foreign_keys = ON');

  const writer: Writer = {
    all: async <T>(sql: string, params: SqlValue[] = []) => sqlite.prepare(sql).all(...params) as T[],
    first: async <T>(sql: string, params: SqlValue[] = []) => (sqlite.prepare(sql).get(...params) ?? null) as T | null,
    run: async (sql, params = []) => {
      sqlite.prepare(sql).run(...params);
    },
    exec: async (script) => sqlite.exec(script),
  };
  const enqueue = createWriteQueue();

  return {
    all: writer.all,
    first: writer.first,
    write: (task) =>
      enqueue(async () => {
        sqlite.exec('BEGIN');
        try {
          const result = await task(writer);
          sqlite.exec('COMMIT');
          return result;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      }),
    close: () => sqlite.close(),
  };
}
