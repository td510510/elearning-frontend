# Frontend Structure

This project follows a feature-first structure:

- `app/` — App layout and route-level components
- `components/` — Shared, reusable UI components
- `features/` — Feature-based modules (auth, dashboard, etc.)
- `hooks/` — Custom React hooks
- `services/` — API clients and service layers
- `lib/` — Utilities and helpers
- `types/` — Global TypeScript types & interfaces
- `constants/` — App-wide constants
- `config/` — Centralized app configuration
- `context/` — React contexts
- `store/` — State management (Zustand/Redux/Jotai)
- `styles/` — Global styles
- `utils/` — Small utility functions

Use `index.ts` files to re-export modules for cleaner imports.
