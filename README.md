Workflow Notepad - A Kanban Board

A small, functional Kanban board built with vanilla HTML, CSS, and JavaScript (no frontend frameworks) and a lightweight Node.js + Express + SQLite backend.

Features

• Kanban board with horizontal columns (e.g. To Do / In Progress / Done)
• Create, rename, and delete columns
• Create, edit, and delete cards
• Drag & drop cards within and between columns (native HTML5 Drag and Drop API)
• Card details modal (title, description, color label)
• Persistent storage in a local SQLite database (workflow.db)
• Automatic database creation and seed data on first run
• Configurable board title, subtitle, language, and theme via config.json
	• Language: German (de) / English (en)
	• Theme: light / dark
	• Show/hide board title and subtitle

Tech Stack

• Frontend: HTML5, modern CSS (Flexbox/Grid), vanilla JavaScript (fetch API)
• Backend: Node.js, Express
• Database: SQLite via better-sqlite3

Project Structure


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
    ├── style.css        # Styles (light/dark theme)
    └── app.js           # Client-side logic (fetch, rendering, DnD, settings)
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

On the first start, `workflow.db` is created automatically and seeded with 3 example columns and sample cards.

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

## License

This project is dedicated to the public domain under the [Unlicense](LICENSE).

