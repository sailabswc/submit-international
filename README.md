# SubMIT™ International

**A SA-iLabs™ compliance and regulatory intelligence platform, powered by Emma-i™.**

This repository is the working application baseline selected for Build 001. It uses the existing React/Vite frontend, Express API and PostgreSQL database. The original first archive is not part of this build.

## Windows quick install

1. Extract this ZIP to a normal local folder (for example `C:\\SA-iLabs\\SubMIT-International`).
2. Double-click `INSTALL-SUBMIT-INTERNATIONAL.cmd` and approve the Windows administrator prompt.
3. The installer checks/installs Node.js LTS and PostgreSQL 17, creates the local database and secure `.env` file, runs `npm ci` against the committed lockfiles, builds the frontend, and creates a desktop shortcut.
4. Double-click the **SubMIT International** desktop shortcut to start the application and open `http://localhost:5000`.

Initial installation requires internet access for winget and npm package downloads. Once installed, the local application and PostgreSQL database run on the PC. Cloud AI providers and third-party integrations still require internet access; local Emma-i/Ollama support is a separate integration milestone and is not claimed as complete in this build.

## Manual development setup

Requirements: Node.js 20+, PostgreSQL 15+, and npm.

```powershell
npm ci --prefix submit-international-backend
npm ci --prefix submit-international-frontend
npm run build --prefix submit-international-frontend
```

Create `submit-international-backend/.env` from `.env.example`, set a strong unique `JWT_SECRET` and the PostgreSQL credentials, and create database `submit_international_db`. Start the API with `npm start --prefix submit-international-backend`. The backend applies database migrations during startup and serves the built frontend on port 5000.

For frontend development, run `npm run dev --prefix submit-international-frontend`; Vite uses port 5173 and proxies API requests to port 5000.

## Project layout

- `submit-international-frontend/` — React 18 + Vite user interface.
- `submit-international-backend/` — Express API, PostgreSQL migrations, authentication, AI provider framework and application services.
- `INSTALL-SUBMIT-INTERNATIONAL.ps1` — Windows first-time dependency and database setup.
- `START-SUBMIT-INTERNATIONAL.ps1` — local application launcher.
- `docker-compose.yml` — optional container-based deployment configuration.
- Historical legal-generator source has been preserved separately and is not bundled with the application.

## Build status and limitations

This is a source recovery/rebranding build, not yet a certified production release. Dependency installation and frontend production compilation must be completed on the target Windows PC; the current build environment could not complete an npm registry download. The Windows installer script has not yet been executed on a Windows machine. Review `BUILD-001-STATUS.md` for verified checks, outstanding items and the next acceptance gates.

## Brand and legal note

Product-facing application branding uses **SubMIT™ International** and **SA-iLabs™**. **Emma-i™** is retained as a separate SA-iLabs-owned AI identity. The historical legal-generator material is preserved unchanged because it contains client, ownership and IP-assignment statements; it is excluded from the runtime installer. Do not alter or delete those historical records without checking the underlying signed agreements and confirming the rights position.

The SubMIT name is provisional pending a proper trademark clearance in the intended countries and relevant software/service classes. Use of ™ does not mean the mark is registered.
