const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'workflow.db');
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
      FOREIGN KEY (column_id) REFERENCES columns(id) ON DELETE CASCADE
    );
  `);

  const columnCount = db.prepare('SELECT COUNT(*) AS count FROM columns').get().count;
  if (columnCount === 0) {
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
    const doingId = insertColumn.run('In Arbeit', 1).lastInsertRowid;
    const doneId = insertColumn.run('Erledigt', 2).lastInsertRowid;

    insertCard.run(
      todoId,
      'Willkommen im Board',
      'Dies ist eine Beispielkarte. Klicke auf sie, um Details zu bearbeiten oder ein Label zu setzen.',
      '#4f8ef7',
      0
    );
    insertCard.run(
      todoId,
      'Neue Karte anlegen',
      'Nutze den Button "+ Karte" oben in einer Spalte, um eine neue Aufgabe zu erstellen.',
      '#2ecc71',
      1
    );
    insertCard.run(
      todoId,
      'Drag & Drop ausprobieren',
      'Ziehe diese Karte per Drag-and-Drop in eine andere Spalte oder an eine andere Position.',
      '#e67e22',
      2
    );

    insertCard.run(
      doingId,
      'Design verfeinern',
      'Farben, Abstände und Typografie so anpassen, dass das Board angenehm zu lesen ist.',
      '#9b59b6',
      0
    );
    insertCard.run(
      doingId,
      'API testen',
      'Die REST-Endpunkte mit echten Anfragen prüfen: Anlegen, Bearbeiten, Verschieben, Löschen.',
      '#f1c40f',
      1
    );

    insertCard.run(
      doneId,
      'Projekt aufsetzen',
      'Express-Server, SQLite-Datenbank und statische Dateien wurden eingerichtet.',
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
      'SELECT id, column_id, title, description, label_color, position FROM cards ORDER BY position ASC, id ASC'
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
    .prepare('INSERT INTO cards (column_id, title, description, label_color, position) VALUES (?, ?, ?, ?, ?)')
    .run(columnId, title, '', '', position);
  return getCard(info.lastInsertRowid);
}

function getCard(id) {
  return db
    .prepare('SELECT id, column_id, title, description, label_color, position FROM cards WHERE id = ?')
    .get(id);
}

function updateCard(id, { title, description, label_color }) {
  const existing = getCard(id);
  if (!existing) return null;
  const nextTitle = title !== undefined ? title : existing.title;
  const nextDescription = description !== undefined ? description : existing.description;
  const nextLabel = label_color !== undefined ? label_color : existing.label_color;
  db.prepare('UPDATE cards SET title = ?, description = ?, label_color = ? WHERE id = ?').run(
    nextTitle,
    nextDescription,
    nextLabel,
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
  moveCard
};
