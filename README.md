# Vue 3 + Node.js + Tailwind Web App

A simple web application built with Vue 3, Node.js, and Tailwind CSS.

## Project Structure

```
padoatest/
├── src/                # Vue 3 frontend source files
│   ├── App.vue
│   ├── main.js
│   └── style.css
├── index.html         # Frontend entry point
├── server.js          # Node.js Express backend
├── vite.config.js     # Vite configuration
├── tailwind.config.js # Tailwind CSS configuration
├── postcss.config.js  # PostCSS configuration
├── package.json       # Unified package.json for all dependencies
└── README.md
```

## Features

- ✅ **Vue 3** frontend with Composition API
- ✅ **Tailwind CSS** for modern, responsive styling
- ✅ **Node.js** Express backend API
- ✅ **Single package.json** for unified dependency management
- ✅ Vite for fast development
- ✅ CORS enabled for cross-origin requests

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

Install all dependencies with a single command:

```bash
npm install
```

This will install all frontend and backend dependencies in one `node_modules` directory.

### Running the Application

#### Option 1: Run Everything Together (Recommended)

Run both frontend and backend simultaneously:

```bash
npm run dev
```

This starts:
- Node.js API on `http://localhost:3001` (or `PORT` if set)
- Vue.js frontend on `http://localhost:3000`

Open `http://localhost:3000` in your browser.

#### Option 2: Run Services Separately

1. **Start the Node.js backend:**
   ```bash
   npm run dev:backend
   ```
   The Node.js API will run on `http://localhost:3001` (or `PORT` if set)

2. **Start the Vue.js frontend:**
   ```bash
   npm run dev:frontend
   ```
   The frontend will run on `http://localhost:3000`

3. **Open your browser** and navigate to `http://localhost:3000`

## Available Scripts

- `npm run dev` - Run both frontend and backend together
- `npm run dev:frontend` - Start Vite development server only
- `npm run dev:backend` - Start Node.js server with auto-reload
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build
- `npm start` - Start Node.js production server

## Environment Variables

### Backend (.env)

The backend already uses environment variables for external services (Pinecone/OpenAI).
You can also configure the server port:

```env
PORT=3001
```

If `PORT` is not set, it defaults to `3001`.

### Frontend (Vite env)

To point the frontend at a non-local backend (e.g. in production), set:

```env
VITE_API_BASE_URL=https://your-backend-domain.com
```

- If `VITE_API_BASE_URL` is **set**, the frontend will call `VITE_API_BASE_URL + /api/...`
- If it is **not set** (default in local dev), the frontend will call relative `/api/...`,
  which works with the Vite dev proxy.

## API Endpoints (Node.js Backend)

- `GET /api/hello` - Returns a greeting message
- `POST /api/query` - Runs a semantic search query against Pinecone
  - Body: `{ "query": "string", "minScore": number }`
- `GET /api/health` - Health check endpoint

## Technology Stack

- **Frontend**: Vue 3, Vite, Tailwind CSS
- **Backend**: Node.js (Express)
- **Styling**: Tailwind CSS via PostCSS
- **Package Management**: Single `package.json` for all dependencies

## Benefits of Unified Structure

- ✅ Single `node_modules` directory (saves disk space)
- ✅ One command to install all dependencies
- ✅ Easier dependency management
- ✅ Simpler project structure
- ✅ Can run both services with one command

## Notes

- The Vue.js frontend uses Vite's proxy to forward `/api` requests to the Node.js backend
- CORS is enabled on the backend to allow cross-origin requests
- The `concurrently` package is used to run multiple npm scripts simultaneously
