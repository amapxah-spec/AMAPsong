# AMAPsong

Offline-first music player PWA. Built with React, TypeScript and Vite.

## Features
- Import audio files from your device.
- Store audio blobs locally in IndexedDB (not uploaded to a server).
- Play saved music while offline.
- Favorites, search, playback controls and installable PWA shell.
- Vercel-ready static deployment.

## Development
```bash
npm install
npm run dev
npm run build
```

## Deploy to Vercel
Import this GitHub repository in Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Offline notes
Open the deployed app once while online so the service worker can cache the app shell. Add audio files from the device; they are saved in that browser's IndexedDB and remain available offline on that device. Browser storage can be cleared by the user or reclaimed by the OS. This app does not sync audio between devices.
