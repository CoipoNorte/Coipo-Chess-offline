import { openDB, DBSchema } from 'idb';

interface CoipoChessDB extends DBSchema {
  scores: {
    key: number;
    value: {
      id?: number;
      date: string;
      result: string;
      difficulty: string;
      moves: number;
      timestamp: number;
    };
    indexes: { 'by-date': string };
  };
  settings: {
    key: string;
    value: {
      key: string;
      value: string;
    };
  };
  puzzleProgress: {
    key: string;
    value: {
      puzzleId: string;
      solved: boolean;
      attempts: number;
      rating: number;
    };
  };
  customAssets: {
    key: string;
    value: {
      id: string;
      type: 'board' | 'piece';
      name: string;
      data: string; // base64 image data
      timestamp: number;
    };
  };
}

const DB_NAME = 'coipo-chess';
const DB_VERSION = 1;

export async function getDB() {
  return openDB<CoipoChessDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('scores')) {
        const scoreStore = db.createObjectStore('scores', {
          keyPath: 'id',
          autoIncrement: true,
        });
        scoreStore.createIndex('by-date', 'date');
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('puzzleProgress')) {
        db.createObjectStore('puzzleProgress', { keyPath: 'puzzleId' });
      }
      if (!db.objectStoreNames.contains('customAssets')) {
        db.createObjectStore('customAssets', { keyPath: 'id' });
      }
    },
  });
}

// Score operations
export async function saveScore(score: { date: string; result: string; difficulty: string; moves: number }) {
  const db = await getDB();
  await db.add('scores', { ...score, timestamp: Date.now() });
}

export async function getScores(limit = 50) {
  const db = await getDB();
  const all = await db.getAll('scores');
  return all.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).slice(0, limit);
}

// Settings operations
export async function saveSetting(key: string, value: string) {
  const db = await getDB();
  await db.put('settings', { key, value });
}

export async function getSetting(key: string): Promise<string | undefined> {
  const db = await getDB();
  const result = await db.get('settings', key);
  return result?.value;
}

// Puzzle progress
export async function savePuzzleProgress(puzzleId: string, solved: boolean, attempts: number, rating: number) {
  const db = await getDB();
  await db.put('puzzleProgress', { puzzleId, solved, attempts, rating });
}

export async function getPuzzleProgress(puzzleId: string) {
  const db = await getDB();
  return db.get('puzzleProgress', puzzleId);
}

// Custom assets
export async function saveCustomAsset(id: string, type: 'board' | 'piece', name: string, data: string) {
  const db = await getDB();
  await db.put('customAssets', { id, type, name, data, timestamp: Date.now() });
}

export async function getCustomAssets(type: 'board' | 'piece') {
  const db = await getDB();
  const all = await db.getAll('customAssets');
  return all.filter(a => a.type === type);
}

export async function deleteCustomAsset(id: string) {
  const db = await getDB();
  await db.delete('customAssets', id);
}
