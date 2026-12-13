const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'workflow.db');
// Seed data is only meant for a brand-new board. If the database file already
// exists it belongs to the user, even when all columns have been deleted.
const isNewDatabase = !fs.existsSync(dbPath);
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS columns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      position INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      column_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      label_color TEXT DEFAULT '',
      position INTEGER NOT NULL,
      llm_include INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (column_id) REFERENCES columns(id) ON DELETE CASCADE
    );
  `);

  // Migration for existing databases
  const cardColumns = db.prepare("PRAGMA table_info(cards)").all();
  const hasLlmInclude = cardColumns.some((col) => col.name === 'llm_include');
  if (!hasLlmInclude) {
    db.exec('ALTER TABLE cards ADD COLUMN llm_include INTEGER NOT NULL DEFAULT 0');
  }

  const columnCount = db.prepare('SELECT COUNT(*) AS count FROM columns').get().count;
  if (isNewDatabase && columnCount === 0) {
    seed();
  }
}

function seed() {
  const insertColumn = db.prepare('INSERT INTO columns (title, position) VALUES (?, ?)');
  const insertCard = db.prepare(
    'INSERT INTO cards (column_id, title, description, label_color, position) VALUES (?, ?, ?, ?, ?)'
  );

  const seedTx = db.transaction(() => {
    const todoId = insertColumn.run('To Do', 0).lastInsertRowid;
    const doingId = insertColumn.run('In Progress', 1).lastInsertRowid;
    const doneId = insertColumn.run('Done', 2).lastInsertRowid;

    insertCard.run(
      todoId,
      'Welcome to the board',
      'This is a sample card. Click it to edit its details or add a label.',
      '#4f8ef7',
      0
    );
    insertCard.run(
      todoId,
      'Add a new card',
      'Use the "+ Card" button at the top of a column to create a new task.',
      '#2ecc71',
      1
    );
    insertCard.run(
      todoId,
      'Try drag & drop',
      'Drag this card to another column or to a different position.',
      '#e67e22',
      2
    );

    insertCard.run(
      doingId,
      'Refine the design',
      'Adjust colors, spacing, and typography so the board is pleasant to read.',
      '#9b59b6',
      0
    );
    insertCard.run(
      doingId,
      'Test the API',
      'Exercise the REST endpoints with real requests: create, update, move, and delete.',
      '#f1c40f',
      1
    );

    insertCard.run(
      doneId,
      'Set up the project',
      'The Express server, SQLite database, and static files are ready.',
      '#2ecc71',
      0
    );
  });

  seedTx();
}

function getBoard() {
  const columns = db.prepare('SELECT id, title, position FROM columns ORDER BY position ASC, id ASC').all();
  const cards = db
    .prepare(
      'SELECT id, column_id, title, description, label_color, position, llm_include FROM cards ORDER BY position ASC, id ASC'
    )
    .all();

  const cardsByColumn = new Map();
  for (const col of columns) {
    cardsByColumn.set(col.id, []);
  }
  for (const card of cards) {
    if (!cardsByColumn.has(card.column_id)) {
      cardsByColumn.set(card.column_id, []);
    }
    cardsByColumn.get(card.column_id).push(card);
  }

  return columns.map((col) => ({
    ...col,
    cards: cardsByColumn.get(col.id) || []
  }));
}

function createColumn(title) {
  const posRow = db.prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM columns').get();
  const position = posRow.maxPos + 1;
  const info = db.prepare('INSERT INTO columns (title, position) VALUES (?, ?)').run(title, position);
  return db.prepare('SELECT id, title, position FROM columns WHERE id = ?').get(info.lastInsertRowid);
}

function getColumn(id) {
  return db.prepare('SELECT id, title, position FROM columns WHERE id = ?').get(id);
}

function updateColumn(id, title) {
  const info = db.prepare('UPDATE columns SET title = ? WHERE id = ?').run(title, id);
  if (info.changes === 0) return null;
  return getColumn(id);
}

function deleteColumn(id) {
  const info = db.prepare('DELETE FROM columns WHERE id = ?').run(id);
  return info.changes > 0;
}

function createCard(columnId, title) {
  const posRow = db
    .prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM cards WHERE column_id = ?')
    .get(columnId);
  const position = posRow.maxPos + 1;
  const info = db
    .prepare('INSERT INTO cards (column_id, title, description, label_color, position, llm_include) VALUES (?, ?, ?, ?, ?, ?)')
    .run(columnId, title, '', '', position, 0);
  return getCard(info.lastInsertRowid);
}

function getCard(id) {
  return db
    .prepare('SELECT id, column_id, title, description, label_color, position, llm_include FROM cards WHERE id = ?')
    .get(id);
}

function updateCard(id, { title, description, label_color, llm_include }) {
  const existing = getCard(id);
  if (!existing) return null;
  const nextTitle = title !== undefined ? title : existing.title;
  const nextDescription = description !== undefined ? description : existing.description;
  const nextLabel = label_color !== undefined ? label_color : existing.label_color;
  const nextLlmInclude = llm_include !== undefined ? (llm_include ? 1 : 0) : existing.llm_include;
  db.prepare('UPDATE cards SET title = ?, description = ?, label_color = ?, llm_include = ? WHERE id = ?').run(
    nextTitle,
    nextDescription,
    nextLabel,
    nextLlmInclude,
    id
  );
  return getCard(id);
}

function deleteCard(id) {
  const card = getCard(id);
  if (!card) return false;

  const tx = db.transaction(() => {
    db.prepare('DELETE FROM cards WHERE id = ?').run(id);
    db.prepare(
      'UPDATE cards SET position = position - 1 WHERE column_id = ? AND position > ?'
    ).run(card.column_id, card.position);
  });
  tx();
  return true;
}

function sanitizeLabelColor(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (trimmed === '') return '';
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : '';
}

function normalizeLlmInclude(value) {
  if (value === 1 || value === true || value === '1') return 1;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === 'yes' || v === 'on' || v === 'llm') return 1;
  }
  return 0;
}

function importBoard(normalizedColumns, mode = 'append') {
  const columns = Array.isArray(normalizedColumns) ? normalizedColumns : [];

  const tx = db.transaction(() => {
    let startPosition = 0;

    if (mode === 'replace') {
      db.prepare('DELETE FROM cards').run();
      db.prepare('DELETE FROM columns').run();
      db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('cards', 'columns')").run();
    } else {
      const posRow = db.prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM columns').get();
      startPosition = posRow.maxPos + 1;
    }

    const insertColumn = db.prepare('INSERT INTO columns (title, position) VALUES (?, ?)');
    const insertCard = db.prepare(
      'INSERT INTO cards (column_id, title, description, label_color, position, llm_include) VALUES (?, ?, ?, ?, ?, ?)'
    );

    let cardCount = 0;

    columns.forEach((column, columnIndex) => {
      const title =
        column && typeof column.title === 'string' && column.title.trim() !== ''
          ? column.title.trim()
          : 'Untitled';
      const columnId = insertColumn.run(title, startPosition + columnIndex).lastInsertRowid;
      const cards = column && Array.isArray(column.cards) ? column.cards : [];
      let position = 0;

      for (const card of cards) {
        if (!card || typeof card !== 'object') continue;
        const cardTitle =
          typeof card.title === 'string' && card.title.trim() !== '' ? card.title.trim() : '';
        if (!cardTitle) continue;

        const description = typeof card.description === 'string' ? card.description : '';
        const labelColor = sanitizeLabelColor(card.label_color);
        const llmInclude = normalizeLlmInclude(card.llm_include);

        insertCard.run(columnId, cardTitle, description, labelColor, position, llmInclude);
        position += 1;
        cardCount += 1;
      }
    });

    return { columns: columns.length, cards: cardCount };
  });

  return tx();
}

function moveCard(id, targetColumnId, targetPosition) {
  const tx = db.transaction(() => {
    const card = getCard(id);
    if (!card) return { error: 'not_found' };

    const targetColumn = getColumn(targetColumnId);
    if (!targetColumn) return { error: 'column_not_found' };

    const sourceColumnId = card.column_id;
    const oldPosition = card.position;

    // Remove from source column: close the gap
    db.prepare(
      'UPDATE cards SET position = position - 1 WHERE column_id = ? AND position > ?'
    ).run(sourceColumnId, oldPosition);

    // Adjust target position when moving within the same column
    let newPosition = targetPosition;
    if (sourceColumnId === targetColumnId && oldPosition < targetPosition) {
      newPosition = targetPosition - 1;
    }

    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM cards WHERE column_id = ?')
      .get(targetColumnId);
    const maxPos = countRow.count; // after removal from source (if same column) this is the insert-at-end index
    if (newPosition < 0) newPosition = 0;
    if (newPosition > maxPos) newPosition = maxPos;

    // Make room in target column
    db.prepare(
      'UPDATE cards SET position = position + 1 WHERE column_id = ? AND position >= ?'
    ).run(targetColumnId, newPosition);

    db.prepare('UPDATE cards SET column_id = ?, position = ? WHERE id = ?').run(
      targetColumnId,
      newPosition,
      id
    );

    return { card: getCard(id) };
  });

  return tx();
}

module.exports = {
  db,
  init,
  getBoard,
  createColumn,
  getColumn,
  updateColumn,
  deleteColumn,
  createCard,
  getCard,
  updateCard,
  deleteCard,
  moveCard,
  importBoard
};
