# codeChapters

A Netflix-style site for short coding courses. Each course has seasons, each season has episodes, and each episode is a short video: a YouTube Short, a direct .mp4 link or an Instagram reel.

- **Users** need no login. They browse courses, pick a season and watch episodes in a full-screen reel player with Back, Previous and Next. A **Continue watching** row on the home page and a Resume button on each course remember where they stopped (kept in the browser's localStorage, so it's per device).
- **Admin** signs in with email and password (no sign up). The 14 courses are fixed in `src/catalog.js` (title, description, cover). The admin sets each course's PDF link, adds and edits seasons and episodes, and switches each course between Coming soon (course page and PDF visible, episodes locked) and Published. The first admin visit creates any missing course in Firestore. Only Firebase Auth UID `D95yNzRb88hcLCWMeJg2Gjzgu6P2` can get in and write data.

### Course PDFs

Upload each PDF to Google Drive, set sharing to **Anyone with the link**, and paste the share link into the course's **PDF link** field in the admin dashboard, then Save. The site turns it into a direct download link. Covers are in `public/covers/`.

Built with plain JavaScript, [Vite](https://vite.dev) and Firebase (Firestore + Auth).

## Setup

```bash
npm install
cp .env.example .env      # then fill in the Firebase web config
npm run dev               # http://localhost:5173
```

`.env` is gitignored. The Firebase web config is not a secret (it ships to every visitor's browser anyway); the real protection is `firestore.rules`.

### One-time Firebase setup

1. **Authentication:** Firebase console > Authentication > Sign-in method > enable **Email/Password**. Under Users, make sure the admin account exists and its UID is `D95yNzRb88hcLCWMeJg2Gjzgu6P2`. Don't create any other users.
2. **Firestore:** create the database (production mode), then deploy the rules:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules
   ```
3. **Hosting (optional):**
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
   The site is fully static (`dist/`), so any static host works.

### GitHub Pages

`.github/workflows/deploy.yml` builds and publishes on every push to `main`. One-time setup in the repo settings:

1. **Settings > Pages > Build and deployment > Source:** choose **GitHub Actions**.
2. **Settings > Secrets and variables > Actions > Variables:** add each `VITE_*` value from your `.env` (same names).
3. Re-run the workflow (Actions tab > Deploy to GitHub Pages > Run workflow).

Site: https://kedarisettisatwik.github.io/codeChapters/

### Local emulators (optional)

Set `VITE_USE_EMULATORS=true` in `.env`, then run `firebase emulators:start --only auth,firestore` next to `npm run dev`. The rules file is loaded automatically.

## Pages

The app uses hash routes, so it works on any static host without rewrite rules.

| Route | Page |
|---|---|
| `#/` | Course grid |
| `#/course?id=…` | Course page with season tabs and episode list |
| `#/watch?course=…&season=…&episode=…` | Full-screen reel player (← / → keys switch episodes, Esc goes back) |
| `#/admin/login` | Admin sign in |
| `#/admin` | Dashboard: create, edit, delete courses, seasons, episodes |

## Firestore structure

```
courses/{courseId}
  title, description, thumbnailUrl, order (number), published (bool), comingSoon (bool), createdAt, updatedAt

courses/{courseId}/seasons/{seasonId}
  title, order

courses/{courseId}/seasons/{seasonId}/episodes/{episodeId}
  title, reelUrl (YouTube, .mp4 or Instagram link), order
```

Everything is sorted by `order`. "Next" goes through a season's episodes, then on to the first episode of the next season. Draft courses (`published: false`) are hidden from users by the rules, not just the UI.

## Code map

```
src/firebase.js    Firebase init from .env
src/icons.js       inline Lucide icons and the logo mark
src/progress.js    Continue watching (localStorage)
src/pwa.js         install button + service worker registration
src/particles.js   background particles
src/auth.js        admin sign-in + UID check (loaded on admin pages only)
src/db.js          all Firestore reads and writes
src/router.js      hash router
src/views/*.js     one file per page
src/views/hero.js  animated home banner (player)
src/views/scenes.js  its scenes, one per course
src/style.css      styles
firestore.rules    security rules (admin UID hard-coded here)
```

## Video links

| Link | Plays inside the site | Autoplay | Moves to the next episode on its own |
|---|---|---|---|
| YouTube Shorts / YouTube (`youtube.com/shorts/…`, `youtu.be/…`) | Yes | Yes, when the browser allows sound; otherwise one tap | No |
| Direct file (`https://….mp4`, `.webm`, `.mov`, Firebase Storage links) | Yes | Yes (falls back to muted with a "Tap for sound" button) | Yes |
| Instagram reel | Preview only | No, Instagram doesn't allow it | No |

Instagram's embed can't autoplay, and tapping play opens instagram.com. For the in-site experience, upload the same video as a YouTube Short (or host the .mp4) and paste that link instead.

## App install (PWA)

`public/manifest.webmanifest`, the icons and `public/sw.js` make the site installable. The home page shows **Install app** in the top bar when the browser offers it (Chrome, Edge, Android) and on iPhone/iPad, where it explains Share > Add to Home Screen.
