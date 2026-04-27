# Project Guidelines

## Code Style
- Use React function components in PascalCase with one component per file.
- Keep shared UI in src/components/common and project-specific UI in src/components/projects.
- Use CSS Modules for component/page styles (Component.module.css) and import as styles.
- Keep global tokens and utility classes aligned with src/index.css.
- Route-level orchestration (fetching, filters, pagination, page state) belongs in page components under src/pages.
- API calls should go through src/services/ApiService.js; avoid direct fetch calls in pages/components.

## Architecture
- App bootstrap is in src/main.jsx, with provider order: AuthProvider -> AppProvider -> App.
- Top-level routing is in src/App.jsx using React Router and lazy-loaded pages.
- Protected route behavior (auth and role gating) is centralized in src/router/PrivateRoute.jsx.
- Authentication state and persistence contracts are in src/context/AuthContext.jsx.
- Cross-cutting notifications/loading/error state is in src/context/AppContext.jsx.
- Data contracts are mock-first via json-server using db.json.

## Build and Test
- Install dependencies: npm install
- Run frontend dev server: npm run dev (Vite on port 5173)
- Run mock backend: npm run server (json-server on port 3001)
- Build production bundle: npm run build
- Preview production bundle: npm run preview
- Lint: npm run lint (max warnings is 0)
- Format: npm run format
- There is currently no test script in package.json.

## Conventions
- For data-backed features, assume both frontend and json-server are running because /api is proxied to localhost:3001.
- Keep route protection and role checks in PrivateRoute instead of duplicating auth logic in pages.
- Follow existing service namespaces (AuthApi, UsersApi, ProjectsApi, TasksApi, CommentsApi, DocumentsApi, NotificationsApi) when extending API calls.
- Use existing page/component patterns as references:
  - src/pages/projects/ProjectList.jsx for list + filter + pagination + modal workflows.
  - src/pages/projects/ProjectDetail.jsx for tabbed detail pages with role-based actions.
  - src/components/projects/MilestonesBoard.jsx for drag-and-drop mutation flows.
- If app startup or build fails due to missing lazy-loaded route files referenced in src/App.jsx, confirm expected page modules before adding new routes.