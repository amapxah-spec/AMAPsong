# AMAPsong

AMAPsong combines YouTube music discovery and official online playback with a local offline audio library. Built with React, TypeScript, Vite, IndexedDB and Vercel Functions.

## Features
- Search YouTube videos using YouTube Data API v3.
- Play selected videos using the official YouTube embedded player.
- Import audio files you own or are licensed to store and play offline.
- Store audio blobs locally in IndexedDB; files are not uploaded.
- Favorites, local library search, playback controls and installable PWA.

## YouTube API setup
1. Create a Google Cloud project and enable YouTube Data API v3.
2. Create an API key and restrict it to YouTube Data API v3.
3. In Vercel, open Project → Settings → Environment Variables.
4. Add YOUTUBE_API_KEY for Production (and Preview if needed).
5. Redeploy.

The key is used only by the Vercel serverless function at /api/youtube-search, not exposed in browser JavaScript. Configure API quotas and restrictions in Google Cloud.

## Development
Run npm install, npm run dev and npm run build. The API route is a Vercel Function. For local API testing, use vercel dev with YOUTUBE_API_KEY in .env.local.

## Deploy
Import this repository in Vercel. Framework: Vite. Build command: npm run build. Output directory: dist.

## Offline behavior and limitations
Open the deployed app once while online so the service worker can cache the app shell. Imported audio is stored in that browser IndexedDB and remains available offline on that device. Browser storage may be cleared or reclaimed by the OS. Audio does not sync between devices.

YouTube search and playback require internet. The official YouTube player streams YouTube content; AMAPsong does not extract, download, convert, or save YouTube audio/video. Offline playback is only for audio files you own or have permission to download and store. YouTube Premium offline downloads remain within the official YouTube app/service.
