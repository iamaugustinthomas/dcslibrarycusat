# Department of Computer Science (DCS) Library — CUSAT

Official digital portal for the **Department of Computer Science Library, Cochin University of Science and Technology (CUSAT)**. Built as a full-stack React + Express web application backed by **MongoDB Atlas** (with automatic local JSON persistence when `MONGODB_URI` is not configured), designed so librarians can manage every link, notice, image, font, and policy directly from the browser.

---

## Features

### Public Library Portal
- **Header & Quick Navigation:** Prominent link to the **CUSAT University Library** (`http://library.cusat.ac.in/`), section navigation, and **Librarian Login**.
- **CUSAT OPAC Catalog Search:** Search books, authors, and keywords directly against **CUSAT OPAC** (`http://opac.cusat.ac.in/`), plus quick links to **CUSAT OPAC** and **CUSAT Union OPAC** (`http://unionopac.cusat.ac.in/`).
- **Dismissible Top Announcement Banner:** Editable alert bar for exam hours, holiday schedules, or urgent notices.
- **Welcome & Mission Section:** Dedicated introduction to the DCS Library's mission and research focus areas (AI, Data Science, Machine Learning, Software Engineering, Computer Networks, Cybersecurity, and emerging technologies).
- **Visual Digital Resources & E-Portal Directory:** Filterable directory pre-populated with 14 CUSAT and academic portals:
  1. CUSAT University Library (`http://library.cusat.ac.in/`)
  2. CUSAT OPAC (`http://opac.cusat.ac.in/`)
  3. CUSAT Union OPAC (`http://unionopac.cusat.ac.in/`)
  4. CUSAT Official Website (`https://cusat.ac.in/`)
  5. Dyuthi — CUSAT Digital Repository (`http://dyuthi.cusat.ac.in/`)
  6. CUSAT Remote Access (IDP) (`https://idp.cusat.ac.in/`)
  7. CUSAT IRINS (`https://cusat.irins.org/`)
  8. ONOS — One Nation One Subscription (`https://www.onos.gov.in/`)
  9. Shodhganga (`https://shodhganga.inflibnet.ac.in/`)
  10. Wiley Online Library (`http://onlinelibrary.wiley.com/`)
  11. DELNET Discovery Portal (`https://discovery1.delnet.in/`)
  12. EPWRF India Time Series (`http://www.epwrfits.in/`)
  13. Manupatra (`https://www.manupatrafast.in/`)
  14. NotNul Academic e-Books (`https://notnul.com/`)
- **Department Notice Board:** Pinned and recent notices with dates and categories.
- **DCS Quick Archives:** Editable links for M.Tech/MCA/PhD question papers, project reports, and new arrivals.
- **Library Information & Rules:** Opening hours, borrowing limits by member category, library rules, and librarian contact details.

### Librarian Mode (Full Browser-Based Management)
Sign in via **Librarian Login** to enable the Librarian Bar and edit the entire portal:
- **Resources, Notices & Archives:** Add, edit, reorder, pin, or delete entries with instant toast feedback.
- **Image Management & Automatic Compression (> 2.5 MB):**
  - Replace the Hero Reading Hall photo, Welcome section photo, or any Resource Card thumbnail by pasting an image URL, choosing a built-in gallery photo, or uploading from your device.
  - Files larger than **2.5 MB** automatically open an inline **Compress & Preview** panel with live preview, dimension/size savings readout, quality slider, max-width selector, and WebP/JPEG output format selector before uploading.
- **Typography & Font Switcher:**
  - Switch between **Academic Web Fonts** (`Fraunces`, `Playfair Display`, `Lora`, `Cormorant Garamond`, `Plus Jakarta Sans`, `Bricolage Grotesque`, `DM Sans`, `Manrope`, `Public Sans`, `Source Serif 4`) and **Premium System Fonts** (`System UI` SF Pro / Segoe UI, `System Serif` New York / Iowan Old Style, `Book System Serif` Charter / Cambria, `Didone Display` Didot / Bodoni, `Neo-Grotesque` Helvetica Neue / Avenir, `Humanist System Sans` Seravek / Calibri).
  - Includes one-click curated pairings and a live specimen preview.
- **Site Settings & Librarian Security:** Edit hero copy, OPAC URLs, welcome paragraphs, top banner, hours, borrowing limits, rules, contact details, and Librarian password.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React, Vite 8
- **Backend:** Node.js, Express 4 (`server.ts`), TypeScript (`tsx`)
- **Database:** MongoDB Atlas via Mongoose 9 (with persistent local JSON fallback at `data/library-store.json` if `MONGODB_URI` is unset)
- **Authentication:** `bcryptjs` password hashing + `jsonwebtoken` (JWT) Bearer sessions

---

## Project Structure

```text
├── server.ts                  # Express server, API routes, Vite dev middleware & static hosting
├── server/
│   ├── defaultData.ts         # Default settings, 14 CUSAT portals, notices, and archives
│   ├── models.ts              # Mongoose schemas (SiteSettings, ResourceLink, Notice, Archive, AdminUser)
│   ├── seed.ts                # Standalone MongoDB Atlas seed script
│   └── validation.ts          # Server-side input, URL, and typography allowlist validators
├── src/
│   ├── App.tsx                # Root portal layout, state orchestration, and Librarian modals
│   ├── components/            # Modular UI components (Header, HeroOpacSearch, ResourceCard, etc.)
│   ├── types/library.ts       # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── fonts.ts           # Curated Web & Premium System font stacks and CSS variable applier
│   │   ├── imageCompression.ts# Client-side Canvas image compression utility (> 2.5 MB workflow)
│   │   └── urlSafety.ts       # Safe URL/image path validation helpers
│   └── assets/images/         # Built-in library & portal visual assets
├── index.html                 # HTML entry point & Google Fonts stylesheet
├── .env.example               # Environment variable template
└── package.json               # Scripts and dependencies
```

---

## Getting Started

### 1. Prerequisites
- Node.js 20+
- npm (or bun)
- Optional: A **MongoDB Atlas** cluster connection string (`MONGODB_URI`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Optional | MongoDB Atlas connection string. When provided, all data is stored in MongoDB Atlas. When omitted, data persists locally in `data/library-store.json`. |
| `ADMIN_USERNAME` | Optional | Overrides the Librarian login username via environment variables. |
| `ADMIN_PASSWORD` | Optional | Overrides the Librarian login password via environment variables. Leave both unset to use the first-run setup flow inside the Librarian Login modal. |
| `JWT_SECRET` | Optional | Secret key used to sign Librarian session tokens (recommended in production). |
| `PORT` | Optional | Server port (defaults to `3000`). |

### 4. Seed MongoDB Atlas (Optional)
The server automatically seeds default data into an empty MongoDB database on startup. To run the seed script manually (or reset collections with `--reset`):
```bash
npm run seed
# or reset to defaults:
npm run seed -- --reset
```

### 5. Run in Development
```bash
npm run dev
```
The app runs at `http://localhost:3000`.

### 6. Build & Run in Production
```bash
npm run build
npm start
```

### 7. Type-Check / Lint
```bash
npm run lint
```

---

## Security Notes

- **Librarian Authentication:** Passwords are hashed with `bcryptjs`; authenticated routes require a valid JWT Bearer token kept in memory on the client.
- **Image Uploads:** `POST /api/upload-image` requires Librarian authentication, verifies both MIME type and binary file headers (JPEG, PNG, WebP), enforces a strict 2.5 MB limit, and writes randomized filenames inside `uploads/`.
- **Strict Validation:** External links and uploaded image paths block unsafe URL schemes (`javascript:`, `data:`), and typography choices are validated against an explicit allowlist on both client and server.

---

## Author

Maintained by **[@iamaugustinthomas](https://github.com/iamaugustinthomas)** for the Department of Computer Science Library, CUSAT.
