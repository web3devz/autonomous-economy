import fs from 'fs';
import path from 'path';

const dataDir = path.resolve('./data');
const dbFile = path.join(dataDir, 'db.json');

const defaultState = {
  agents: [],
  tasks: [],
  bids: [],
  transactions: [],
  outputs: []
};

function ensureDb() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, JSON.stringify(defaultState, null, 2));
}

export function loadState() {
  ensureDb();
  return JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
}

export function saveState(state) {
  ensureDb();
  fs.writeFileSync(dbFile, JSON.stringify(state, null, 2));
}

export function withState(mutator) {
  const state = loadState();
  const result = mutator(state);
  saveState(state);
  return result;
}
