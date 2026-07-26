# OneClick Album AI

OneClick Album AI is the world's smartest AI-powered wedding album designing software, crafted specifically for wedding photographers, album designers, and corporate studios.

This software leverages cutting-edge computer vision natively alongside an enterprise-ready offline-first backend, letting you slash album design time from hours down to just minutes while preserving fully unconstrained manual creativity.

## Features

* **Smart AI Auto-Layout** – Dynamically matches templates to face detection, orientation, smile scores, and perceptual deduplication automatically.
* **Canvas Editor** – A fully native, high-performance editor enabling unlimited undo/redo mapping, exact positioning, rotations, shapes, borders, and asset dragging.
* **PSD Engine** – Unzips layered Photoshop files mapping text paths, groups, blending bounds, and visibility toggles directly onto web layers using Python.
* **Non-Destructive Filtering** – Alter brightness, contrast, blur, and color profiles without touching original imports.
* **Multi-Format Export Pipeline** – Native renderer saving JPEGs, TIFFs, or High-Resolution PDF files locally.
* **Offline-First SQLite Architecture** – No internet connection required to work.

## Structure

The application operates as a strict monorepo architecture:

* **apps/desktop**: Electron UI containing React (Vite + Zustand) frontends.
* **services/auth**: Fastify JWT & Argon2 based auth service.
* **services/core**: Node API router bridging Python interactions, PSD layer extraction, exports, scaling arrays, and asset pools.
* **services/license**: Machine binding logic processing RSA hardware ties securely.
* **packages/database**: SQLite mapped models connecting Prisma globally natively.
* **ai/**: Dedicated FastAPI engine leveraging NumPy, OpenCV and Rembg.

See \`ARCHITECTURE.md\` for more details.
