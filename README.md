# Workflow Notepad - A Kanban Board

A small, functional Kanban board built with vanilla HTML, CSS, and JavaScript (no frontend frameworks) and a lightweight Node.js + Express + SQLite backend.

![Workflow Notepad screenshot](Workflow-Notes.png)

## Features

- Kanban board with horizontal columns (e.g. To Do / In Progress / Done)
- Create, rename, and delete columns
- Create, edit, and delete cards
- Drag & drop cards within and between columns (native HTML5 Drag and Drop API)
- Card details modal (title, description, color label)
- Emoji quick picker for column titles, card messages, and card descriptions
- Persistent storage in a local SQLite database (`workflow.db`)
- Automatic database creation and seed data on first run
- Configurable board title, subtitle, language, and theme via `config.json`
  - Languages are loaded from separate files in `public/languages/` (English, German, Spanish included; add your own `<code>.conf`)
  - Theme: light / dark
  - Show/hide board title and subtitle
- Export and import in several brand-neutral formats (see below)
- Markdown export (`worflow-markdown.md`) contains only cards marked for LLM (human-only notes are excluded)
- Built-in English user manual at `/manual.html`

## Tech Stack

- **Frontend:** HTML5, modern CSS (Flexbox/Grid), vanilla JavaScript (`fetch` API)
- **Backend:** Node.js, Express
- **Database:** SQLite via `better-sqlite3`

## Project Structure

```text
.
├── server.js            # Express server + REST API + static file serving
├── database.js          # SQLite setup, schema, seeding, DB helpers
├── package.json
├── config.example.json  # Example configuration
└── public/
    ├── index.html       # Board UI + dialogs
    ├── manual.html      # English user manual
    ├── style.css        # Styles (light/dark theme)
    ├── app.js           # Client-side logic (fetch, rendering, DnD, settings)
    └── languages/       # Translation files (en.conf, de.conf, es.conf, ...)
```

Runtime files (created automatically, ignored by git):

- `workflow.db` – SQLite database
- `config.json` – your local board settings

## Getting Started

### Prerequisites

- Node.js (recent LTS version tested on Linux)
- npm

### Install

```bash
npm install
```

### Run

```bash
npm start
# or
node server.js
```

Open the app at: http://localhost:3000

On the first start, `workflow.db` is created automatically and seeded with 3 example columns and sample cards. Seed data is only added when the database file is created for the first time; an existing database is never re-seeded, even if you delete all columns.

### Install on Windows

First, make sure you have **Node.js** (LTS version) installed. You can download it here: https://nodejs.org/en

Download and extract this repository, then choose one of the two options below:

#### Option 1: Double-Click App Mode (Batch File)
1. Create a new text file in the main project folder and save it as `workflow-notepad.bat`.
2. Paste the following code into the file:

```bat
@echo off
title Workflow-Notepad Server
cd /d "%~dp0"

:: Install dependencies automatically on first run
if not exist "node_modules\" (
    echo First run: Installing required modules, please wait...
    call npm install
)

:: Start the server in a minimized background window
start "WorkflowNotepadBackend" /min node server.js

:: Wait 1 second until the server is ready
timeout /t 1 /nobreak >nul

:: Open the board in a standalone Edge app window and wait until it is closed
start /wait msedge --app=http://localhost:3000 --new-window

:: Stop the background server once the app window is closed
taskkill /fi "WINDOWTITLE eq WorkflowNotepadBackend*" /f >nul 2>&1
```

3. *(Optional)* Right-click `workflow-notepad.bat` -> **Send to -> Desktop (create shortcut)** or copy the shortcut to your Start Menu folder (`%AppData%\Microsoft\Windows\Start Menu\Programs`) for quick access.

#### Option 2: Start via Terminal
Open a terminal (Command Prompt or PowerShell) inside the project folder and run:

```bash
npm install
npm start
```
Then open `http://localhost:3000` in your browser.

## Configuration

The board settings are stored in `config.json` in the project root.  
You can copy the example file:

```bash
cp config.example.json config.json
```

Example:

```json
{
  "boardTitle": "My Board",
  "subtitle": "A simple Kanban workflow – stored locally in SQLite",
  "language": "en",
  "theme": "light",
  "showTitle": true,
  "showSubtitle": true
}
```

Notes:
- `subtitle` can be customized in `config.json` (leave empty to use the default subtitle for the selected language).
- Settings can also be changed in the app via the **Settings** dialog.

### Languages

All user-interface text lives in `public/languages/`. Each file uses a simple
`key = value` format with one optional `meta.name` entry for the name shown in
the language dropdown:

```conf
meta.name = English

settings = Settings
cancel = Cancel
deleteColumnConfirm = Really delete column "{0}"?
```

To add a language, copy an existing file, rename it to a language code such as
`fr.conf`, translate the values, and reload the app. The file is detected
automatically and appears in **Settings → Language**. Use `\n` for line breaks
and `{0}`, `{1}`, ... for placeholders. If a key is missing, the English text is
used as a fallback.

## Import & Export

The **Settings** dialog contains an **Import & Export** section. All downloads use neutral filenames and are sent with `Content-Disposition: attachment`.

| Export | Format | Purpose |
| --- | --- | --- |
| Backup | JSON (`workflow-notepad-v1`) | Complete backup and restore, including board configuration |
| Kanban standard | JSON (`lists` / `cards`) | Portable exchange with other kanban-style tools |
| Markdown | `.md` (`worflow-markdown.md`) | LLM-oriented board export (only cards marked for LLM) |
| CSV | `.csv` (UTF-8 BOM, `;` separator) | Spreadsheets and bulk editing |

Import accepts a file or a `data` payload and auto-detects native backups, kanban JSON, LLM plan XML, and CSV. The `mode` controls what happens to the existing board:

- `append` – adds imported columns after the existing ones. Same-named columns are **not** merged and cards are **not** deduplicated.
- `replace` – deletes all existing columns and cards first. A native backup also restores its saved configuration after confirmation.

Closed lists and cards are skipped, entries are sorted by position, and color names or hex values are mapped to valid label colors. Request bodies are limited to 10 MB.

A step-by-step guide is available in the app at `/manual.html` (source: [`public/manual.html`](public/manual.html)).

## API Endpoints

- `GET /api/board` – get columns with cards
- `POST /api/columns` – create column
- `PUT /api/columns/:id` – rename column
- `DELETE /api/columns/:id` – delete column (and its cards)
- `POST /api/columns/:id/cards` – create card
- `PUT /api/cards/:id` – update card details
- `PUT /api/cards/:id/move` – move/reorder card (`column_id`, `position`)
- `DELETE /api/cards/:id` – delete card
- `GET /api/config` – read config
- `PUT /api/config` – update config
- `GET /api/languages` – list available languages (`{ code, name }`)
- `GET /api/languages/:code` – load a language bundle
- `GET /api/export/:format` – export board as `json`, `kanban-json`, `markdown` (`md`), `csv`, or `llm`
- `POST /api/import` – import board data (`{ "data": ..., "mode": "append" | "replace" }`)

## License

This project is dedicated to the public domain under the [Unlicense](LICENSE).

