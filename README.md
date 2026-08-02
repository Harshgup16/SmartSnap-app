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

<p align="center">
  <img src="public/image.png" alt="SmartSnap — App Dashboard with organized gallery view" width="100%" />
</p>
<p align="center"><b>SmartSnap Dashboard</b> — Screenshots auto-organized by application with glassmorphic UI, search, lightbox preview, and one-click actions.</p>

<br />

<p align="center">
  <img src="public/image2.png" alt="SmartSnap — Auto-generated app folders in Windows Explorer" width="100%" />
</p>
<p align="center"><b>Auto-Generated Folders</b> — Each screenshot is saved into a folder named after the active app (YouTube, VS Code, Discord, etc.) — no manual sorting required.</p>

---

## 🌟 Why SmartSnap?

Traditional screenshot tools dump all captures into a single folder. Finding that one screenshot of a specific app from three days ago? **Painful.** SmartSnap solves this by **automatically detecting the active application** when you take a screenshot and organizing captures into app-specific folders — instantly and silently.

### ⚡ Core USP: Auto-Detect & Auto-Organize

Press **`Ctrl+Shift+S`** anywhere on your desktop. SmartSnap instantly:

1. 📷 **Captures** your entire screen at native resolution (HiDPI/Retina aware).
2. 🧠 **Detects** the **active application** (VS Code, Chrome, Discord, etc.) — including smart browser tab parsing (identifies "YouTube", "GitHub", "ChatGPT" instead of just "Google Chrome").
3. 📁 **Saves** the screenshot into an **auto-created folder named after the app**.
4. ⚡ **Triggers** a subtle **screen flash blink** for visual capture feedback.
5. 🔔 **Sends** a **native OS notification** confirming the save location.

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

## 🏗️ How It Works — Under the Hood

```mermaid
graph TD
    subgraph OS Hardware Layer
        GS["Global Shortcuts (Ctrl+Shift+S)"]
        DC[DesktopCapturer / Display API]
        AW["Active-Win (UIAutomation)"]
        FS[(Local Storage / Pictures)]
    end

    subgraph "Backend: Electron Main Process"
        MC[Main Controller]
        CE[Capture Engine]
        BM["Blink Overlay (blink.html)"]
        CM["Config Manager (JSON)"]
    end

    subgraph Bridge Layer
        PR["ContextBridge (preload.js)"]
    end

    subgraph "Frontend: Next.js UI"
        DB[React Dashboard]
        ST[Settings Strip]
        GL[Image Gallery]
    end

    GS -->|Trigger Capture| MC
    MC -->|1. Request Capture| DC
    DC -->|Buffer Complete| CE
    CE -->|2. Trigger Flash| BM
    MC -->|Parallel Query| AW
    AW -->|Active Context| CE
    CE -->|Resolve Base Path| CM
    CE -->|Write File| FS
    CE -->|IPC Event| PR
    CM <-->|Get/Save Path| PR
    PR <-->|Invoke APIs| DB
    FS -->|Read Previews| GL
```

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

## 📥 Downloads

Get the latest Windows installer from the **[GitHub Releases Page](https://github.com/Harshgup16/SmartSnap/releases)**:

| Platform | File Type | Download |
| :--- | :---: | :--- |
| **Windows 10 / 11** | `.exe` | [📥 Download SmartSnap Setup](https://github.com/Harshgup16/SmartSnap/releases/latest) |

---

## 📜 License
Distributed under the **MIT License**.

<p align="center">Made with ❤️ by <a href="https://github.com/Harshgup16">Harshgup16</a></p>
