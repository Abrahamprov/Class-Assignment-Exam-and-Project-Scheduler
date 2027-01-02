# Frontend

This directory contains the React and Vite frontend for the AMU Academic Scheduler.

## Development

```sh
npm install
npm run dev
```

The app uses `VITE_API_URL` when provided; otherwise it connects to `http://127.0.0.1:8000/api/`.
For a custom local API URL, copy `.env.example` to `.env.local` and set `VITE_API_URL`.
Vite exposes `VITE_` variables to the browser, so do not put credentials or other secrets in this file.
