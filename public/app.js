(() => {
  'use strict';

  // ---------------------------
  // i18n / Settings
  // ---------------------------
  const DEFAULT_SETTINGS = {
    boardTitle: '',
    subtitle: '',
    language: 'en',
    theme: 'light',
    showTitle: true,
    showSubtitle: true
  };

  const I18N = {
    de: {
      defaultBoardTitle: 'Mein Board',
      subtitle: 'Ein einfacher Kanban-Workflow – lokal gespeichert in SQLite',
      settings: 'Einstellungen',
      addColumn: 'Spalte hinzufügen',
      footerHint: 'Tipp: Karten per Drag & Drop verschieben. Klick auf eine Karte öffnet die Details.',
      settingsEyebrow: 'Einstellungen',
      settingsTitle: 'Board anpassen',
      boardTitleLabel: 'Board-Titel',
      boardTitleHint: 'Wird im Browser-Tab angezeigt. Die Anzeige im Board kannst du unten ein-/ausblenden.',
      boardTitlePlaceholder: 'Mein Board',
      visibilityLabel: 'Anzeige',
      showTitleLabel: 'Seitentitel anzeigen',
      showSubtitleLabel: 'Beschreibung anzeigen',
      languageLabel: 'Sprache',
      themeLabel: 'Helligkeit / Darstellung',
      themeLightName: 'Hell',
      themeLightDesc: 'Heller Hintergrund',
      themeDarkName: 'Dunkel',
      themeDarkDesc: 'Augenschonend bei wenig Licht',
      settingsNote: 'Einstellungen werden in einer Config-Datei auf dem Server gespeichert.',
      cancel: 'Abbrechen',
      save: 'Speichern',
      close: 'Schließen',
      cardDetails: 'Kartendetails',
      editCard: 'Karte bearbeiten',
      titleLabel: 'Titel',
      titlePlaceholder: 'z. B. Aufgabe erledigen',
      descriptionLabel: 'Beschreibung',
      descriptionPlaceholder: 'Details, Notizen, Checkpunkte ...',
      labelColor: 'Label-Farbe',
      customColor: 'Eigene Farbe',
      noLabel: 'Kein Label',
      preview: 'Vorschau:',
      labelPreview: 'Label',
      llmSectionLabel: 'LLM',
      llmInclude: 'Für LLM-Export einbeziehen',
      llmIncludeHint: 'Wenn deaktiviert, wird diese Karte beim LLM-Plan-Export ausgelassen (für rein menschliche Notizen). Der Markdown-Export enthält alle Karten.',
      llmBadge: 'LLM',
      llmBadgeTitle: 'Diese Karte wird in den LLM-/Markdown-Export aufgenommen',
      deleteCard: 'Karte löschen',
      addCard: 'Karte hinzufügen',
      cardTitlePrompt: 'Titel der Karte eingeben ...',
      add: 'Hinzufügen',
      noCardsEmpty: 'Keine Karten – hier ablegen oder neue Karte anlegen',
      dropHere: 'Hier ablegen',
      noColumnsTitle: 'Noch keine Spalten vorhanden',
      noColumnsHint: 'Lege mit „Spalte hinzufügen“ deine erste Spalte an (z. B. To Do).',
      loadingBoard: 'Board wird geladen ...',
      loadError: 'Fehler beim Laden: ',
      boardLoadFailed: 'Board konnte nicht geladen werden',
      retry: 'Erneut versuchen',
      columnCreated: 'Spalte erstellt.',
      columnRenamed: 'Spalte umbenannt.',
      columnDeleted: 'Spalte gelöscht.',
      cardCreated: 'Karte erstellt.',
      cardSaved: 'Karte gespeichert.',
      cardDeleted: 'Karte gelöscht.',
      movingCard: 'Verschiebe Karte ...',
      moveError: 'Fehler beim Verschieben: ',
      saveError: 'Fehler beim Speichern: ',
      deleteError: 'Fehler beim Löschen: ',
      errorPrefix: 'Fehler: ',
      newColumnPrompt: 'Name der neuen Spalte:',
      newColumnDefault: 'Neue Spalte',
      newColumnTitle: 'Neue Spalte',
      columnTitleLabel: 'Spaltentitel',
      columnTitlePlaceholder: 'z. B. To Do 🚀',
      columnTitleHint: 'Tipp: Nutze Emojis, um den Status der Spalte zu markieren.',
      create: 'Erstellen',
      insertEmoji: (label) => `Emoji einfügen: ${label}`,
      emptyColumnName: 'Spaltenname darf nicht leer sein.',
      deleteColumnConfirm: (name) => `Spalte "${name}" wirklich löschen?`,
      deleteColumnConfirmWithCards: (name, count) => `Spalte "${name}" wirklich löschen?\n\nAlle ${count} Karte(n) in dieser Spalte werden ebenfalls gelöscht.`,
      deleteCardConfirm: (name) => `Karte "${name}" wirklich löschen?`,
      emptyCardTitle: 'Kartentitel darf nicht leer sein.',
      emptyCardTitleSave: 'Der Kartentitel darf nicht leer sein.',
      cardNotFound: 'Karte nicht gefunden.',
      cardNotFoundReload: 'Karte nicht gefunden. Board wird neu geladen.',
      renameColumn: 'Spalte umbenennen',
      deleteColumn: 'Spalte löschen',
      renameColumnAria: (name) => `Spalte "${name}" umbenennen`,
      openCardAria: (name) => `Karte öffnen: ${name}`,
      columnNameAria: 'Spaltenname',
      cardsCount: (count) => `${count} Karte(n)`,
      hasDescription: 'Diese Karte hat eine Beschreibung',
      description: 'Beschreibung',
      columnMeta: (name, id) => `Spalte: ${name} · ID: ${id}`,
      settingsSaved: 'Einstellungen gespeichert.',
      settingsAria: 'Einstellungen öffnen',
      manualLink: 'Benutzerhandbuch öffnen',
      importExportTitle: 'Import & Export',
      importExportHint: 'Übertrage dein Board als Datei (Backup, Standardformat oder Markdown/CSV).',
      exportSection: 'Exportieren',
      exportJson: 'Backup (JSON)',
      exportKanban: 'Kanban-Standard (JSON)',
      exportMarkdown: 'Markdown (.md)',
      exportCsv: 'CSV (.csv)',
      exportHint: 'Der Markdown-Export enthält nur Karten, die für das LLM markiert sind (ohne „Nur Mensch“-Notizen).',
      importSection: 'Importieren',
      importModeLabel: 'Import-Modus',
      importAppend: 'An bestehendes Board anhängen',
      importReplace: 'Aktuelles Board ersetzen',
      importButton: 'Datei importieren',
      importHint: 'Unterstützt Backup-JSON, Kanban-JSON, CSV und LLM-Plan-XML. Das Ersetzen des Boards kann nicht rückgängig gemacht werden.',
      importNoFile: 'Bitte eine Datei auswählen.',
      importInvalidJson: 'Die JSON-Datei ist ungültig.',
      importReplaceConfirm: 'Aktuelles Board wirklich ersetzen?\n\nAlle bestehenden Spalten und Karten werden gelöscht.',
      importSuccess: (columns, cards) => `Import erfolgreich: ${columns} Spalte(n), ${cards} Karte(n).`,
      importError: 'Import fehlgeschlagen: '
    },
    en: {
      defaultBoardTitle: 'My Board',
      subtitle: 'A simple Kanban workflow – stored locally in SQLite',
      settings: 'Settings',
      addColumn: 'Add column',
      footerHint: 'Tip: Drag and drop cards to move them. Click a card to open its details.',
      settingsEyebrow: 'Settings',
      settingsTitle: 'Customize board',
      boardTitleLabel: 'Board title',
      boardTitleHint: 'Used for the browser tab title. You can show or hide it on the board below.',
      boardTitlePlaceholder: 'My Board',
      visibilityLabel: 'Display',
      showTitleLabel: 'Show page title',
      showSubtitleLabel: 'Show description',
      languageLabel: 'Language',
      themeLabel: 'Brightness / appearance',
      themeLightName: 'Light',
      themeLightDesc: 'Bright background',
      themeDarkName: 'Dark',
      themeDarkDesc: 'Easy on the eyes in low light',
      settingsNote: 'Settings are stored in a config file on the server.',
      cancel: 'Cancel',
      save: 'Save',
      close: 'Close',
      cardDetails: 'Card details',
      editCard: 'Edit card',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Finish task',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Details, notes, checklist ...',
      labelColor: 'Label color',
      customColor: 'Custom color',
      noLabel: 'No label',
      preview: 'Preview:',
      labelPreview: 'Label',
      llmSectionLabel: 'LLM',
      llmInclude: 'Include in LLM export',
      llmIncludeHint: 'When unchecked, this card is omitted from the LLM plan export (for human-only notes). The Markdown export includes all cards.',
      llmBadge: 'LLM',
      llmBadgeTitle: 'This card is included in LLM/Markdown export',
      deleteCard: 'Delete card',
      addCard: 'Add card',
      cardTitlePrompt: 'Enter a card title ...',
      add: 'Add',
      noCardsEmpty: 'No cards – drop one here or create a new card',
      dropHere: 'Drop here',
      noColumnsTitle: 'No columns yet',
      noColumnsHint: 'Create your first column with “Add column” (e.g. To Do).',
      loadingBoard: 'Loading board ...',
      loadError: 'Error loading board: ',
      boardLoadFailed: 'Board could not be loaded',
      retry: 'Try again',
      columnCreated: 'Column created.',
      columnRenamed: 'Column renamed.',
      columnDeleted: 'Column deleted.',
      cardCreated: 'Card created.',
      cardSaved: 'Card saved.',
      cardDeleted: 'Card deleted.',
      movingCard: 'Moving card ...',
      moveError: 'Error moving card: ',
      saveError: 'Error saving: ',
      deleteError: 'Error deleting: ',
      errorPrefix: 'Error: ',
      newColumnPrompt: 'Name of the new column:',
      newColumnDefault: 'New column',
      newColumnTitle: 'New column',
      columnTitleLabel: 'Column title',
      columnTitlePlaceholder: 'e.g. To Do 🚀',
      columnTitleHint: 'Tip: use emojis to mark the column status.',
      create: 'Create',
      insertEmoji: (label) => `Insert emoji: ${label}`,
      emptyColumnName: 'Column name cannot be empty.',
      deleteColumnConfirm: (name) => `Really delete column "${name}"?`,
      deleteColumnConfirmWithCards: (name, count) => `Really delete column "${name}"?\n\nAll ${count} card(s) in this column will also be deleted.`,
      deleteCardConfirm: (name) => `Really delete card "${name}"?`,
      emptyCardTitle: 'Card title cannot be empty.',
      emptyCardTitleSave: 'The card title cannot be empty.',
      cardNotFound: 'Card not found.',
      cardNotFoundReload: 'Card not found. Reloading board.',
      renameColumn: 'Rename column',
      deleteColumn: 'Delete column',
      renameColumnAria: (name) => `Rename column "${name}"`,
      openCardAria: (name) => `Open card: ${name}`,
      columnNameAria: 'Column name',
      cardsCount: (count) => `${count} card(s)`,
      hasDescription: 'This card has a description',
      description: 'Description',
      columnMeta: (name, id) => `Column: ${name} · ID: ${id}`,
      settingsSaved: 'Settings saved.',
      settingsAria: 'Open settings',
      manualLink: 'Open user manual',
      importExportTitle: 'Import & Export',
      importExportHint: 'Move your board as files (backup, standard format, or Markdown/CSV).',
      exportSection: 'Export',
      exportJson: 'Backup (JSON)',
      exportKanban: 'Kanban standard (JSON)',
      exportMarkdown: 'Markdown (.md)',
      exportCsv: 'CSV (.csv)',
      exportHint: 'The Markdown export includes only cards marked for the LLM (no human-only notes).',
      importSection: 'Import',
      importModeLabel: 'Import mode',
      importAppend: 'Append to current board',
      importReplace: 'Replace current board',
      importButton: 'Import file',
      importHint: 'Supports backup JSON, kanban JSON, CSV and LLM plan XML. Replacing the board cannot be undone.',
      importNoFile: 'Please choose a file first.',
      importInvalidJson: 'The JSON file is invalid.',
      importReplaceConfirm: 'Really replace the current board?\n\nAll existing columns and cards will be deleted.',
      importSuccess: (columns, cards) => `Import complete: ${columns} column(s), ${cards} card(s).`,
      importError: 'Import failed: '
    }
  };

  function normalizeSettings(input) {
    const src = input && typeof input === 'object' ? input : {};
    return {
      boardTitle: typeof src.boardTitle === 'string' ? src.boardTitle.slice(0, 60) : DEFAULT_SETTINGS.boardTitle,
      subtitle: typeof src.subtitle === 'string' ? src.subtitle.slice(0, 160) : DEFAULT_SETTINGS.subtitle,
      language: src.language === 'de' ? 'de' : 'en',
      theme: src.theme === 'dark' ? 'dark' : 'light',
      showTitle: typeof src.showTitle === 'boolean' ? src.showTitle : DEFAULT_SETTINGS.showTitle,
      showSubtitle: typeof src.showSubtitle === 'boolean' ? src.showSubtitle : DEFAULT_SETTINGS.showSubtitle
    };
  }

  async function loadSettings() {
    try {
      const data = await api('/api/config');
      return normalizeSettings(data);
    } catch (err) {
      console.warn('Failed to load configuration, using defaults:', err);
      return { ...DEFAULT_SETTINGS };
    }
  }

  async function saveSettings() {
    const saved = await api('/api/config', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
    settings = normalizeSettings(saved);
    return settings;
  }

  let settings = { ...DEFAULT_SETTINGS };

  function t(key, ...args) {
    const lang = I18N[settings.language] ? settings.language : 'en';
    const value = I18N[lang][key];
    if (typeof value === 'function') return value(...args);
    if (typeof value === 'string') return value;
    const fallback = I18N.en[key];
    if (typeof fallback === 'function') return fallback(...args);
    return typeof fallback === 'string' ? fallback : key;
  }

  function getEffectiveBoardTitle() {
    const custom = (settings.boardTitle || '').trim();
    return custom || t('defaultBoardTitle');
  }

  function getEffectiveSubtitle() {
    const custom = (settings.subtitle || '').trim();
    return custom || t('subtitle');
  }

  // ---------------------------
  // State
  // ---------------------------
  let boardData = { columns: [] };
  let activeCardId = null;
  let activeColumnId = null;
  let selectedLabelColor = '';
  let draggingCardId = null;
  let draggingFromColumnId = null;
  let dropIndicator = null;

  const LABEL_COLORS = [
    '#4f8ef7', // blue
    '#2ecc71', // green
    '#e67e22', // orange
    '#e74c3c', // red
    '#9b59b6', // purple
    '#f1c40f', // yellow
    '#1abc9c'  // teal
  ];

  const EMOJI_OPTIONS = [
    { emoji: '📝', en: 'Note', de: 'Notiz' },
    { emoji: '💡', en: 'Idea', de: 'Idee' },
    { emoji: '🚀', en: 'Launch', de: 'Start' },
    { emoji: '🔥', en: 'Urgent', de: 'Dringend' },
    { emoji: '👀', en: 'Review', de: 'Prüfen' },
    { emoji: '⏳', en: 'In progress', de: 'In Arbeit' },
    { emoji: '🛠️', en: 'Working on it', de: 'In Bearbeitung' },
    { emoji: '✅', en: 'Done', de: 'Erledigt' },
    { emoji: '🏁', en: 'Completed', de: 'Abgeschlossen' },
    { emoji: '⚠️', en: 'Caution', de: 'Vorsicht' },
    { emoji: '🚨', en: 'Alert', de: 'Alarm' },
    { emoji: '📌', en: 'Pinned', de: 'Angepinnt' }
  ];
  const boardEl = document.getElementById('board');
  const statusBar = document.getElementById('status-bar');
  const addColumnBtn = document.getElementById('add-column-btn');

  const modal = document.getElementById('card-modal');
  const cardForm = document.getElementById('card-form');
  const modalTitleDisplay = document.getElementById('modal-title-display');
  const cardTitleInput = document.getElementById('card-title-input');
  const cardDescInput = document.getElementById('card-desc-input');
  const cardColorInput = document.getElementById('card-color-input');
  const cardLlmIncludeInput = document.getElementById('card-llm-include-input');
  const labelSwatchesEl = document.getElementById('label-swatches');
  const labelPreview = document.getElementById('label-preview');
  const modalMeta = document.getElementById('modal-meta');
  const modalCloseX = document.getElementById('modal-close-x');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const deleteCardBtn = document.getElementById('delete-card-btn');
  const clearColorBtn = document.getElementById('clear-color-btn');

  // Settings modal refs
  const settingsBtn = document.getElementById('settings-btn');
  const settingsModal = document.getElementById('settings-modal');
  const settingsForm = document.getElementById('settings-form');
  const settingsCloseX = document.getElementById('settings-close-x');
  const settingsCancelBtn = document.getElementById('settings-cancel-btn');
  const settingBoardTitleInput = document.getElementById('setting-board-title');
  const settingShowTitleInput = document.getElementById('setting-show-title');
  const settingShowSubtitleInput = document.getElementById('setting-show-subtitle');
  const settingLanguageInput = document.getElementById('setting-language');
  const themeRadioInputs = Array.from(document.querySelectorAll('input[name="theme"]'));

  // Import / export refs
  const exportJsonBtn = document.getElementById('export-json-btn');
  const exportKanbanBtn = document.getElementById('export-kanban-btn');
  const exportMarkdownBtn = document.getElementById('export-markdown-btn');
  const exportCsvBtn = document.getElementById('export-csv-btn');
  const importFileInput = document.getElementById('import-file-input');
  const importModeInputs = Array.from(document.querySelectorAll('input[name="import-mode"]'));
  const importBtn = document.getElementById('import-btn');
  const importFeedback = document.getElementById('import-feedback');

  // New column modal refs
  const columnModal = document.getElementById('column-modal');
  const columnForm = document.getElementById('column-form');
  const columnTitleInput = document.getElementById('column-title-input');
  const columnCloseX = document.getElementById('column-close-x');
  const columnCancelBtn = document.getElementById('column-cancel-btn');
  const columnSaveBtn = document.getElementById('column-save-btn');

  // ---------------------------
  // Utilities
  // ---------------------------
  function setStatus(message, type) {
    statusBar.textContent = message || '';
    statusBar.className = 'status-bar' + (type ? ' ' + type : '');
  }

  function clearStatus() {
    setStatus('', '');
  }

  function applyTheme() {
    document.body.classList.toggle('theme-dark', settings.theme === 'dark');
    document.documentElement.style.colorScheme = settings.theme === 'dark' ? 'dark' : 'light';
  }

  function applyLanguage() {
    document.documentElement.lang = settings.language === 'de' ? 'de' : 'en';

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    const setPlaceholder = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('placeholder', value);
    };

    const title = getEffectiveBoardTitle();
    document.title = title;
    const boardTitleEl = document.getElementById('board-title');
    if (boardTitleEl) {
      boardTitleEl.textContent = title;
      boardTitleEl.classList.toggle('is-hidden', !settings.showTitle);
    }
    const subtitleEl = document.getElementById('board-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent = getEffectiveSubtitle();
      subtitleEl.classList.toggle('is-hidden', !settings.showSubtitle);
    }

    setText('settings-btn-label', t('settings'));
    const settingsBtnEl = document.getElementById('settings-btn');
    if (settingsBtnEl) {
      settingsBtnEl.title = t('settings');
      settingsBtnEl.setAttribute('aria-label', t('settingsAria'));
    }

    setText('add-column-btn-label', t('addColumn'));
    const addBtn = document.getElementById('add-column-btn');
    if (addBtn) addBtn.title = t('addColumn');

    setText('footer-hint', t('footerHint'));

    // Settings modal
    setText('settings-eyebrow', t('settings'));
    setText('settings-title', t('settingsTitle'));
    setText('label-board-title', t('boardTitleLabel'));
    setText('hint-board-title', t('boardTitleHint'));
    setPlaceholder('setting-board-title', t('boardTitlePlaceholder'));
    setText('label-visibility', t('visibilityLabel'));
    setText('label-show-title', t('showTitleLabel'));
    setText('label-show-subtitle', t('showSubtitleLabel'));
    setText('label-language', t('languageLabel'));
    setText('label-theme', t('themeLabel'));
    setText('theme-light-name', t('themeLightName'));
    setText('theme-light-desc', t('themeLightDesc'));
    setText('theme-dark-name', t('themeDarkName'));
    setText('theme-dark-desc', t('themeDarkDesc'));
    setText('settings-note', t('settingsNote'));
    setText('settings-cancel-btn', t('cancel'));
    setText('settings-save-btn', t('save'));
    setText('manual-link', t('manualLink'));

    // Import / export section
    setText('settings-data-title', t('importExportTitle'));
    setText('settings-data-hint', t('importExportHint'));
    setText('label-export', t('exportSection'));
    setText('export-json-label', t('exportJson'));
    setText('export-kanban-label', t('exportKanban'));
    setText('export-markdown-label', t('exportMarkdown'));
    setText('export-csv-label', t('exportCsv'));

    setText('hint-export', t('exportHint'));
    setText('label-import', t('importSection'));
    setText('label-import-mode', t('importModeLabel'));
    setText('label-import-append', t('importAppend'));
    setText('label-import-replace', t('importReplace'));
    setText('import-btn-label', t('importButton'));
    setText('hint-import', t('importHint'));

    const closeSettings = document.getElementById('settings-close-x');
    if (closeSettings) {
      closeSettings.setAttribute('aria-label', t('close'));
      closeSettings.title = t('close');
    }

    // Card modal static labels
    setText('card-modal-eyebrow', t('cardDetails'));
    setText('label-card-title', t('titleLabel'));
    setPlaceholder('card-title-input', t('titlePlaceholder'));
    setText('label-card-desc', t('descriptionLabel'));
    setPlaceholder('card-desc-input', t('descriptionPlaceholder'));
    setText('label-card-color', t('labelColor'));
    setText('label-custom-color', t('customColor'));
    setText('clear-color-btn', t('noLabel'));
    setText('label-preview-text', t('preview'));
    setText('label-card-llm-visibility', t('llmSectionLabel'));
    setText('label-card-llm-include', t('llmInclude'));
    setText('hint-card-llm-include', t('llmIncludeHint'));
    setText('delete-card-btn', t('deleteCard'));
    setText('cancel-modal-btn', t('cancel'));
    setText('save-card-btn', t('save'));

    const closeCard = document.getElementById('modal-close-x');
    if (closeCard) {
      closeCard.setAttribute('aria-label', t('close'));
      closeCard.title = t('close');
    }

    // New column modal
    setText('column-modal-eyebrow', t('addColumn'));
    setText('column-modal-title', t('newColumnTitle'));
    setText('label-column-title', t('columnTitleLabel'));
    setPlaceholder('column-title-input', t('columnTitlePlaceholder'));
    setText('hint-column-title', t('columnTitleHint'));
    setText('column-cancel-btn', t('cancel'));
    setText('column-save-btn', t('create'));

    const closeColumn = document.getElementById('column-close-x');
    if (closeColumn) {
      closeColumn.setAttribute('aria-label', t('close'));
      closeColumn.title = t('close');
    }

    refreshEmojiBars();
    updateLabelPreview();

    // If card modal is open, refresh its dynamic text
    if (modal && modal.open && activeCardId) {
      const found = getCardById(activeCardId);
      if (found) {
        modalTitleDisplay.textContent = (cardTitleInput.value.trim() || found.card.title || t('editCard'));
        modalMeta.textContent = t('columnMeta', found.column.title, found.card.id);
      }
    } else if (modalTitleDisplay && (!activeCardId)) {
      // keep default when closed
    }
  }

  function applySettings() {
    applyTheme();
    applyLanguage();
  }

  // ---------------------------
  // Emoji quick picker
  // ---------------------------
  function getEmojiMeaning(option) {
    return settings.language === 'de' ? option.de : option.en;
  }

  function insertEmoji(input, emoji) {
    if (!input) return;
    const focused = document.activeElement === input;
    const length = input.value.length;
    const start = focused && typeof input.selectionStart === 'number' ? input.selectionStart : length;
    const end = focused && typeof input.selectionEnd === 'number' ? input.selectionEnd : length;
    input.setRangeText(emoji, start, end, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }

  function createEmojiBar(input) {
    const bar = document.createElement('div');
    bar.className = 'emoji-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Emoji');

    const label = document.createElement('span');
    label.className = 'emoji-bar-label';
    label.textContent = 'Emoji';
    bar.appendChild(label);

    EMOJI_OPTIONS.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-btn';
      btn.textContent = option.emoji;
      btn.dataset.emojiIndex = String(index);
      const meaning = getEmojiMeaning(option);
      btn.title = t('insertEmoji', meaning);
      btn.setAttribute('aria-label', t('insertEmoji', meaning));
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => insertEmoji(input, option.emoji));
      bar.appendChild(btn);
    });

    return bar;
  }

  function attachEmojiBar(input) {
    if (!input) return;
    const bar = createEmojiBar(input);
    const field = input.closest('.field');
    if (field) {
      field.insertAdjacentElement('afterend', bar);
    } else {
      input.insertAdjacentElement('afterend', bar);
    }
  }

  function refreshEmojiBars() {
    document.querySelectorAll('.emoji-bar').forEach((bar) => {
      bar.querySelectorAll('.emoji-btn').forEach((btn) => {
        const option = EMOJI_OPTIONS[Number(btn.dataset.emojiIndex)];
        if (!option) return;
        const meaning = getEmojiMeaning(option);
        btn.title = t('insertEmoji', meaning);
        btn.setAttribute('aria-label', t('insertEmoji', meaning));
      });
    });
  }

  function escapeSelector(value) {
    if (window.CSS && typeof window.CSS.escape === 'function') {
      return window.CSS.escape(String(value));
    }
    return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function getColumnById(id) {
    return boardData.columns.find((c) => c.id === id) || null;
  }

  function getCardById(id) {
    for (const col of boardData.columns) {
      const card = col.cards.find((c) => c.id === id);
      if (card) return { card, column: col };
    }
    return null;
  }

  function normalizeHexColor(value) {
    if (typeof value !== 'string') return '';
    const v = value.trim();
    if (!v) return '';
    if (/^#[0-9a-fA-F]{6}$/.test(v)) return v.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      const r = v[1];
      const g = v[2];
      const b = v[3];
      return ('#' + r + r + g + g + b + b).toLowerCase();
    }
    return '';
  }

  function getContrastTextColor(hex) {
    const normalized = normalizeHexColor(hex);
    if (!normalized) return '#ffffff';
    const r = parseInt(normalized.slice(1, 3), 16);
    const g = parseInt(normalized.slice(3, 5), 16);
    const b = parseInt(normalized.slice(5, 7), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 150 ? '#1f2a3d' : '#ffffff';
  }

  function isInteractiveTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest('button, input, textarea, select, a, [contenteditable="true"], .column-title-input')
    );
  }

  // ---------------------------
  // API
  // ---------------------------
  async function api(path, options) {
    const opts = Object.assign({ headers: {} }, options || {});
    opts.headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
    if (opts.body && !opts.headers['Content-Type']) {
      opts.headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(path, opts);
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

    if (!response.ok) {
      const message =
        (payload && typeof payload === 'object' && payload.error) ||
        (typeof payload === 'string' && payload) ||
        `Request failed (${response.status})`;
      throw new Error(message);
    }

    return payload;
  }

  async function loadBoard(showLoadingMessage) {
    if (showLoadingMessage) setStatus(t('loadingBoard'));
    try {
      const data = await api('/api/board');
      boardData = {
        columns: Array.isArray(data.columns) ? data.columns : []
      };
      renderBoard();
      if (showLoadingMessage) clearStatus();
    } catch (err) {
      console.error(err);
      setStatus(t('loadError') + err.message, 'error');
      renderBoardError(err.message);
    }
  }

  // ---------------------------
  // Rendering
  // ---------------------------
  function renderBoard() {
    // Clean up any dangling drop indicator reference before re-render
    dropIndicator = null;

    boardEl.innerHTML = '';

    if (!boardData.columns.length) {
      const empty = document.createElement('div');
      empty.className = 'board-empty';

      const title = document.createElement('p');
      title.className = 'empty-title';
      title.textContent = t('noColumnsTitle');

      const hint = document.createElement('p');
      hint.textContent = t('noColumnsHint');

      empty.appendChild(title);
      empty.appendChild(hint);
      boardEl.appendChild(empty);
      return;
    }

    for (const column of boardData.columns) {
      boardEl.appendChild(renderColumn(column));
    }
  }

  function renderBoardError(message) {
    boardEl.innerHTML = '';
    const empty = document.createElement('div');
    empty.className = 'board-empty';

    const title = document.createElement('p');
    title.className = 'empty-title';
    title.textContent = t('boardLoadFailed');

    const hint = document.createElement('p');
    hint.textContent = message;

    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn-primary';
    retry.textContent = t('retry');
    retry.addEventListener('click', () => loadBoard(true));

    empty.appendChild(title);
    empty.appendChild(hint);
    empty.appendChild(retry);
    boardEl.appendChild(empty);
  }

  function renderColumn(column) {
    const columnEl = document.createElement('section');
    columnEl.className = 'column';
    columnEl.dataset.columnId = String(column.id);

    // Header
    const header = document.createElement('div');
    header.className = 'column-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'column-title-wrap';

    const title = document.createElement('h2');
    title.className = 'column-title';
    title.textContent = column.title;
    title.title = t('renameColumn');
    title.tabIndex = 0;
    title.setAttribute('role', 'button');
    title.setAttribute('aria-label', t('renameColumnAria', column.title));
    title.addEventListener('click', () => startRenameColumn(column.id));
    title.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startRenameColumn(column.id);
      }
    });

    const count = document.createElement('span');
    count.className = 'column-count';
    count.textContent = String(column.cards.length);
    count.title = t('cardsCount', column.cards.length);

    titleWrap.appendChild(title);
    titleWrap.appendChild(count);

    const actions = document.createElement('div');
    actions.className = 'column-actions';

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'column-action-btn';
    renameBtn.innerHTML = '&#9998;';
    renameBtn.title = t('renameColumn');
    renameBtn.setAttribute('aria-label', t('renameColumn'));
    renameBtn.addEventListener('click', () => startRenameColumn(column.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'column-action-btn delete';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = t('deleteColumn');
    deleteBtn.setAttribute('aria-label', t('deleteColumn'));
    deleteBtn.addEventListener('click', () => handleDeleteColumn(column.id));

    actions.appendChild(renameBtn);
    actions.appendChild(deleteBtn);

    header.appendChild(titleWrap);
    header.appendChild(actions);

    // Cards list (drop zone)
    const list = document.createElement('div');
    list.className = 'cards-list';
    list.dataset.columnId = String(column.id);
    list.dataset.emptyText = t('noCardsEmpty');
    list.dataset.dropText = t('dropHere');
    if (column.cards.length === 0) {
      list.classList.add('is-empty');
    }

    for (const card of column.cards) {
      list.appendChild(renderCard(card, column.id));
    }

    attachDropHandlers(list, column.id);

    // Add card button
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-card-btn';
    addBtn.dataset.role = 'add-card-btn';
    addBtn.dataset.columnId = String(column.id);
    const plus = document.createElement('span');
    plus.className = 'plus';
    plus.textContent = '+';
    const addText = document.createElement('span');
    addText.textContent = t('addCard');
    addBtn.appendChild(plus);
    addBtn.appendChild(addText);
    addBtn.addEventListener('click', () => showAddCardForm(column.id));

    columnEl.appendChild(header);
    columnEl.appendChild(list);
    columnEl.appendChild(addBtn);

    return columnEl;
  }

  function renderCard(card, columnId) {
    const el = document.createElement('article');
    el.className = 'card';
    el.dataset.cardId = String(card.id);
    el.dataset.columnId = String(columnId);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', t('openCardAria', card.title));
    el.draggable = true;

    // Drag handlers
    el.addEventListener('dragstart', handleDragStart);
    el.addEventListener('dragend', handleDragEnd);

    // Click to open (ignore when dragging or clicking controls)
    el.addEventListener('click', (e) => {
      if (draggingCardId !== null) return;
      if (isInteractiveTarget(e.target) && e.target !== el) return;
      openCardModal(card.id);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        openCardModal(card.id);
      }
    });

    // Label
    const label = document.createElement('div');
    label.className = 'card-label';
    if (card.label_color) {
      label.style.backgroundColor = card.label_color;
      label.classList.add('has-color');
      label.title = 'Label: ' + card.label_color;
    } else {
      label.style.backgroundColor = 'transparent';
      label.style.height = '0px';
      label.style.marginBottom = '2px';
    }

    // Top row
    const top = document.createElement('div');
    top.className = 'card-top';

    const title = document.createElement('p');
    title.className = 'card-title';
    title.textContent = card.title;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'card-delete-btn';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = t('deleteCard');
    deleteBtn.setAttribute('aria-label', t('deleteCard'));
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleDeleteCard(card.id);
    });

    top.appendChild(title);
    top.appendChild(deleteBtn);

    el.appendChild(label);
    el.appendChild(top);

    // Meta indicators (description / LLM)
    const hasDescription = card.description && card.description.trim() !== '';
    const isLlm = card.llm_include !== 0;
    if (hasDescription || isLlm) {
      const meta = document.createElement('div');
      meta.className = 'card-meta';

      if (hasDescription) {
        const desc = document.createElement('span');
        desc.className = 'card-desc-indicator';
        desc.title = t('hasDescription');
        desc.innerHTML =
          '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h9A1.5 1.5 0 0 1 14 3.5v7a1.5 1.5 0 0 1-1.5 1.5H6l-2.2 1.8A.75.75 0 0 1 2.5 13v-1A1.5 1.5 0 0 1 2 10.5v-7Zm2 .5v1h8V4H4Zm0 2.5v1h8v-1H4Zm0 2.5v1h5v-1H4Z"/></svg>' +
          '<span>' + t('description') + '</span>';
        meta.appendChild(desc);
      }

      if (isLlm) {
        const llm = document.createElement('span');
        llm.className = 'card-llm-indicator';
        llm.title = t('llmBadgeTitle');
        llm.textContent = t('llmBadge');
        meta.appendChild(llm);
      }

      el.appendChild(meta);
    }

    if (!isLlm) {
      el.classList.add('is-human-only');
    }

    return el;
  }

  // ---------------------------
  // Column actions
  // ---------------------------
  function handleAddColumn() {
    columnTitleInput.value = '';
    if (typeof columnModal.showModal === 'function') {
      columnModal.showModal();
    } else {
      columnModal.setAttribute('open', '');
    }
    setTimeout(() => columnTitleInput.focus(), 30);
  }

  function closeColumnModal() {
    if (columnModal.open) {
      columnModal.close();
    } else {
      columnModal.removeAttribute('open');
    }
  }

  async function handleColumnSubmit(e) {
    e.preventDefault();
    const title = (columnTitleInput.value || '').trim();

    if (!title) {
      setStatus(t('emptyColumnName'), 'error');
      columnTitleInput.focus();
      return;
    }

    if (columnSaveBtn) columnSaveBtn.disabled = true;
    try {
      await api('/api/columns', {
        method: 'POST',
        body: JSON.stringify({ title })
      });
      setStatus(t('columnCreated'), 'success');
      closeColumnModal();
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('errorPrefix') + err.message, 'error');
      columnTitleInput.focus();
    } finally {
      if (columnSaveBtn) columnSaveBtn.disabled = false;
    }
  }

  function handleColumnBackdropClick(e) {
    if (e.target === columnModal) {
      closeColumnModal();
    }
  }

  function startRenameColumn(columnId) {
    const column = getColumnById(columnId);
    if (!column) return;

    const columnEl = boardEl.querySelector(`.column[data-column-id="${escapeSelector(columnId)}"]`);
    if (!columnEl) return;
    const titleEl = columnEl.querySelector('.column-title');
    const titleWrap = columnEl.querySelector('.column-title-wrap');
    if (!titleEl || !titleWrap) return;

    // Prevent double-edit
    if (titleWrap.querySelector('.column-title-input')) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'column-title-input';
    input.value = column.title;
    input.maxLength = 80;
    input.setAttribute('aria-label', t('columnNameAria'));

    let finished = false;
    const finish = async (commit) => {
      if (finished) return;
      finished = true;
      const newTitle = input.value.trim();

      if (!commit || newTitle === '' || newTitle === column.title) {
        // Cancel or no change: restore title
        if (input.parentNode) input.replaceWith(titleEl);
        return;
      }

      try {
        await api(`/api/columns/${columnId}`, {
          method: 'PUT',
          body: JSON.stringify({ title: newTitle })
        });
        setStatus(t('columnRenamed'), 'success');
        await loadBoard(false);
      } catch (err) {
        console.error(err);
        setStatus(t('errorPrefix') + err.message, 'error');
        await loadBoard(false);
      }
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finished = true;
        if (input.parentNode) input.replaceWith(titleEl);
        titleEl.focus();
      }
    });

    input.addEventListener('blur', () => {
      finish(true);
    });

    titleEl.replaceWith(input);
    input.focus();
    input.select();
  }

  async function handleDeleteColumn(columnId) {
    const column = getColumnById(columnId);
    if (!column) return;

    const cardCount = column.cards.length;
    const msg =
      cardCount > 0
        ? t('deleteColumnConfirmWithCards', column.title, cardCount)
        : t('deleteColumnConfirm', column.title);

    if (!window.confirm(msg)) return;

    try {
      await api(`/api/columns/${columnId}`, { method: 'DELETE' });
      setStatus(t('columnDeleted'), 'success');
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('errorPrefix') + err.message, 'error');
    }
  }

  // ---------------------------
  // Add card inline form
  // ---------------------------
  function showAddCardForm(columnId) {
    const columnEl = boardEl.querySelector(`.column[data-column-id="${escapeSelector(columnId)}"]`);
    if (!columnEl) return;

    // Remove existing open form in this column
    const existing = columnEl.querySelector('.add-card-form');
    if (existing) {
      existing.querySelector('textarea')?.focus();
      return;
    }

    // Close any other open add-card forms to keep UI tidy
    boardEl.querySelectorAll('.add-card-form').forEach((form) => {
      const col = form.closest('.column');
      if (col) restoreAddCardButton(col);
      form.remove();
    });

    const addBtn = columnEl.querySelector('[data-role="add-card-btn"]');
    if (addBtn) addBtn.style.display = 'none';

    const form = document.createElement('form');
    form.className = 'add-card-form';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitAddCardForm(columnId, form);
    });

    const textarea = document.createElement('textarea');
    textarea.className = 'add-card-input';
    textarea.placeholder = t('cardTitlePrompt');
    textarea.maxLength = 200;
    textarea.rows = 3;
    textarea.required = true;
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeAddCardForm(form, columnId);
      }
    });

    const actions = document.createElement('div');
    actions.className = 'add-card-form-actions';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary btn-small';
    submitBtn.textContent = t('add');

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-ghost btn-small';
    cancelBtn.textContent = t('cancel');
    cancelBtn.addEventListener('click', () => closeAddCardForm(form, columnId));

    actions.appendChild(submitBtn);
    actions.appendChild(cancelBtn);
    form.appendChild(textarea);
    form.appendChild(createEmojiBar(textarea));
    form.appendChild(actions);

    // Insert before the hidden add button
    columnEl.appendChild(form);
    textarea.focus();
  }

  function closeAddCardForm(form, columnId) {
    const columnEl = boardEl.querySelector(`.column[data-column-id="${escapeSelector(columnId)}"]`);
    if (form && form.parentNode) form.remove();
    if (columnEl) restoreAddCardButton(columnEl);
  }

  function restoreAddCardButton(columnEl) {
    const addBtn = columnEl.querySelector('[data-role="add-card-btn"]');
    if (addBtn) addBtn.style.display = '';
  }

  async function submitAddCardForm(columnId, form) {
    const textarea = form.querySelector('textarea');
    const submitBtn = form.querySelector('button[type="submit"]');
    const title = (textarea?.value || '').trim();

    if (!title) {
      setStatus(t('emptyCardTitle'), 'error');
      textarea?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (textarea) textarea.disabled = true;

    try {
      await api(`/api/columns/${columnId}/cards`, {
        method: 'POST',
        body: JSON.stringify({ title })
      });
      setStatus(t('cardCreated'), 'success');
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('errorPrefix') + err.message, 'error');
      if (submitBtn) submitBtn.disabled = false;
      if (textarea) {
        textarea.disabled = false;
        textarea.focus();
      }
    }
  }

  // ---------------------------
  // Card delete (quick action)
  // ---------------------------
  async function handleDeleteCard(cardId) {
    const found = getCardById(cardId);
    if (!found) return;
    const { card } = found;

    if (!window.confirm(t('deleteCardConfirm', card.title))) return;

    try {
      await api(`/api/cards/${cardId}`, { method: 'DELETE' });
      setStatus(t('cardDeleted'), 'success');
      if (activeCardId === cardId && modal.open) modal.close();
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('errorPrefix') + err.message, 'error');
    }
  }

  // ---------------------------
  // Drag and Drop (native HTML5)
  // ---------------------------
  function handleDragStart(e) {
    const cardEl = e.currentTarget;
    const cardId = Number(cardEl.dataset.cardId);
    const columnId = Number(cardEl.dataset.columnId);

    draggingCardId = cardId;
    draggingFromColumnId = columnId;

    cardEl.classList.add('dragging');

    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(cardId));
    }
  }

  function handleDragEnd(e) {
    const cardEl = e.currentTarget;
    cardEl.classList.remove('dragging');
    clearDropIndicator();
    document.querySelectorAll('.cards-list.drag-over').forEach((el) => el.classList.remove('drag-over'));
    draggingCardId = null;
    draggingFromColumnId = null;
  }

  function attachDropHandlers(listEl, columnId) {
    listEl.addEventListener('dragover', (e) => handleDragOver(e, listEl));
    listEl.addEventListener('dragenter', (e) => {
      e.preventDefault();
      listEl.classList.add('drag-over');
    });
    listEl.addEventListener('dragleave', (e) => {
      // Only remove highlight when leaving the list entirely
      const related = e.relatedTarget;
      if (related instanceof Node && listEl.contains(related)) return;
      listEl.classList.remove('drag-over');
      // Remove indicator only if it belongs to this list and we're truly leaving
      if (dropIndicator && dropIndicator.parentNode === listEl && !(related instanceof Node && listEl.contains(related))) {
        // keep indicator logic simple; it will be repositioned on next dragover
      }
    });
    listEl.addEventListener('drop', (e) => handleDrop(e, listEl, columnId));
  }

  function ensureDropIndicator() {
    if (!dropIndicator) {
      dropIndicator = document.createElement('div');
      dropIndicator.className = 'drop-placeholder';
    }
    return dropIndicator;
  }

  function clearDropIndicator() {
    if (dropIndicator && dropIndicator.parentNode) {
      dropIndicator.parentNode.removeChild(dropIndicator);
    }
  }

  function handleDragOver(e, listEl) {
    e.preventDefault(); // allow drop
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
    }
    listEl.classList.add('drag-over');

    const indicator = ensureDropIndicator();
    const afterElement = getDragAfterElement(listEl, e.clientY);

    if (afterElement === null) {
      listEl.appendChild(indicator);
    } else {
      listEl.insertBefore(indicator, afterElement);
    }
  }

  function getDragAfterElement(listEl, mouseY) {
    const draggableElements = Array.from(
      listEl.querySelectorAll('.card:not(.dragging)')
    );

    let closest = { offset: Number.NEGATIVE_INFINITY, element: null };

    for (const child of draggableElements) {
      const box = child.getBoundingClientRect();
      const offset = mouseY - (box.top + box.height / 2);
      // We want the element whose midpoint is closest above the cursor
      if (offset < 0 && offset > closest.offset) {
        closest = { offset, element: child };
      }
    }

    return closest.element; // null means append to end
  }

  function getDropPosition(listEl, indicator) {
    // Position is the index among actual card elements (excluding the indicator)
    const children = Array.from(listEl.children);
    let position = 0;
    for (const child of children) {
      if (child === indicator) break;
      if (child.classList && child.classList.contains('card')) {
        position++;
      }
    }
    return position;
  }

  async function handleDrop(e, listEl, targetColumnId) {
    e.preventDefault();
    e.stopPropagation();

    listEl.classList.remove('drag-over');

    const cardIdRaw = e.dataTransfer ? e.dataTransfer.getData('text/plain') : '';
    const cardId = Number(cardIdRaw || draggingCardId);
    if (!Number.isInteger(cardId) || cardId <= 0) {
      clearDropIndicator();
      return;
    }

    const indicator = ensureDropIndicator();
    // If indicator isn't in this list (e.g. dropped on empty column without dragover firing oddly), place at end
    if (indicator.parentNode !== listEl) {
      listEl.appendChild(indicator);
    }

    const targetPosition = getDropPosition(listEl, indicator);
    clearDropIndicator();

    // Find current card state to avoid unnecessary requests
    const found = getCardById(cardId);
    if (!found) {
      setStatus(t('cardNotFoundReload'), 'error');
      await loadBoard(false);
      return;
    }

    const sourceColumnId = found.column.id;
    const sourcePosition = found.card.position;

    // No-op if dropped in same position
    if (sourceColumnId === targetColumnId) {
      // After removing the card from its source slot conceptually, the target index matches.
      // If dropping into the same slot or the slot right after itself, it's a no-op.
      if (targetPosition === sourcePosition || targetPosition === sourcePosition + 1) {
        return;
      }
    }

    try {
      setStatus(t('movingCard'));
      await api(`/api/cards/${cardId}/move`, {
        method: 'PUT',
        body: JSON.stringify({ column_id: targetColumnId, position: targetPosition })
      });
      clearStatus();
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('moveError') + err.message, 'error');
      await loadBoard(false);
    } finally {
      draggingCardId = null;
      draggingFromColumnId = null;
    }
  }

  // ---------------------------
  // Modal: Card details
  // ---------------------------
  function buildLabelSwatches() {
    labelSwatchesEl.innerHTML = '';

    // "No label" swatch
    const noneBtn = document.createElement('button');
    noneBtn.type = 'button';
    noneBtn.className = 'swatch swatch-none';
    noneBtn.dataset.color = '';
    noneBtn.title = t('noLabel');
    noneBtn.setAttribute('aria-label', t('noLabel'));
    noneBtn.addEventListener('click', () => setSelectedLabelColor(''));
    labelSwatchesEl.appendChild(noneBtn);

    for (const color of LABEL_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.dataset.color = color;
      btn.style.backgroundColor = color;
      btn.title = color;
      btn.setAttribute('aria-label', `${t('labelColor')} ${color}`);
      btn.addEventListener('click', () => setSelectedLabelColor(color));
      labelSwatchesEl.appendChild(btn);
    }
  }

  function setSelectedLabelColor(color) {
    selectedLabelColor = normalizeHexColor(color) || (color === '' ? '' : selectedLabelColor);
    if (color === '') selectedLabelColor = '';

    // Update swatch selection
    labelSwatchesEl.querySelectorAll('.swatch').forEach((el) => {
      const swatchColor = normalizeHexColor(el.dataset.color || '');
      const isSelected = swatchColor === selectedLabelColor && (selectedLabelColor !== '' || el.classList.contains('swatch-none'));
      if (selectedLabelColor === '' && el.classList.contains('swatch-none')) {
        el.classList.toggle('selected', true);
      } else if (selectedLabelColor !== '' && swatchColor === selectedLabelColor) {
        el.classList.toggle('selected', true);
      } else {
        el.classList.toggle('selected', false);
      }
    });

    // Sync color input (keep a valid hex value for the picker)
    if (selectedLabelColor) {
      cardColorInput.value = selectedLabelColor;
    }

    updateLabelPreview();
  }

  function updateLabelPreview() {
    if (selectedLabelColor) {
      labelPreview.textContent = t('labelPreview');
      labelPreview.style.backgroundColor = selectedLabelColor;
      labelPreview.style.color = getContrastTextColor(selectedLabelColor);
      labelPreview.classList.remove('is-empty');
    } else {
      labelPreview.textContent = t('noLabel');
      labelPreview.style.backgroundColor = '';
      labelPreview.style.color = '';
      labelPreview.classList.add('is-empty');
    }
  }

  function openCardModal(cardId) {
    const found = getCardById(cardId);
    if (!found) {
      setStatus(t('cardNotFound'), 'error');
      return;
    }

    const { card, column } = found;
    activeCardId = card.id;
    activeColumnId = column.id;

    modalTitleDisplay.textContent = card.title || t('editCard');
    cardTitleInput.value = card.title || '';
    cardDescInput.value = card.description || '';
    // Default to NOT included for LLM unless explicitly enabled.
    if (cardLlmIncludeInput) cardLlmIncludeInput.checked = card.llm_include === 1;

    setSelectedLabelColor(card.label_color || '');

    modalMeta.textContent = t('columnMeta', column.title, card.id);

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      // Fallback (very old browsers): show as non-modal
      modal.setAttribute('open', '');
    }

    // Focus title for quick edits, with the caret at the end
    setTimeout(() => {
      cardTitleInput.focus();
      const end = cardTitleInput.value.length;
      cardTitleInput.setSelectionRange(end, end);
    }, 30);
  }

  function closeCardModal() {
    if (modal.open) {
      modal.close();
    }
    activeCardId = null;
    activeColumnId = null;
  }

  async function handleSaveCard(e) {
    e.preventDefault();
    if (!activeCardId) return;

    const title = cardTitleInput.value.trim();
    const description = cardDescInput.value;
    const label_color = selectedLabelColor;
    const llm_include = cardLlmIncludeInput ? !!cardLlmIncludeInput.checked : false;

    if (!title) {
      setStatus(t('emptyCardTitleSave'), 'error');
      cardTitleInput.focus();
      return;
    }

    const saveBtn = document.getElementById('save-card-btn');
    saveBtn.disabled = true;

    try {
      await api(`/api/cards/${activeCardId}`, {
        method: 'PUT',
        body: JSON.stringify({ title, description, label_color, llm_include })
      });
      setStatus(t('cardSaved'), 'success');
      closeCardModal();
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('saveError') + err.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  }

  async function handleDeleteCardFromModal() {
    if (!activeCardId) return;
    const found = getCardById(activeCardId);
    const title = found ? found.card.title : t('deleteCard');
    if (!window.confirm(t('deleteCardConfirm', title))) return;

    const deleteBtn = document.getElementById('delete-card-btn');
    deleteBtn.disabled = true;
    try {
      await api(`/api/cards/${activeCardId}`, { method: 'DELETE' });
      setStatus(t('cardDeleted'), 'success');
      closeCardModal();
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setStatus(t('deleteError') + err.message, 'error');
    } finally {
      deleteBtn.disabled = false;
    }
  }

  // Close modal when clicking on the backdrop (outside the panel)
  function handleModalBackdropClick(e) {
    if (e.target === modal) {
      closeCardModal();
    }
  }

  // ---------------------------
  // Settings modal
  // ---------------------------
  function openSettingsModal() {
    settingBoardTitleInput.value = settings.boardTitle || '';
    settingShowTitleInput.checked = !!settings.showTitle;
    settingShowSubtitleInput.checked = !!settings.showSubtitle;
    settingLanguageInput.value = settings.language || 'en';
    themeRadioInputs.forEach((input) => {
      input.checked = input.value === (settings.theme || 'light');
    });
    setImportFeedback('');

    if (typeof settingsModal.showModal === 'function') {
      settingsModal.showModal();
    } else {
      settingsModal.setAttribute('open', '');
    }

    setTimeout(() => settingBoardTitleInput.focus(), 30);
  }

  function closeSettingsModal() {
    if (settingsModal.open) {
      settingsModal.close();
    } else {
      settingsModal.removeAttribute('open');
    }
  }

  // ---------------------------
  // Import / export
  // ---------------------------
  function downloadExport(format) {
    const link = document.createElement('a');
    link.href = `/api/export/${format}`;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (err) {
        console.warn('Clipboard API failed, using fallback:', err);
      }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('Clipboard is not available.');
  }


  function getSelectedImportMode() {
    const checked = importModeInputs.find((input) => input.checked);
    return checked && checked.value === 'replace' ? 'replace' : 'append';
  }

  function setImportFeedback(message, type) {
    if (!importFeedback) return;
    importFeedback.textContent = message || '';
    importFeedback.className = 'import-feedback' + (type ? ' ' + type : '');
  }

  function readFileText(file) {
    if (typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Could not read file.'));
      reader.readAsText(file);
    });
  }

  async function handleImportFile() {
    const file = importFileInput.files && importFileInput.files[0];
    if (!file) {
      setImportFeedback(t('importNoFile'), 'error');
      setStatus(t('importNoFile'), 'error');
      importFileInput.focus();
      return;
    }

    const mode = getSelectedImportMode();
    if (mode === 'replace' && !window.confirm(t('importReplaceConfirm'))) {
      return;
    }

    importBtn.disabled = true;
    setImportFeedback('');
    try {
      const raw = await readFileText(file);
      const trimmed = raw.replace(/^\uFEFF/, '').trim();
      let data = raw;

      if (/\.json$/i.test(file.name) || trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          data = JSON.parse(trimmed);
        } catch (err) {
          throw new Error(t('importInvalidJson'));
        }
      }

      const result = await api('/api/import', {
        method: 'POST',
        body: JSON.stringify({ data, mode })
      });

      if (mode === 'replace') {
        settings = await loadSettings();
        applySettings();
      }

      importFileInput.value = '';
      setImportFeedback('');
      closeSettingsModal();
      setStatus(t('importSuccess', result.columns || 0, result.cards || 0), 'success');
      await loadBoard(false);
    } catch (err) {
      console.error(err);
      setImportFeedback(t('importError') + err.message, 'error');
      setStatus(t('importError') + err.message, 'error');
    } finally {
      importBtn.disabled = false;
    }
  }

  async function handleSettingsSubmit(e) {
    e.preventDefault();

    const newTitle = (settingBoardTitleInput.value || '').trim().slice(0, 60);
    const newLanguage = settingLanguageInput.value === 'de' ? 'de' : 'en';
    const checkedTheme = themeRadioInputs.find((input) => input.checked);
    const newTheme = checkedTheme && checkedTheme.value === 'dark' ? 'dark' : 'light';

    settings = {
      boardTitle: newTitle,
      subtitle: settings.subtitle || '',
      language: newLanguage,
      theme: newTheme,
      showTitle: !!settingShowTitleInput.checked,
      showSubtitle: !!settingShowSubtitleInput.checked
    };

    const saveBtn = document.getElementById('settings-save-btn');
    if (saveBtn) saveBtn.disabled = true;
    try {
      await saveSettings();
      applySettings();
      renderBoard();
      closeSettingsModal();
      setStatus(t('settingsSaved'), 'success');
    } catch (err) {
      console.error(err);
      setStatus(t('saveError') + err.message, 'error');
    } finally {
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  function handleSettingsBackdropClick(e) {
    if (e.target === settingsModal) {
      closeSettingsModal();
    }
  }

  // ---------------------------
  // Event wiring / init
  // ---------------------------
  function wireEvents() {
    addColumnBtn.addEventListener('click', handleAddColumn);
    columnForm.addEventListener('submit', handleColumnSubmit);
    columnCloseX.addEventListener('click', closeColumnModal);
    columnCancelBtn.addEventListener('click', closeColumnModal);
    columnModal.addEventListener('click', handleColumnBackdropClick);

    settingsBtn.addEventListener('click', openSettingsModal);
    settingsForm.addEventListener('submit', handleSettingsSubmit);
    settingsCloseX.addEventListener('click', closeSettingsModal);
    settingsCancelBtn.addEventListener('click', closeSettingsModal);
    settingsModal.addEventListener('click', handleSettingsBackdropClick);

    exportJsonBtn.addEventListener('click', () => downloadExport('json'));
    exportKanbanBtn.addEventListener('click', () => downloadExport('kanban-json'));
    exportMarkdownBtn.addEventListener('click', () => downloadExport('markdown'));
    exportCsvBtn.addEventListener('click', () => downloadExport('csv'));

    importBtn.addEventListener('click', handleImportFile);
    importFileInput.addEventListener('change', () => setImportFeedback(''));

    cardForm.addEventListener('submit', handleSaveCard);
    modalCloseX.addEventListener('click', closeCardModal);
    cancelModalBtn.addEventListener('click', closeCardModal);
    deleteCardBtn.addEventListener('click', handleDeleteCardFromModal);
    modal.addEventListener('click', handleModalBackdropClick);

    // When dialog closes (ESC or programmatic), sync state
    modal.addEventListener('close', () => {
      activeCardId = null;
      activeColumnId = null;
    });

    // Sync title display live
    cardTitleInput.addEventListener('input', () => {
      const v = cardTitleInput.value.trim();
      modalTitleDisplay.textContent = v || t('editCard');
    });

    // Custom color picker
    cardColorInput.addEventListener('input', () => {
      setSelectedLabelColor(cardColorInput.value);
    });

    clearColorBtn.addEventListener('click', () => {
      setSelectedLabelColor('');
    });

    // Global keyboard nicety: Escape closes add-card forms
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.open && !settingsModal.open && !columnModal.open) {
        const openForm = boardEl.querySelector('.add-card-form');
        if (openForm) {
          const col = openForm.closest('.column');
          const colId = col ? Number(col.dataset.columnId) : null;
          openForm.remove();
          if (col) restoreAddCardButton(col);
          if (colId) {
            const btn = boardEl.querySelector(`[data-role="add-card-btn"][data-column-id="${escapeSelector(colId)}"]`);
            if (btn) btn.focus();
          }
        }
      }
    });
  }

  async function init() {
    settings = await loadSettings();
    applySettings();
    attachEmojiBar(cardTitleInput);
    attachEmojiBar(cardDescInput);
    attachEmojiBar(columnTitleInput);
    buildLabelSwatches();
    setSelectedLabelColor('');
    wireEvents();
    await loadBoard(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
