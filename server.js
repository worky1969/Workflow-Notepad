#!/usr/bin/env node
const path = require('path');
const fs = require('fs');
const express = require('express');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const CONFIG_PATH = path.join(process.cwd(), 'config.json');
const LANGUAGES_DIR = path.join(__dirname, 'public', 'languages');
const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/;

const DEFAULT_CONFIG = {
  boardTitle: '',
  subtitle: '',
  language: 'en',
  theme: 'light',
  showTitle: true,
  showSubtitle: true
};

db.init();

app.use(express.json({ limit: '10mb' }));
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
  const language = normalizeLanguageCode(cfg.language);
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

// ---------------------------------------------------------------------------
// Language files (public/languages/*.conf)
// ---------------------------------------------------------------------------
function parseLanguageConf(text) {
  const strings = {};

  for (const rawLine of String(text === null || text === undefined ? '' : text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;

    const separator = line.indexOf('=');
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    if (!key) continue;

    const value = line
      .slice(separator + 1)
      .trim()
      .replace(/\\n/g, '\n');
    strings[key] = value;
  }

  return strings;
}

function getLanguageCodes() {
  try {
    return fs
      .readdirSync(LANGUAGES_DIR)
      .filter((name) => name.toLowerCase().endsWith('.conf'))
      .map((name) => name.slice(0, -'.conf'.length).toLowerCase())
      .filter((code) => LANGUAGE_CODE_PATTERN.test(code))
      .sort();
  } catch (err) {
    return [];
  }
}

function readLanguageBundle(code) {
  const normalized = typeof code === 'string' ? code.trim().toLowerCase() : '';
  if (!LANGUAGE_CODE_PATTERN.test(normalized)) return null;

  const filePath = path.join(LANGUAGES_DIR, `${normalized}.conf`);
  if (!fs.existsSync(filePath)) return null;

  const strings = parseLanguageConf(fs.readFileSync(filePath, 'utf8'));
  return {
    code: normalized,
    name: strings['meta.name'] || normalized,
    strings
  };
}

function isLanguageAvailable(code) {
  return readLanguageBundle(code) !== null;
}

function normalizeLanguageCode(code) {
  const normalized = typeof code === 'string' ? code.trim().toLowerCase() : '';
  return isLanguageAvailable(normalized) ? normalized : 'en';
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

// ---------------------------------------------------------------------------
// Import / export helpers (brand-neutral board exchange formats)
// ---------------------------------------------------------------------------
const NAMED_LABEL_COLORS = {
  blue: '#4f8ef7',
  green: '#2ecc71',
  orange: '#e67e22',
  red: '#e74c3c',
  purple: '#9b59b6',
  yellow: '#f1c40f',
  teal: '#1abc9c',
  turquoise: '#1abc9c',
  pink: '#e84393',
  lime: '#7ed321',
  sky: '#4fc3f7',
  'light-blue': '#4fc3f7',
  gray: '#95a5a6',
  grey: '#95a5a6',
  black: '#333333',
  white: '#ffffff'
};

function getBoardTitle(config) {
  const title = config && typeof config.boardTitle === 'string' ? config.boardTitle.trim() : '';
  return title || 'Workflow Notepad';
}

function normalizeImportedColor(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') {
    return normalizeImportedColor(value.color || value.hex || value.name || '');
  }
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';

  const hex = normalizeColor(raw);
  if (hex) return hex;

  const key = raw.toLowerCase().replace(/[\s_]+/g, '-');
  return NAMED_LABEL_COLORS[key] || '';
}

function extractCardLabelColor(card) {
  if (!card || typeof card !== 'object') return '';
  if (card.label_color !== undefined) return normalizeImportedColor(card.label_color);
  if (card.labelColor !== undefined) return normalizeImportedColor(card.labelColor);
  if (card.color !== undefined) return normalizeImportedColor(card.color);

  if (Array.isArray(card.labels)) {
    for (const label of card.labels) {
      const color = normalizeImportedColor(label);
      if (color) return color;
    }
  }
  return '';
}

function normalizeLlmIncludeValue(value) {
  if (value === 1 || value === true || value === '1') return 1;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === 'yes' || v === 'on' || v === 'llm') return 1;
  }
  return 0;
}

function extractCardLlmInclude(card) {
  // Default to NOT included for LLM unless explicitly marked.
  if (!card || typeof card !== 'object') return 0;
  if (card.llm_include !== undefined) return normalizeLlmIncludeValue(card.llm_include);
  if (card.llmInclude !== undefined) return normalizeLlmIncludeValue(card.llmInclude);
  if (card.for_llm !== undefined) return normalizeLlmIncludeValue(card.for_llm);
  if (card.forLlm !== undefined) return normalizeLlmIncludeValue(card.forLlm);
  return 0;
}

function sortByPosition(items) {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aPos = Number(a.item && a.item.pos);
      const bPos = Number(b.item && b.item.pos);
      const aValid = Number.isFinite(aPos);
      const bValid = Number.isFinite(bPos);
      if (aValid && bValid && aPos !== bPos) return aPos - bPos;
      if (aValid && !bValid) return -1;
      if (!aValid && bValid) return 1;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

function normalizeNativeColumns(columns) {
  const result = [];

  for (const column of columns) {
    if (!column || typeof column !== 'object') continue;
    const title = typeof column.title === 'string' ? column.title.trim() : '';
    if (!title) continue;

    const cards = [];
    if (Array.isArray(column.cards)) {
      for (const card of column.cards) {
        if (!card || typeof card !== 'object') continue;
        const cardTitle = typeof card.title === 'string' ? card.title.trim() : '';
        if (!cardTitle) continue;

        cards.push({
          title: cardTitle,
          description: typeof card.description === 'string' ? card.description : '',
          label_color: extractCardLabelColor(card),
          llm_include: extractCardLlmInclude(card)
        });
      }
    }

    result.push({ title, cards });
  }

  return result;
}

function normalizeForeignBoard(data) {
  const lists = Array.isArray(data.lists) ? data.lists : [];
  const rawCards = Array.isArray(data.cards) ? data.cards : [];

  const openLists = sortByPosition(
    lists.filter((list) => list && typeof list === 'object' && list.closed !== true)
  );

  const columns = [];
  const listIndexById = new Map();

  for (const list of openLists) {
    const title = typeof list.name === 'string' && list.name.trim() !== '' ? list.name.trim() : 'Untitled';
    const listId = list.id !== undefined && list.id !== null ? String(list.id) : `list-${columns.length}`;
    if (listIndexById.has(listId)) continue;

    listIndexById.set(listId, columns.length);
    columns.push({ title, cards: [] });
  }

  const openCards = sortByPosition(
    rawCards.filter((card) => card && typeof card === 'object' && card.closed !== true)
  );

  for (const card of openCards) {
    const listId = card.idList !== undefined && card.idList !== null ? String(card.idList) : '';
    if (!listIndexById.has(listId)) continue;

    const title =
      typeof card.name === 'string' && card.name.trim() !== ''
        ? card.name.trim()
        : typeof card.title === 'string'
          ? card.title.trim()
          : '';
    if (!title) continue;

    const description =
      typeof card.desc === 'string'
        ? card.desc
        : typeof card.description === 'string'
          ? card.description
          : '';

    columns[listIndexById.get(listId)].cards.push({
      title,
      description,
      label_color: extractCardLabelColor(card),
      llm_include: extractCardLlmInclude(card)
    });
  }

  return columns;
}

function decodeXmlEntities(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    })
    .replace(/&#(\d+);/g, (match, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripCdata(value) {
  const trimmed = String(value === null || value === undefined ? '' : value).trim();
  const match = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(trimmed);
  return match ? match[1] : trimmed;
}

function getXmlAttribute(attributes, name) {
  const pattern = new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i');
  const match = pattern.exec(attributes || '');
  if (!match) return '';
  return decodeXmlEntities(match[2] !== undefined ? match[2] : match[3]);
}

function parseLlmPlan(text) {
  const source = String(text === null || text === undefined ? '' : text);
  const columns = [];
  const categoryPattern = /<category\b([^>]*)>([\s\S]*?)<\/category>/gi;
  let categoryMatch;

  while ((categoryMatch = categoryPattern.exec(source)) !== null) {
    const categoryAttributes = categoryMatch[1] || '';
    const categoryBody = categoryMatch[2] || '';
    const categoryName =
      getXmlAttribute(categoryAttributes, 'name').trim() || `Category ${columns.length + 1}`;
    const cards = [];
    const cardPattern = /<card\b([^>]*)>([\s\S]*?)<\/card>/gi;
    let cardMatch;

    while ((cardMatch = cardPattern.exec(categoryBody)) !== null) {
      const cardAttributes = cardMatch[1] || '';
      const cardBody = cardMatch[2] || '';
      const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(cardBody);
      const descriptionMatch = /<description\b[^>]*>([\s\S]*?)<\/description>/i.exec(cardBody);
      const title = titleMatch ? decodeXmlEntities(stripCdata(titleMatch[1])).trim() : '';
      if (!title) continue;

      const llmAttr = getXmlAttribute(cardAttributes, 'llm_include') || getXmlAttribute(cardAttributes, 'for_llm');
      cards.push({
        title,
        description: descriptionMatch
          ? decodeXmlEntities(stripCdata(descriptionMatch[1])).trim()
          : '',
        label_color: normalizeImportedColor(getXmlAttribute(cardAttributes, 'label')),
        llm_include: llmAttr === '' ? 0 : normalizeLlmIncludeValue(llmAttr)
      });
    }

    columns.push({ title: categoryName, cards });
  }

  return columns;
}

function parseCsvRows(text, delimiter) {
  const source = String(text === null || text === undefined ? '' : text).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];

    if (inQuotes) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char === '\r') {
      if (source[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''));
}

function parseCsvBoard(text) {
  const source = String(text === null || text === undefined ? '' : text).replace(/^\uFEFF/, '');
  const firstLine = source.split(/\r?\n/, 1)[0] || '';
  const delimiter = firstLine.includes(';') ? ';' : ',';
  const rows = parseCsvRows(source, delimiter);
  if (rows.length === 0) return [];

  const headerAliases = {
    column: 'column',
    spalte: 'column',
    columnname: 'column',
    title: 'title',
    titel: 'title',
    name: 'title',
    description: 'description',
    beschreibung: 'description',
    desc: 'description',
    labelcolor: 'labelColor',
    label_color: 'labelColor',
    label: 'labelColor',
    color: 'labelColor',
    farbe: 'labelColor',
    position: 'position',
    pos: 'position',
    llminclude: 'llmInclude',
    llm_include: 'llmInclude',
    forllm: 'llmInclude',
    for_llm: 'llmInclude'
  };

  const normalizedHeader = rows[0].map((cell) =>
    String(cell).trim().toLowerCase().replace(/[\s-]+/g, '')
  );
  const headerMap = {};
  normalizedHeader.forEach((cell, index) => {
    const key = headerAliases[cell];
    if (key && headerMap[key] === undefined) headerMap[key] = index;
  });

  const hasHeader = Object.keys(headerMap).length > 0;
  if (!hasHeader) {
    headerMap.column = 0;
    headerMap.title = 1;
    headerMap.description = 2;
    headerMap.labelColor = 3;
  }

  const cellAt = (cells, key) => {
    const index = headerMap[key];
    return index === undefined ? '' : String(cells[index] === undefined ? '' : cells[index]);
  };

  const groups = new Map();
  const order = [];
  const firstDataRow = hasHeader ? 1 : 0;

  for (let i = firstDataRow; i < rows.length; i += 1) {
    const cells = rows[i];
    const columnName = cellAt(cells, 'column').trim() || 'Imported';
    const title = cellAt(cells, 'title').trim();
    if (!title) continue;

    if (!groups.has(columnName)) {
      groups.set(columnName, []);
      order.push(columnName);
    }

    const llmRaw = cellAt(cells, 'llmInclude');
    groups.get(columnName).push({
      title,
      description: cellAt(cells, 'description'),
      label_color: normalizeImportedColor(cellAt(cells, 'labelColor')),
      llm_include: llmRaw === '' ? 0 : normalizeLlmIncludeValue(llmRaw)
    });
  }

  return order.map((name) => ({ title: name, cards: groups.get(name) }));
}

function xmlEscape(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function csvEscape(value) {
  const text = String(value === null || value === undefined ? '' : value);
  if (/[;"\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildJsonExport() {
  return {
    format: 'workflow-notepad-v1',
    exportedAt: new Date().toISOString(),
    config: readConfig(),
    columns: db.getBoard()
  };
}

function buildKanbanJsonExport() {
  const config = readConfig();
  const columns = db.getBoard();
  const lists = [];
  const cards = [];

  columns.forEach((column, columnIndex) => {
    const listId = `list-${columnIndex + 1}`;
    lists.push({
      id: listId,
      name: column.title,
      closed: false,
      pos: columnIndex
    });

    column.cards.forEach((card, cardIndex) => {
      cards.push({
        id: `card-${columnIndex + 1}-${cardIndex + 1}`,
        idList: listId,
        name: card.title,
        desc: card.description || '',
        closed: false,
        pos: cardIndex,
        llm_include: card.llm_include ? 1 : 0,
        labels: card.label_color
          ? [{ id: `label-${columnIndex + 1}-${cardIndex + 1}`, name: '', color: card.label_color }]
          : []
      });
    });
  });

  return { name: getBoardTitle(config), lists, cards };
}

function buildMarkdownExport() {
  const config = readConfig();
  const columns = db.getBoard();
  // Only include cards marked for LLM consumption
  const llmColumns = columns
    .map((col) => ({
      ...col,
      cards: col.cards.filter((card) => card.llm_include)
    }))
    .filter((col) => col.cards.length > 0);

  const lines = [`# ${getBoardTitle(config)}`, ''];

  for (const column of llmColumns) {
    lines.push(`## ${column.title}`, '');

    for (const card of column.cards) {
      lines.push(`- **${card.title}**`);
      const description = typeof card.description === 'string' ? card.description : '';
      if (description.trim() !== '') {
        for (const line of description.split(/\r?\n/)) {
          lines.push(`  ${line}`);
        }
      }
      lines.push('');
    }
  }

  return `${lines.join('\n').replace(/\n+$/, '')}\n`;
}

function buildCsvExport() {
  const columns = db.getBoard();
  const rows = [['Column', 'Title', 'Description', 'LabelColor', 'Position', 'LlmInclude']];

  for (const column of columns) {
    column.cards.forEach((card, cardIndex) => {
      rows.push([
        column.title,
        card.title,
        card.description || '',
        card.label_color || '',
        typeof card.position === 'number' ? card.position : cardIndex,
        card.llm_include ? 1 : 0
      ]);
    });
  }

  const body = rows.map((row) => row.map(csvEscape).join(';')).join('\r\n');
  return `\uFEFF${body}\r\n`;
}

function buildLlmExport() {
  const config = readConfig();
  const columns = db.getBoard();
  // Only include cards marked for LLM consumption
  const llmColumns = columns
    .map((col) => ({
      ...col,
      cards: col.cards.filter((card) => card.llm_include)
    }))
    .filter((col) => col.cards.length > 0);

  const cardCount = llmColumns.reduce((total, column) => total + column.cards.length, 0);
  const totalCardCount = columns.reduce((total, column) => total + column.cards.length, 0);
  const lines = [
    '<project_plan>',
    '<context>',
    `  <title>${xmlEscape(getBoardTitle(config))}</title>`
  ];

  if (config.subtitle) {
    lines.push(`  <subtitle>${xmlEscape(config.subtitle)}</subtitle>`);
  }
  lines.push(
    `  <category_count>${llmColumns.length}</category_count>`,
    `  <card_count>${cardCount}</card_count>`,
    `  <note>Only cards marked for LLM are included. ${cardCount} of ${totalCardCount} cards exported.</note>`,
    '</context>'
  );

  llmColumns.forEach((column, columnIndex) => {
    lines.push(`  <category index="${columnIndex}" name="${xmlEscape(column.title)}">`);

    column.cards.forEach((card, cardIndex) => {
      const labelAttribute = ` label="${xmlEscape(card.label_color || '')}"`;
      lines.push(`    <card index="${cardIndex}"${labelAttribute}>`);
      lines.push(`      <title>${xmlEscape(card.title)}</title>`);
      lines.push(`      <description>${xmlEscape(card.description || '')}</description>`);
      lines.push('    </card>');
    });

    lines.push('  </category>');
  });

  lines.push('</project_plan>', '');
  return lines.join('\n');
}

function sendDownload(res, contentType, filename, body) {
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(body);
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
    if (body.language !== undefined && !isLanguageAvailable(body.language)) {
      return res.status(400).json({ error: 'The selected language is not available.' });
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

// Languages (read from public/languages/*.conf)
app.get('/api/languages', (req, res) => {
  try {
    const languages = getLanguageCodes()
      .map((code) => readLanguageBundle(code))
      .filter(Boolean)
      .map((bundle) => ({ code: bundle.code, name: bundle.name }));

    res.json({ languages });
  } catch (err) {
    console.error('GET /api/languages failed:', err);
    res.status(500).json({ error: 'Could not load languages.' });
  }
});

app.get('/api/languages/:code', (req, res) => {
  try {
    const bundle = readLanguageBundle(req.params.code);
    if (!bundle) return res.status(404).json({ error: 'Language not found.' });
    res.json(bundle);
  } catch (err) {
    console.error('GET /api/languages/:code failed:', err);
    res.status(500).json({ error: 'Could not load language.' });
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

    if (body.llm_include !== undefined) {
      if (typeof body.llm_include !== 'boolean' && body.llm_include !== 0 && body.llm_include !== 1) {
        return res.status(400).json({ error: 'llm_include must be a boolean.' });
      }
      updates.llm_include = body.llm_include ? 1 : 0;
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

// Export board in exchange-friendly formats
app.get('/api/export/:format', (req, res) => {
  try {
    const format = String(req.params.format || '').toLowerCase();

    if (format === 'json') {
      const payload = JSON.stringify(buildJsonExport(), null, 2) + '\n';
      return sendDownload(res, 'application/json; charset=utf-8', 'workflow-notepad-backup.json', payload);
    }

    if (format === 'kanban-json') {
      const payload = JSON.stringify(buildKanbanJsonExport(), null, 2) + '\n';
      return sendDownload(res, 'application/json; charset=utf-8', 'kanban-standard.json', payload);
    }

    if (format === 'markdown' || format === 'md') {
      return sendDownload(
        res,
        'text/markdown; charset=utf-8',
        'worflow-markdown.md',
        buildMarkdownExport()
      );
    }

    if (format === 'csv') {
      return sendDownload(res, 'text/csv; charset=utf-8', 'workflow-notepad.csv', buildCsvExport());
    }

    if (format === 'llm') {
      return sendDownload(
        res,
        'text/plain; charset=utf-8',
        'workflow-notepad-llm.txt',
        buildLlmExport()
      );
    }

    return res.status(400).json({ error: 'Unsupported export format.' });
  } catch (err) {
    console.error('GET /api/export/:format failed:', err);
    res.status(500).json({ error: 'Could not export the board.' });
  }
});

// Import a board from a native backup, a kanban exchange file, CSV or LLM plan
app.post('/api/import', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const requestedMode = body.mode === undefined || body.mode === null || body.mode === '' ? 'append' : body.mode;

    if (requestedMode !== 'append' && requestedMode !== 'replace') {
      return res.status(400).json({ error: 'Mode must be "append" or "replace".' });
    }

    if (body.data === undefined || body.data === null) {
      return res.status(400).json({ error: 'Import data is required.' });
    }

    let data = body.data;

    if (typeof data === 'string') {
      const trimmed = data.replace(/^\uFEFF/, '').trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          data = JSON.parse(trimmed);
        } catch (err) {
          return res.status(400).json({ error: 'Invalid JSON data.' });
        }
      }
    }

    let normalizedColumns = null;
    let configToApply = null;

    if (Array.isArray(data)) {
      normalizedColumns = normalizeNativeColumns(data);
    } else if (data && typeof data === 'object' && Array.isArray(data.columns)) {
      normalizedColumns = normalizeNativeColumns(data.columns);
      if (requestedMode === 'replace' && data.config && typeof data.config === 'object') {
        configToApply = data.config;
      }
    } else if (
      data &&
      typeof data === 'object' &&
      Array.isArray(data.lists) &&
      Array.isArray(data.cards)
    ) {
      normalizedColumns = normalizeForeignBoard(data);
    } else if (typeof data === 'string') {
      const text = data.replace(/^\uFEFF/, '').trim();

      if (!text) {
        return res.status(400).json({ error: 'Import data is empty.' });
      }

      if (/<project_plan\b/i.test(text) || /<category\b/i.test(text)) {
        normalizedColumns = parseLlmPlan(text);
      } else if (/[;,\r\n]/.test(text)) {
        normalizedColumns = parseCsvBoard(text);
      } else {
        return res.status(400).json({ error: 'Unsupported import format.' });
      }
    }

    if (!Array.isArray(normalizedColumns) || normalizedColumns.length === 0) {
      return res.status(400).json({ error: 'No importable columns found in the provided data.' });
    }

    const result = db.importBoard(normalizedColumns, requestedMode);

    if (configToApply) {
      try {
        writeConfig(configToApply);
      } catch (err) {
        console.error('Could not apply imported configuration:', err.message);
      }
    }

    res.json({
      ok: true,
      mode: requestedMode,
      columns: result.columns,
      cards: result.cards
    });
  } catch (err) {
    console.error('POST /api/import failed:', err);
    res.status(500).json({ error: 'Could not import the board data.' });
  }
});

// Fallback to index.html for root
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Keep JSON parsing errors (for example oversized import payloads) in JSON form
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large. Maximum size is 10 MB.' });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  console.error('Unhandled request error:', err);
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(PORT, () => {
 console.log(`Workflow Notepad running at http://localhost:${PORT}`);
});
