# Gemini ខ្មែរ (Daxx)

A bilingual Khmer & English AI chatbot built with Next.js, Tailwind CSS, and the Google GenAI SDK (`@google/genai`).

## Features

- **Streaming Chat & Vision**: Real-time streaming responses with image attachment support (`POST /api/chat`).
- **Google Search Grounding**: Optional web-grounded answers with source chips.
- **Native Khmer & English TTS**: Speech synthesis (`POST /api/tts`) that wraps raw PCM output into playable WAV audio with client-side caching.
- **Bilingual UI & Tones**: Khmer (`km`) / English (`en`) interface dictionary, 4 persona tones (`casual`, `formal`, `translator`, `coder`), voice typing, and `localStorage` persistence.

## Setup

1. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.
2. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```
