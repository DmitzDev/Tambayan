# Tambayan Web Application

This is the web application for **Tambayan** (Social Network for Everyone), engineered with React 19, Vite, TypeScript, and Firebase Realtime Firestore & Authentication.

## Core Rules & Architecture

1. **Web App Framework**: React 19 + Vite.
2. **Design & Styling**: Pure Vanilla CSS 4-color design system based on the Tambayan brand icon — Royal Blue (`#1B4FD8`), Deep Navy (`#102A63`), Crisp White & Cool Ice (`#FFFFFF` / `#F4F6FA`), and Deep Ink (`#111827`). Avoid Tailwind unless explicitly requested.
3. **Images**: 100% lightweight `.webp` images stored in `public/images/`.
4. **Data & Auth**: 100% live real-time Firebase Auth and Firestore. Never use dummy or mock account data.
5. **Commands**:
   - `npm run dev`: Run local Vite dev server on port 3000.
   - `npx tsc --noEmit`: Typecheck TypeScript files.
   - `npm run build`: Production bundle verification.
