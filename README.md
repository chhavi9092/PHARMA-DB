# PharmaDB – AI‑augmented Pharmaceutical List Management

## Overview
PharmaDB is a **full‑stack web application** that lets users manage multiple pharmaceutical lists (target lists, call lists, formulary decisions, event invitations, etc.) through a sleek React UI and a conversational chatbot powered by **Google Gemini** and **LangGraph**.  The chatbot can **add**, **update**, and **delete** HCP records, automatically logs every action, and surfaces a rich work‑history view.

---

## 🎯 Key Features
- **Natural‑language CRUD** – Interact with the system via the sidebar chatbot (`add`, `update`, `delete`).
- **Conversational Memory** – The bot retains context across multiple turns.
- **Work History & Versioning** – Every action is stored in `work_logs` with request and version IDs and displayed in a dark‑mode UI.
- **Interactive Architecture Diagram** – `/architecture` route visualises the whole stack with glass‑morphism styling.
- **Premium UI** – Dark theme, smooth micro‑animations, responsive layout, and Tailwind‑CSS design system.
- **Authentication & RBAC** – Clerk handles sign‑in, role‑based permissions, and session management.

---

## Architecture Diagram
```
+-------------------+      +-------------------+      +-------------------+
|   Frontend (React| ---> |   FastAPI Backend | ---> |   Supabase DB    |
|   + Tailwind CSS) |      |   + LangGraph      |      |   + Tables:      |
+-------------------+      +-------------------+      |   work_logs,    |
          ^                         ^                 |   list_versions |
          |                         |                 +-------------------+
          |                         |
          |                +-------------------+
          +----------------|   Gemini API      |
                           +-------------------+
```
The diagram lives at `/architecture` and is rendered by the `ArchitectureDiagram` component.

---

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Lucide icons, React Router, Clerk (auth)
- **Backend**: FastAPI, Python 3.12, LangGraph, Google Gemini, Supabase client
- **Database**: Supabase (PostgreSQL) – tables for lists, `work_logs`, `list_versions`, `list_requests`
- **Auth**: Clerk (OAuth, RBAC)
- **Dev Tools**: npm, pnpm, Vite, Python virtual‑env, Git

---

## Getting Started
### Prerequisites
- Node.js ≥ 18 and npm
- Python 3.12+ with `venv`
- A Supabase project (free tier works) – create tables as described in `backend/app/schema.sql`
- Clerk account for authentication

### Backend Setup
```bash
cd pharma-list/backend
python -m venv venv
source venv/Scripts/activate   # PowerShell on Windows
pip install -r requirements.txt

# Copy env template and fill in secrets
cp .env.example .env
# Set GEMINI_API_KEY, SUPABASE_URL, SUPABASE_KEY, CLERK_... etc.

uvicorn app.main:app --reload   # API runs on http://localhost:8000
```
### Frontend Setup
```bash
cd pharma-list/pharma-frontend
npm install
npm run dev   # Vite dev server on http://localhost:5173
```
Open the URL, sign‑in with Clerk, and explore the dashboard, list view, and the Architecture diagram.

---

## API Endpoints (selected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/query` | Chatbot query – receives user message, returns response and updated chat history |
| `GET`  | `/lists` | Fetch all lists for a domain |
| `POST` | `/lists/{list_name}/add` | Add a new HCP record (used by the bot) |
| `PATCH`| `/lists/{list_name}/update` | Update an existing HCP |
| `DELETE`| `/lists/{list_name}/delete` | Delete an HCP record |
| `GET`  | `/work_logs/{domain_id}` | Retrieve work‑history for a domain (used by Work History page) |

---

## Screenshots / Demo
Add screenshots to `docs/` and embed them here if you wish.

---

## Contributing
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/awesome‑thing`).
3. Make your changes and ensure the app still builds (`npm run build` & `pytest`).
4. Open a Pull Request – describe the change and any required migrations.

---

## License
This project is licensed under the **MIT License** – see `LICENSE` for details.

---

*Happy hacking!*
