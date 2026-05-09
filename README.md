# Pokopia Builder

Upload a screenshot or photo of any environment and get back a block recipe — a sorted list of Pokopia blocks and how many you'll need to recreate the scene.

## How it works

1. You upload an image (landscape, building, road, etc.)
2. The app sends it to Claude's vision API along with the Pokopia block catalog
3. Claude analyzes the scene and estimates which blocks and quantities you'd need
4. The recipe is displayed sorted by block count

---

## Setup

### Requirements

- [Node.js](https://nodejs.org) v18 or later
- An Anthropic API key (free to get, see below)

### 1. Get an Anthropic API key

1. Go to **[console.anthropic.com](https://console.anthropic.com)**
2. Sign up for a free account (or log in)
3. Click **"API Keys"** in the left sidebar
4. Click **"Create Key"**, give it a name, and copy the key — it starts with `sk-ant-`

> New accounts get free credits to start with, so you can try the app right away.

### 2. Clone and install

```bash
cd pokopia-builder
npm install
```

### 3. Add your API key

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder:

```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
PORT=3001
```

### 4. Start the dev server

```bash
npm run dev
```

This starts both the frontend (Vite on port 5173) and the backend (Express on port 3001) together.

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## Project structure

```
pokopia-builder/
├── server/
│   └── index.js          # Express backend — calls Claude API
├── src/
│   ├── App.jsx            # Main app component
│   ├── App.css            # Styles
│   ├── main.jsx           # React entry point
│   ├── components/
│   │   ├── ImageUploader.jsx   # Drag & drop image picker
│   │   └── RecipeResults.jsx   # Recipe display
│   └── data/
│       └── blocks.js      # Pokopia block catalog
├── .env.example
├── vite.config.js
└── package.json
```

## Customizing the block catalog

Edit [`src/data/blocks.js`](src/data/blocks.js) to add, remove, or rename blocks as you discover more items in the game. The list is sent to Claude on every analysis request, so any changes take effect immediately.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start frontend + backend in watch mode |
| `npm run build` | Build the frontend for production |
| `npm run start` | Run the backend only (for production) |
