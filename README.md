# 📸 SmartSnap — Intelligent Screenshot Manager for Desktop

<p align="center">
  <img src="https://img.shields.io/badge/USP-Auto%20App%20Detection%20%26%20Organize-blueviolet?style=for-the-badge&logo=camera" alt="Auto Organize" />
  <img src="https://img.shields.io/badge/Framework-Next.js%2016-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Desktop-Electron%2042-47848F?style=for-the-badge&logo=electron" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

<p align="center">
  <a href="https://github.com/Harshgup16/SmartSnap/releases/latest">
    <img src="https://img.shields.io/badge/Download-Windows%20App%20.exe-blue?style=for-the-badge&logo=windows" alt="Download Windows EXE" />
  </a>
</p>

<p align="center"><i>Stop losing screenshots in a messy folder. SmartSnap auto-detects the active app and organizes every capture for you — instantly.</i></p>

---

## 📷 Screenshots

<table align="center">
  <tr>
    <td align="center" width="50%">
      <b>🖥️ SmartSnap Dashboard — Gallery View</b><br/><br/>
      <img src="public/image.png" alt="SmartSnap App Dashboard" width="100%"/>
    </td>
    <td align="center" width="50%">
      <b>📂 Auto-Generated App Folders in Explorer</b><br/><br/>
      <img src="public/image2.png" alt="Auto-organized folders in Windows Explorer" width="100%"/>
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Screenshots organized by app with search, lightbox preview & one-click actions</sub></td>
    <td align="center"><sub>Each capture is saved into a folder named after the active app — zero manual sorting</sub></td>
  </tr>
</table>

---

## 🌟 Why SmartSnap?

> **The problem every developer and student knows:**
> You take 50 screenshots in a day — coding sessions, YouTube tutorials, GitHub PRs, assignment PDFs.
> They all land in one flat folder called `Screenshots/`.
> Three days later, finding any specific one is a nightmare.

SmartSnap fixes this with **zero extra effort**. It silently watches which app is active when you press the hotkey, and drops your screenshot directly into a folder named after that app — automatically.

### ⚡ How It Works — One Hotkey, Five Smart Steps

Press **`Ctrl+Shift+S`** anywhere on your desktop. In under a second, SmartSnap:

| Step | What happens |
|:---:|:---|
| 1️⃣ | 📷 **Captures** your full screen at native resolution — HiDPI & Retina display aware |
| 2️⃣ | 🧠 **Identifies** the active app — works for native apps *and* browser tabs (detects `YouTube`, `GitHub`, `ChatGPT`, not just `Google Chrome`) |
| 3️⃣ | 📁 **Creates** a folder named after that app (if it doesn't exist) and saves the screenshot inside |
| 4️⃣ | ⚡ **Flashes** a subtle white blink so you know the capture registered — like a camera shutter |
| 5️⃣ | 🔔 **Notifies** you with a native OS notification showing exactly where the file was saved |

---

## 🎯 Features Overview

| Feature | Description |
|:---|:---|
| 📸 **Global Hotkey Capture** | `Ctrl+Shift+S` works system-wide, even when SmartSnap is minimized or in the background. |
| 🧠 **Active Window Detection** | Uses `active-win` to identify the focused application and intelligently parse browser tab names. |
| 📂 **Auto-Organized Folders** | Screenshots are automatically sorted into folders like `VS Code/`, `YouTube/`, `Discord/`, `GitHub/`, etc. |
| 🔍 **Search & Filter** | Quickly search across all app folders from the gallery UI. |
| 🖼️ **Full-Screen Lightbox Viewer** | Click any screenshot to preview it in a beautiful dark-themed lightbox overlay. |
| 🗑️ **One-Click Delete** | Remove unwanted screenshots directly from the gallery with a hover action. |
| 📁 **Open in Explorer** | Jump to any screenshot's location in Windows File Explorer. |
| ⚙️ **Custom Save Path** | Choose your preferred save directory through the settings bar — persists across sessions. |
| ⚡ **Screen Flash Feedback** | A subtle white blink confirms each capture visually (fires *after* pixel capture to avoid wash-out). |
| 🔔 **Native Desktop Notifications** | OS-level notification on every successful capture with folder name. |
| 🌗 **Adaptive Dark/Light Mode** | Seamlessly adapts to your system's appearance settings. |
| ⏱️ **Zero-Lag Parallel Capture** | Screen buffer and active window detection run in parallel — no perceptible delay. |

---

## 🛠️ Technology Stack & Architecture

### 🎨 Frontend & UI
- **[Next.js 16 (Turbopack)](https://nextjs.org/)** — Static export (`output: 'export'`) for standalone HTML/JS/CSS.
- **[React 19](https://react.dev/)** — Modern hooks-based UI with real-time state updates via IPC events.
- **[TypeScript](https://www.typescriptlang.org/)** — Type-safe IPC communication between main and renderer processes.
- **[Tailwind CSS v4](https://tailwindcss.com/)** — Glassmorphism-inspired UI with adaptive dark/light theming.

### 🖥️ Desktop Runtime
- **[Electron 42](https://www.electronjs.org/)** — Cross-platform desktop runtime with global shortcut registration.
- **[`active-win`](https://github.com/nicekiwi/active-win)** — Native module for detecting the currently focused window and application.
- **[`desktopCapturer`](https://www.electronjs.org/docs/latest/api/desktop-capturer)** — Electron's built-in screen capture API with HiDPI scale-factor support.
- **Custom Protocol (`smartsnap://`)** — Secure custom scheme for serving static assets in production builds.

### ⚡ Build & Dev Orchestration
- **`concurrently`** — Runs Next.js dev server + Electron simultaneously.
- **`wait-on`** — Holds Electron launch until `http://localhost:3000` is ready.
- **`cross-env`** — Cross-platform environment variable handling.
- **`electron-builder`** — Packages into Windows NSIS installer (`.exe`).

---

### Key Design Decisions

1. **Parallel Capture Pipeline** — Screen buffer capture and active window detection run simultaneously via `Promise.all()`, eliminating the typical 3–5 second sequential lag.

2. **Anti-Bleed Flash Sequencing** — The screen flash fires *strictly after* the frame buffer is collected, preventing white wash-out artifacts in the captured image.

3. **Smart Browser Tab Parsing** — When the active window is a browser, SmartSnap splits the title bar by ` - ` and extracts the website name (e.g., `"Video - YouTube - Google Chrome"` → folder name `YouTube`).

4. **Context Isolation Security** — The renderer process has zero access to Node.js internals. All OS interactions are routed through a validated `contextBridge` API in `preload.js`.

---

## 📁 Project Structure

```
smartsnap/
├── 📁 app/                   # Next.js frontend
│   ├── globals.css           # Tailwind v4 styles with glassmorphism tokens
│   ├── layout.tsx            # Root layout with metadata
│   └── page.tsx              # Main gallery UI (search, grid, lightbox, settings)
├── 📁 electron/              # Electron main process
│   ├── main.js               # Screenshot engine, IPC handlers, global shortcuts
│   ├── preload.js            # Secure context bridge (electron API exposure)
│   └── blink.html            # White flash overlay for capture feedback
├── 📁 public/                # Static assets & screenshots
├── 📁 out/                   # Static export (generated by `next build`)
├── next.config.ts            # Static export config
├── package.json              # Scripts, dependencies, electron-builder config
└── README.md
```

---

## 🚦 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- `npm`

### Installation
```bash
git clone https://github.com/Harshgup16/SmartSnap.git
cd SmartSnap
npm install
```

### 💻 Development Mode
```bash
npm run dev
```
This runs Next.js (Turbopack) and Electron concurrently. The app opens automatically once the dev server is ready.

### 📦 Build Production Installer
```bash
npm run dist
```
The output installer **`SmartSnap Setup 0.1.0.exe`** will be in the `release/` directory.

---

## 📥 Downloads & Releases

Get the official desktop release from the **[GitHub Releases Page](https://github.com/Harshgup16/SmartSnap-app/releases)**:

| Platform | File Type | Download Link | Description |
| :--- | :---: | :---: | :--- |
| **Windows 10 / 11** | `.exe` | [📥 Download SmartSnap Setup 0.1.0.exe](https://github.com/Harshgup16/SmartSnap-app/releases/latest) | Official Windows NSIS Desktop App Installer |

---

## 📜 License
Distributed under the **MIT License**.

<p align="center">Made with ❤️ by <a href="https://github.com/Harshgup16">Harshgup16</a></p>
