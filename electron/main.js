const { app, BrowserWindow, globalShortcut, desktopCapturer, ipcMain, Notification, shell, dialog, protocol, net } = require("electron");
const path = require("path");
const fs = require("fs");

const isDev = process.env.NODE_ENV === "development";
const customScheme = 'smartsnap';

protocol.registerSchemesAsPrivileged([{
    scheme: customScheme,
    privileges: { standard: true, secure: true, supportFetchAPI: true, bypassCSP: true, corsEnabled: true }
}]);
let mainWindow;
let blinkWindow;

const getConfigPath = () => path.join(app.getPath('userData'), 'smartsnap-config.json');

const getConfig = () => {
    try {
        const p = getConfigPath();
        if (fs.existsSync(p)) {
            return JSON.parse(fs.readFileSync(p, 'utf8'));
        }
    } catch (e) {
        console.error("Failed to read config", e);
    }
    return {};
};

const saveConfig = (key, value) => {
    try {
        const config = getConfig();
        config[key] = value;
        fs.writeFileSync(getConfigPath(), JSON.stringify(config, null, 2));
    } catch (e) {
        console.error("Failed to save config", e);
    }
};

function createBlinkWindow() {
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { bounds } = primaryDisplay;

    blinkWindow = new BrowserWindow({
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        frame: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        hasShadow: false,
        focusable: false,
        show: false,
        opacity: 0.25,
        backgroundColor: '#ffffff',
        webPreferences: {
            nodeIntegration: false
        }
    });
    blinkWindow.setAlwaysOnTop(true, 'screen-saver');
    blinkWindow.setIgnoreMouseEvents(true, { forward: true });
    blinkWindow.loadFile(path.join(__dirname, "blink.html"));
}

function triggerBlink() {
    if (blinkWindow) {
        blinkWindow.showInactive();
        setTimeout(() => {
            blinkWindow.hide();
        }, 60); 
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            webSecurity: false,
        },
        autoHideMenuBar: true,
    });

    if (isDev) {
        mainWindow.loadURL("http://localhost:3000");
    } else {
        mainWindow.loadURL(`${customScheme}://localhost/index.html`);
    }
}

const getScreenshotsBasePath = () => {
    const config = getConfig();
    if (config.savePath && fs.existsSync(config.savePath)) {
        return config.savePath;
    }
    // Default fallback
    const picturesPath = app.getPath('pictures');
    const screenshotsPath = path.join(picturesPath, 'SmartSnap');
    if (!fs.existsSync(screenshotsPath)) {
        fs.mkdirSync(screenshotsPath, { recursive: true });
    }
    return screenshotsPath;
};
const sanitizeFileName = (name) => {
    return name.replace(/[<>:"\/\\|?*\x00-\x1F]/g, '').trim();
};

const takeScreenshot = async () => {
    try {
        const { screen } = require('electron');
        const primaryDisplay = screen.getPrimaryDisplay();
        const { width, height } = primaryDisplay.size;
        const scaleFactor = primaryDisplay.scaleFactor; 

        // Start capture and trigger blink ONLY AFTER capture is complete
        // so the white flash doesn't end up in the screenshot.
        const sourcesPromise = desktopCapturer.getSources({ 
            types: ['screen'],
            thumbnailSize: { width: width * scaleFactor, height: height * scaleFactor } 
        }).then(sources => {
            triggerBlink();
            return sources;
        });

        // Start active window query in parallel
        const activeWinPromise = import('active-win').then(m => m.default());

        const [sources, activeWindow] = await Promise.all([sourcesPromise, activeWinPromise]);

        const primarySource = sources[0]; 
        if (!primarySource || !primarySource.thumbnail) {
            return;
        }
        
        const imageBuffer = primarySource.thumbnail.toPNG();

        // Parse Active Window
        let appName = "Unknown App";
        let title = "";

        if (activeWindow) {
            appName = activeWindow.owner?.name || "Unknown App";
            title = activeWindow.title || "";

            const browsers = ["Google Chrome", "Mozilla Firefox", "Microsoft Edge", "Brave", "Safari", "Opera"];
            if (browsers.some(b => appName.includes(b) || title.includes(b))) {
                const parts = title.split(' - ');
                if (parts.length > 1) {
                    // The website name is usually the second to last part (e.g. "Video - YouTube - Google Chrome" -> "YouTube")
                    // Or if it's just "ChatGPT - Google Chrome", it's the first part.
                    appName = parts[parts.length - 2];
                } else {
                    appName = title || appName;
                }
            }
        }

        appName = sanitizeFileName(appName);
        if (!appName) appName = "Unknown";

        const basePath = getScreenshotsBasePath();
        const appFolderPath = path.join(basePath, appName);

        if (!fs.existsSync(appFolderPath)) {
            fs.mkdirSync(appFolderPath, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filePath = path.join(appFolderPath, `Screenshot-${timestamp}.png`);
        
        fs.writeFileSync(filePath, imageBuffer);

        // Notify User
        if (Notification.isSupported()) {
            new Notification({
                title: 'Screenshot Saved',
                body: `Saved to ${appName} folder`,
            }).show();
        }

        // Notify renderer
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('screenshot-taken', {
                filePath,
                appName,
                timestamp
            });
        }

    } catch (err) {
        console.error("Failed to take screenshot:", err);
    }
};

app.whenReady().then(() => {
    protocol.handle(customScheme, (request) => {
        const urlObj = new URL(request.url);
        let pathname = decodeURIComponent(urlObj.pathname);
        if (pathname === '/' || pathname === '') {
            pathname = '/index.html';
        }
        const absolutePath = path.join(__dirname, '../out', pathname);
        return net.fetch(`file:///${absolutePath.replace(/\\/g, '/')}`);
    });

    createWindow();
    createBlinkWindow();

    // Register global shortcut
    const registered = globalShortcut.register('CommandOrControl+Shift+S', () => {
        takeScreenshot();
    });

    if (!registered) {
        console.error('Registration failed for shortcut');
    }

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('get-screenshots', async () => {
    const basePath = getScreenshotsBasePath();
    const result = [];

    if (!fs.existsSync(basePath)) return result;

    const folders = fs.readdirSync(basePath, { withFileTypes: true });
    for (const folder of folders) {
        if (folder.isDirectory()) {
            const folderPath = path.join(basePath, folder.name);
            const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.png'));
            
            const screenshots = files.map(file => ({
                name: file,
                path: path.join(folderPath, file),
                // Using standard file URI format for the browser to render locally
                url: `file:///${path.join(folderPath, file).replace(/\\/g, '/')}`,
                folder: folder.name,
                stat: fs.statSync(path.join(folderPath, file))
            }));

            // Sort by creation time desc
            screenshots.sort((a, b) => b.stat.ctimeMs - a.stat.ctimeMs);

            result.push({
                folder: folder.name,
                screenshots
            });
        }
    }
    return result;
});

ipcMain.handle('delete-screenshot', async (event, filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
    } catch (e) {
        console.error(e);
    }
    return false;
});

ipcMain.handle('open-folder', async (event, filePath) => {
    if (fs.existsSync(filePath)) {
        shell.showItemInFolder(filePath);
    }
});

ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Select SmartSnap Save Folder',
        properties: ['openDirectory']
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
        const newPath = result.filePaths[0];
        saveConfig('savePath', newPath);
        return newPath;
    }
    return null;
});

ipcMain.handle('get-save-path', async () => {
    return getScreenshotsBasePath();
});
