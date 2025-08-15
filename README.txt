
Utradi Trader (Static Frontend) — by Javed Ahmed
================================================

What this is
------------
A clean, mobile-friendly UI for a manual signal bot:
- Pairs filter + selector (includes PKR/INR/BDT/EGP)
- Timeframes: 5s, 30s, 1m, 2m, 5m
- Manual "Get Signal" button
- Clear BUY (green), SELL (red), WAIT (yellow) signal box
- Current candle, Next candle, Market status (Good/Fair/Risky)
- Theme toggle (Dark/Light) + permanent wallpaper/logo
- Deterministic demo signal engine (no random) so you can test flow

IMPORTANT
---------
This package is **frontend-only**. The included demo engine synthesizes OHLC data deterministically
per timeframe/candle to simulate behavior for testing UX and timing (including 5-second candles).
For real accuracy, connect a real market-data source (broker API, WebSocket feed) and replace
`synthOHLC()` with actual candles, then keep `makeSignal()` or your own strategy.

Deploy to Vercel
----------------
Option A: Upload ZIP
  • Vercel Dashboard → Add New Project → (Upload) → drop this ZIP → Deploy

Option B: GitHub import
  • Create repo, upload these files, then Vercel → New Project → Import Git Repository

Custom Data (API)
-----------------
- Switch the "Mode" dropdown to "Custom API"
- Replace the alert in script.js in that branch with your fetch/WebSocket to get real candles
- Keep the per-candle stability (index = Math.floor(Date.now()/tfMs)) to align signals with timeframe
