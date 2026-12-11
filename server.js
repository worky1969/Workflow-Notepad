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
  language: 'en',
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
    console.error('Failed to read config, using defaults:', err.message);
    return { ...DEFAULT_CONFIG };
  }
}

function sanitizeConfig(input) {
  const cfg = input && typeof input === 'object' ? input : {};
  const boardTitle = typeof cfg.boardTitle === 'string' ? cfg.boardTitle.trim().slice(0, 60) : DEFAULT_CONFIG.boardTitle;
  const subtitle = typeof cfg.subtitle === 'string' ? cfg.subtitle.trim().slice(0, 160) : DEFAULT_CONFIG.subtitle;
  const language = cfg.language === 'de' ? 'de' : 'en';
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
    res.status(500).json({ error: 'Could not load configuration.' });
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
      return res.status(400).json({ error: 'boardTitle must be a string.' });
    }
    if (body.subtitle !== undefined && typeof body.subtitle !== 'string') {
      return res.status(400).json({ error: 'subtitle must be a string.' });
    }
    if (body.language !== undefined && !['de', 'en'].includes(body.language)) {
      return res.status(400).json({ error: 'language must be "de" or "en".' });
    }
    if (body.theme !== undefined && !['light', 'dark'].includes(body.theme)) {
      return res.status(400).json({ error: 'theme must be "light" or "dark".' });
    }
    if (body.showTitle !== undefined && typeof body.showTitle !== 'boolean') {
      return res.status(400).json({ error: 'showTitle must be a boolean.' });
    }
    if (body.showSubtitle !== undefined && typeof body.showSubtitle !== 'boolean') {
      return res.status(400).json({ error: 'showSubtitle must be a boolean.' });
    }

    const saved = writeConfig(next);
    res.json(saved);
  } catch (err) {
    console.error('PUT /api/config failed:', err);
    res.status(500).json({ error: 'Could not save configuration.' });
  }
});

// GET board (columns with cards)
app.get('/api/board', (req, res) => {
  try {
    const columns = db.getBoard();
    res.json({ columns });
  } catch (err) {
    console.error('GET /api/board failed:', err);
    res.status(500).json({ error: 'Internal server error while loading the board.' });
  }
});

// Create column
app.post('/api/columns', (req, res) => {
  try {
    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    const column = db.createColumn(title.trim());
    res.status(201).json(column);
  } catch (err) {
    console.error('POST /api/columns failed:', err);
    res.status(500).json({ error: 'Could not create column.' });
  }
});

// Rename column
app.put('/api/columns/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid column ID.' });

    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Title is required.' });
    }

    const column = db.updateColumn(id, title.trim());
    if (!column) return res.status(404).json({ error: 'Column not found.' });
    res.json(column);
  } catch (err) {
    console.error('PUT /api/columns/:id failed:', err);
    res.status(500).json({ error: 'Could not update column.' });
  }
});

// Delete column
app.delete('/api/columns/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid column ID.' });

    const ok = db.deleteColumn(id);
    if (!ok) return res.status(404).json({ error: 'Column not found.' });
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/columns/:id failed:', err);
    res.status(500).json({ error: 'Could not delete column.' });
  }
});

// Create card in column
app.post('/api/columns/:id/cards', (req, res) => {
  try {
    const columnId = parseId(req.params.id);
    if (!columnId) return res.status(400).json({ error: 'Invalid column ID.' });

    const column = db.getColumn(columnId);
    if (!column) return res.status(404).json({ error: 'Column not found.' });

    const { title } = req.body || {};
    if (!isNonEmptyString(title)) {
      return res.status(400).json({ error: 'Title is required.' });
    }

    const card = db.createCard(columnId, title.trim());
    res.status(201).json(card);
  } catch (err) {
    console.error('POST /api/columns/:id/cards failed:', err);
    res.status(500).json({ error: 'Could not create card.' });
  }
});

// Update card details
app.put('/api/cards/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid card ID.' });

    const body = req.body || {};
    const updates = {};

    if (body.title !== undefined) {
      if (!isNonEmptyString(body.title)) {
        return res.status(400).json({ error: 'Title cannot be empty.' });
      }
      updates.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (typeof body.description !== 'string') {
        return res.status(400).json({ error: 'Description must be a string.' });
      }
      updates.description = body.description;
    }

    if (body.label_color !== undefined) {
      const color = normalizeColor(body.label_color);
      if (color === null) {
        return res.status(400).json({ error: 'Label color must be a hex color or empty.' });
      }
      updates.label_color = color;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update.' });
    }

    const card = db.updateCard(id, updates);
    if (!card) return res.status(404).json({ error: 'Card not found.' });
    res.json(card);
  } catch (err) {
    console.error('PUT /api/cards/:id failed:', err);
    res.status(500).json({ error: 'Could not update card.' });
  }
});

// Move card (drag & drop persist)
app.put('/api/cards/:id/move', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid card ID.' });

    const { column_id, position } = req.body || {};
    const targetColumnId = parseId(column_id);
    const targetPosition = parsePosition(position);

    if (!targetColumnId) return res.status(400).json({ error: 'Invalid target column ID.' });
    if (targetPosition === null) return res.status(400).json({ error: 'Invalid position.' });

    const result = db.moveCard(id, targetColumnId, targetPosition);
    if (result.error === 'not_found') return res.status(404).json({ error: 'Card not found.' });
    if (result.error === 'column_not_found') {
      return res.status(404).json({ error: 'Target column not found.' });
    }

    res.json(result.card);
  } catch (err) {
    console.error('PUT /api/cards/:id/move failed:', err);
    res.status(500).json({ error: 'Could not move card.' });
  }
});

// Delete card
app.delete('/api/cards/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid card ID.' });

    const ok = db.deleteCard(id);
    if (!ok) return res.status(404).json({ error: 'Card not found.' });
    res.status(204).end();
  } catch (err) {
    console.error('DELETE /api/cards/:id failed:', err);
    res.status(500).json({ error: 'Could not delete card.' });
  }
});

// Fallback to index.html for root
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
 console.log(`Workflow Notepad running at http://localhost:${PORT}`);
});
