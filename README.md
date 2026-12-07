<div align="center">
  <img src="./public/android-chrome-512x512.png" width="100" alt="Shioru Avatar">
  <strong>
    <h1>WShioru</h1>
    <p>Shioru's website and dashboard.</p>
  </strong>
  <img src="https://img.shields.io/badge/react.js-v19-61DBFB?logo=react&logoColor=white&style=for-the-badge">
  <img src="https://img.shields.io/github/last-commit/Maseshi/WShioru?style=for-the-badge">
  <a title="Shioru's" href="https://shiorus.web.app">
    <img src="https://img.shields.io/website-up-down-green-red/https/shiorus.web.app.svg?logo=webpack&logoColor=white&style=for-the-badge">
  </a>
  <br />
  <a title="CodeFactor" href="https://www.codefactor.io/repository/github/maseshi/wshioru">
    <img src="https://www.codefactor.io/repository/github/maseshi/wshioru/badge" alt="CodeFactor" />
  </a>
  <a title="Top.gg" href="https://top.gg/bot/704706906505347183">
    <img src="https://top.gg/api/widget/upvotes/704706906505347183.svg" alt="Top.gg" />
  </a>
</div>

Shioru's website includes public bot information, policies, a Discord sign-in dashboard for server managers, and a bot administration dashboard. The public website is available at https://shiorus.web.app.

## 🧩 Prerequisites

- [Node.js](https://nodejs.org) v22.0.0 or higher
- [Bun](https://bun.sh/) (used by the development and build scripts)
- [Firebase CLI](https://firebase.google.com/docs/cli) (requires Java v11.0.0 or higher)
- [Git](https://git-scm.com/downloads)

## 🔥 Get Started

- Launch a terminal and run the following commands.

```bat
git clone https://github.com/Maseshi/WShioru.git
cd WShioru
npm install
```
- Select a Firebase project with `firebase --config firebase/firebase.json use --add`, or pass a project to the Firebase CLI. Configure the Realtime Database and App Check for the project.
- Copy `.env.example` to `.env.local` and fill in the Firebase, reCAPTCHA and API values. `VITE_API_URL` must point to the separately running Shioru API.
- Run `npm run dev` to start Vite through the Firebase emulators. In development, the website connects its Realtime Database client to the emulator on port 9000; the API must be started separately.
- Run `npm run build` for a production build, `npm run preview` to preview it, or `npm run lint` to run Oxlint. `npm run serve` deploys a Firebase Hosting preview channel.

## Dashboard and administration

Users sign in with Discord and can manage servers for which they have the required Discord permissions. The API enforces authorization; the website does not grant database access directly. Bot administrators use `/dashboard/admin`, and API owners configured with `ADMIN_OWNER_IDS` can manage admin access. See the API README for setup and session cleanup.

The chat editor listens to the bot's `information/features` status in Realtime Database. AI settings appear only when the published status is enabled and recent; configure `AI_ENABLED` on the bot and restart it to change that status.

The cookie notice allows users to accept or reject optional Analytics and Performance collection. Cookie settings can be changed later; these services start in production only after consent. Policy documents are stored in `source/assets/documents/` for English and Thai. The build generates a sitemap, and `public/llms.txt` supplies the site's LLM guidance.

Firebase configuration and the website's copy of the shared Realtime Database rules are in `firebase/`. Keep `firebase/database.rules.json` in sync with the bot repository's rules and deploy the applicable rules to the Firebase project when they change. Hosting workflows use `firebase/` as their entry point and publish the `firebase/dist/` build directory.

## ⚠️ Found a Problem

If you encounter any problems from your current job You can let us know through the tab. [issue](https://github.com/Maseshi/WShioru/issues) of this repository.
