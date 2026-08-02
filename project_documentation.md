# SmartSnap: Complete Technical Architecture & System Documentation

**SmartSnap** is a highly responsive, cross-platform-capable desktop screenshot management application built with a native **Electron** core backend and a premium, rich glassmorphic **Next.js** frontend. 

Designed to operate seamlessly in the background with zero latency, SmartSnap enables users to instantly capture high-resolution display buffers via global keyboard shortcuts, automatically resolves active context to categorize screenshots into smart application folders, and provides an aesthetic dashboard for live real-time management.

---

## 1. High-Level System Architecture

SmartSnap enforces strict separation of concerns, routing raw OS hardware access through secure asynchronous channels to prevent blocking the interactive UI thread.

```mermaid
graph TD
    subgraph OS Hardware Layer
        GS[Global Shortcuts Ctrl+Shift+S]
        DC[DesktopCapturer / Display API]
        AW[Active-Win UIAutomation/Shell]
        FS[(Local Storage / Pictures)]
    end

    subgraph Backend: Electron Main Process
        MC[Main Controller main.js]
        CE[Capture Engine]
        BM[Blink Overlay blink.html]
        CM[Config Manager config.json]
    end

    subgraph Bridge Layer
        PR[ContextBridge preload.js]
    end

    subgraph Frontend: Next.js UI Process
        DB[React Dashboard page.tsx]
        ST[Settings Strip]
        GL[Image Gallery]
    end

    GS -->|Trigger Capture| MC
    MC -->|1. Request Capture| DC
    DC -->|Buffer Complete| CE
    CE -->|2. Trigger Instant Flash| BM
    MC -->|Parallel Query| AW
    AW -->|Active Context| CE
    CE -->|Resolve Base Path| CM
    CE -->|Write File| FS
    CE -->|IPC Event screenshot-taken| PR
    CM <-->|Get/Save Path| PR
    PR <-->|Invoke APIs| DB
    FS -->|Read Previews file:/// | GL
```

---

## 2. Backend Architecture (Electron Core)

The core logic resides inside `electron/main.js` and manages all OS interactions, window compositing, configurations, and hardware buffer manipulation.

### A. High-Performance Screen Capture Engine
- **DPI Scaling Awareness:** The application queries Electron’s `screen.getPrimaryDisplay()` to compute exact native desktop bounds, multiplying pixel dimensions by `scaleFactor` to guarantee crisp, uncompressed PNG buffers on high-DPI displays (e.g., Retina screens, Windows scaling configs).
- **Parallel Processing Pipeline:** To eliminate the typical 3–5 second capture lag found in sequential utilities, the capture engine parallelizes display buffering with OS process scanning:
  ```javascript
  // 1. Initiate Screen Pixel Collection
  const sourcesPromise = desktopCapturer.getSources({...});
  // 2. Initiate PowerShell / Automation Active Window Scan simultaneously
  const activeWinPromise = import('active-win').then(m => m.default());
  // 3. Await both asynchronous tasks synchronously
  const [sources, activeWindow] = await Promise.all([sourcesPromise, activeWinPromise]);
  ```

### B. Anti-Bleed Screen Blink Overlay
- **Instantaneous Tactile Feedback:** Capturing visual data silently leaves users wondering if a trigger registered. SmartSnap implements a secondary, borderless, click-through `BrowserWindow` overlaid completely across the screen bounds.
- **Capture-Safety Sequence:** If the screen flashes before or during the screenshot, the resulting image buffer gets washed out with white pixels. SmartSnap resolves this by chaining the visual flash strictly *after* the hardware frame buffer collection promise resolves:
  ```javascript
  desktopCapturer.getSources({...}).then(sources => {
      triggerBlink(); // Fire flash safely after pixel lock
      return sources;
  });
  ```
- **Zero-Lag Native Flash:** Instead of continuous Node.js timer loop overhead altering window transparency, the application pops up a solid white window at a flat `0.25` opacity and instantly disposes of it after `60ms`—behaving exactly like a lightweight mechanical shutter.

### C. Context Parsing & Auto-Categorization
The application runs background heuristics using the `active-win` engine to determine the source software and extracts a clean parent directory name:
- **Native Applications:** Standard applications map directly to their executable process description (e.g., `"Visual Studio Code"`, `"Slack"`).
- **Web App Title Extraction:** When focused inside mainstream browsers (`Chrome`, `Edge`, `Firefox`, `Brave`, `Safari`, `Opera`), window titles often expose complex concatenated strings. SmartSnap splits titles by the standard browser hyphen (` - `) delimiter:
  - If a website appends its brand name (e.g., `"Video playback - YouTube - Google Chrome"`), the heuristic intelligently extracts the *second-to-last* segment (`"YouTube"`).
  - If the site omits branding (e.g., `"Generic Tab - Google Chrome"`), it falls back to parsing the tab name directly or routes unrecognized contexts securely.

### D. Persistent Storage Preferences
- A dedicated JSON configuration layer saves data dynamically directly inside the standard OS `app.getPath('userData')` directory (`smartsnap-config.json`).
- Facilitates the dynamic **Change Save Folder** feature, allowing users to select any local path (including custom Desktop sub-folders) via `dialog.showOpenDialog()`. Incoming buffers evaluate this path on the fly, auto-generating application folders seamlessly.

---

## 3. Bridge Layer (`preload.js`)

Enforces strict **Context Isolation**, blocking external web UI access to Node.js internals while exposing a robust list of pre-validated asynchronous methods via `contextBridge.exposeInMainWorld`:
- `getScreenshots()`: Requests array structures of stored folders and file metrics.
- `deleteScreenshot(path)`: Invokes low-level disk removal operations.
- `openFolder(path)`: Launches the OS file explorer pointing directly to the captured artifact.
- `selectFolder() / getSavePath()`: Queries configuration details and spawns directory picker dialogs.
- `onScreenshotTaken(callback)`: Real-time event bridge listening for backend updates.

---

## 4. Frontend Architecture (Next.js Dashboard)

Built using **Next.js (Turbopack)** and **React 19**, the UI delivers a state-of-the-art desktop visual workspace structured using Tailwind CSS.

### A. Rich Glassmorphic Layout
- Employs deep multi-layered semi-transparent backing styles (`glass-panel`), active ambient backdrops (`backdrop-blur-xl`), sleek thin borders, and responsive grid reflowing.
- Fully supports seamless dark and light mode adaptations driven by system UI properties.

### B. Real-Time Application Search & State
- Real-time client-side search query filtering lets users dynamically search for applications or folder paths instantly across high-volume image libraries.
- Listens for live IPC payload events (`screenshot-taken`) to trigger non-destructive asynchronous component updates, instantly surfacing brand-new screenshot cards inside the layout without requiring manual application reloads.

### C. Direct Action Components
- **Hover Preview Engine:** Image cards feature smooth CSS scaling transitions (`hover:scale-105`) with absolute-positioned text and trigger groups revealing themselves on hover.
- **Disk Interactions:** Cards link directly back to the local file system. Triggering "Open in Folder" executes native OS routines opening Windows Explorer highlighting the file. Triggering "Delete" executes safe background unlinking and live DOM array adjustments.
- **Lightbox Overlay:** Clicking image cards launches a responsive, high-fidelity dark-themed lightbox preview centered perfectly over the active workspace.

---

## 5. Security & Deployment Posture

- **Zero Node Integration in Renderer:** Fully secures the web context against cross-site scripting vulnerabilities.
- **Local File Previews (`file:///` URI Protocol):** The backend formats local directory items into clean, absolute URI references, bypassing cross-origin file loading restrictions cleanly without requiring heavy custom file-serving protocols.
- **Graceful Lifecycle Management:** Explicitly handles application activate/quit lifecycles, ensuring global system shortcuts are registered when active and fully released back to the host operating system upon exit.
