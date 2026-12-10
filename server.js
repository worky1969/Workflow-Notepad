const path = require('path');
const fs = require('fs');
const express = require('express');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const CONFIG_PATH = path.join(__dirname, 'config.json');

const DEFAULT_CONFIG = {
  boardTitle: '',
  subtitle: '',
  language: 'de',
  theme: 'light',
  showTitle: true,
  showSubtitle: true
};

db.init();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readConfig() {
  try {
    if (!fs.existsSync(CONFIG_PATH)) {
      return { ...DEFAULT_CONFIG };
    }
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return sanitizeConfig(parsed);
  } catch (err) {
    console.error('Config lesen fehlgeschlagen, nutze Defaults:', err.message);
    return { ...DEFAULT_CONFIG };
  }
}

function sanitizeConfig(input) {
  const cfg = input && typeof input === 'object' ? input : {};
  const boardTitle = typeof cfg.boardTitle === 'string' ? cfg.boardTitle.trim().slice(0, 60) : DEFAULT_CONFIG.boardTitle;
  const subtitle = typeof cfg.subtitle === 'string' ? cfg.subtitle.trim().slice(0, 160) : DEFAULT_CONFIG.subtitle;
  const language = cfg.language === 'en' ? 'en' : 'de';
  const theme = cfg.theme === 'dark' ? 'dark' : 'light';
  const showTitle = typeof cfg.showTitle === 'boolean' ? cfg.showTitle : DEFAULT_CONFIG.showTitle;
  const showSubtitle = typeof cfg.showSubtitle === 'boolean' ? cfg.showSubtitle : DEFAULT_CONFIG.showSubtitle;

  return { boardTitle, subtitle, language, theme, showTitle, showSubtitle };
}

function writeConfig(config) {
  const clean = sanitizeConfig(config);
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(clean, null, 2) + '\n', 'utf8');
  return clean;
}

function parseId(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function parsePosition(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return null;
  return n;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function normalizeColor(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (trimmed === '') return '';
  const hex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  return hex.test(trimmed) ? trimmed : null;
}

// Config (stored in config.json)
app.get('/api/config', (req, res) => {
  try {
    const config = readConfig();
    res.json(config);
  } catch (err) {
    console.error('GET /api/config failed:', err);
    res.status(500).json({ error: 'Konfiguration konnte nicht geladen werden.' });
  }
});

app.put('/api/config', (req, res) => {
  try {
    const current = readConfig();
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    const next = {
      boardTitle: body.boardTitle !== undefined ? body.boardTitle : current.boardTitle,
      subtitle: body.subtitle !== undefined ? body.subtitle : current.subtitle,
      language: body.language !== undefined ? body.language : current.language,
      theme: body.theme !== undefined ? body.theme : current.theme,
      showTitle: body.showTitle !== undefined ? body.showTitle : current.showTitle,
      showSubtitle: body.showSubtitle !== undefined ? body.showSubtitle : current.showSubtitle
    };

    // Basic validation for explicit bad types
    if (body.boardTitle !== undefined && typeof body.boardTitle !== 'string') {
      return res.status(400).json({ error: 'boardTitle muss ein Text sein.' });
    }
    if (body.subtitle !== undefined && typeof body.subtitle !== 'string') {
      return res.status(400).json({ error: 'subtitle muss ein Text sein.' });
    }
    if (body.language !== undefined && !['de', 'en'].includes(body.language)) {
      return res.status(400).json({ error: 'language muss "de" oder "en" sein.' });
    }
    if (body.theme !== undefined && !['light', 'dark'].includes(body.theme)) {
      return res.status(400).json({ error: 'theme muss "light" oder "dark" sein.' });
    }
    if (body.showTitle !== undefined && typeof body.showTitle !== 'boolean') {
      return res.status(400).json({ error: 'showTitle muss ein Boolean sein.' });
    }
    if (body.showSubtitle !== undefined && typeof body.showSubtitle !== 'boolean') {
      return res.status(400).json({ error: 'showSubtitle muss ein Boolean sein.' });
    }

    const saved = writeConfig(next);
    res.json(saved);
  } catch (err) {
    console.error('PUT /api/config failed:', err);
    res.status(500).json({ error: 'Konfiguration konnte nicht gespeichert werden.' });
  }
});

// GET board (columns with cards)
app.get('/api/board', (req, res) => {
  try {
    const columns = db.getBoard();
    res.json({ columns });
  } catch (err) {
    console.error('GET /api/board failed:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Laden des Boards.' });
  }
});

// Create column
app.post('/api/columns', (req, res) => {
  try {
    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Titel ist erforderlich.' });
    }
    const column = db.createColumn(title.trim());
    res.status(201).json(column);
  } catch (err) {
    console.error('POST /api/columns failed:', err);
    res.status(500).json({ error: 'Spalte konnte nicht erstellt werden.' });
  }
});

// Rename column
app.put('/api/columns/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Ungültige Spalten-ID.' });

    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Titel ist erforderlich.' });
    }

    const column = db.updateColumn(id, title.trim());
    if (!column) return res.status(404).json({ error: 'Spalte nicht gefunden.' });
    res.json(column);
  } catch (err) {
    console.error('PUT /api/columns/:id failed:', err);
    res.status(500).json({ error: 'Spalte konnte nicht aktualisiert werden.' });
  }
});

// Delete column
app.delete('/api/columns/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Ungültige Spalten-ID.' });

    const ok = db.deleteColumn(id);
    if (!ok) return res.status(404).json({ error: 'Spalte nicht gefunden.' });
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/columns/:id failed:', err);
    res.status(500).json({ error: 'Spalte konnte nicht gelöscht werden.' });
  }
});

// Create card in column
app.post('/api/columns/:id/cards', (req, res) => {
  try {
    const columnId = parseId(req.params.id);
    if (!columnId) return res.status(400).json({ error: 'Ungültige Spalten-ID.' });

    const column = db.getColumn(columnId);
    if (!column) return res.status(404).json({ error: 'Spalte nicht gefunden.' });

    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Titel ist erforderlich.' });
    }

    const card = db.createCard(columnId, title.trim());
    res.status(201).json(card);
  } catch (err) {
    console.error('POST /api/columns/:id/cards failed:', err);
    res.status(500).json({ error: 'Karte konnte nicht erstellt werden.' });
  }
});

// Update card details
app.put('/api/cards/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Ungültige Karten-ID.' });

    const body = req.body || {};
    const updates = {};

    if (body.title !== undefined) {
      if (!isNonEmptyString(body.title)) {
        return res.status(400).json({ error: 'Titel darf nicht leer sein.' });
      }
      updates.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (typeof body.description !== 'string') {
        return res.status(400).json({ error: 'Beschreibung muss ein Text sein.' });
      }
      updates.description = body.description;
    }

    if (body.label_color !== undefined) {
      const color = normalizeColor(body.label_color);
      if (color === null) {
        return res.status(400).json({ error: 'Label-Farbe muss ein Hex-Farbwert oder leer sein.' });
      }
      updates.label_color = color;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Keine gültigen Felder zum Aktualisieren.' });
    }

    const card = db.updateCard(id, updates);
    if (!card) return res.status(404).json({ error: 'Karte nicht gefunden.' });
    res.json(card);
  } catch (err) {
    console.error('PUT /api/cards/:id failed:', err);
    res.status(500).json({ error: 'Karte konnte nicht aktualisiert werden.' });
  }
});

// Move card (drag & drop persist)
app.put('/api/cards/:id/move', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Ungültige Karten-ID.' });

    const { column_id, position } = req.body || {};
    const targetColumnId = parseId(column_id);
    const targetPosition = parsePosition(position);

    if (!targetColumnId) return res.status(400).json({ error: 'Ungültige Zielspalten-ID.' });
    if (targetPosition === null) return res.status(400).json({ error: 'Ungültige Position.' });

    const result = db.moveCard(id, targetColumnId, targetPosition);
    if (result.error === 'not_found') return res.status(404).json({ error: 'Karte nicht gefunden.' });
    if (result.error === 'column_not_found') {
      return res.status(404).json({ error: 'Zielspalte nicht gefunden.' });
    }

    res.json(result.card);
  } catch (err) {
    console.error('PUT /api/cards/:id/move failed:', err);
    res.status(500).json({ error: 'Karte konnte nicht verschoben werden.' });
  }
});

// Delete card
app.delete('/api/cards/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Ungültige Karten-ID.' });

    const ok = db.deleteCard(id);
    if (!ok) return res.status(404).json({ error: 'Karte nicht gefunden.' });
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/cards/:id failed:', err);
    res.status(500).json({ error: 'Karte konnte nicht gelöscht werden.' });
  }
});

// Fallback to index.html for root
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Workflow Notepad läuft auf http://localhost:${PORT}`);
});
