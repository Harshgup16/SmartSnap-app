"use client";

import { useEffect, useState } from "react";

// Add typescript types for the exposed API
declare global {
  interface Window {
    electron: {
      getScreenshots: () => Promise<any>;
      deleteScreenshot: (path: string) => Promise<boolean>;
      openFolder: (path: string) => Promise<void>;
      onScreenshotTaken: (callback: (data: any) => void) => void;
      removeScreenshotTakenListener: () => void;
      selectFolder: () => Promise<string | null>;
      getSavePath: () => Promise<string>;
    };
  }
}

export default function Home() {
  const [folders, setFolders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [savePath, setSavePath] = useState<string>("");

  const fetchScreenshots = async () => {
    if (typeof window !== "undefined" && window.electron) {
      const data = await window.electron.getScreenshots();
      setFolders(data);
      const currentPath = await window.electron.getSavePath();
      setSavePath(currentPath);
    }
  };

  useEffect(() => {
    fetchScreenshots();

    if (typeof window !== "undefined" && window.electron) {
      window.electron.onScreenshotTaken(() => {
        fetchScreenshots();
      });

      return () => {
        window.electron.removeScreenshotTakenListener();
      };
    }
  }, []);

  const handleDelete = async (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    if (window.electron) {
      const success = await window.electron.deleteScreenshot(path);
      if (success) {
        fetchScreenshots();
      }
    }
  };

  const handleOpenFolder = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    if (window.electron) {
      window.electron.openFolder(path);
    }
  };

  const filteredFolders = folders.filter((folder) =>
    folder.folder.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectFolder = async () => {
    if (window.electron) {
      const newPath = await window.electron.selectFolder();
      if (newPath) {
        setSavePath(newPath);
        fetchScreenshots();
      }
    }
  };

  return (
    <div className="min-h-screen p-8 text-foreground">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-2xl backdrop-blur-xl bg-white/5 dark:bg-black/20 border border-black/5 dark:border-white/10 shadow-xl">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">SmartSnap</h1>
            <p className="text-sm opacity-70 mt-1">
              Press <kbd className="px-2 py-1 bg-black/10 dark:bg-white/10 rounded-md font-mono">Ctrl+Shift+S</kbd> to capture
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-foreground/40"
            />
          </div>
        </header>

        {/* Settings Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-3.5 glass-panel rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-xs sm:text-sm">
          <div className="flex items-center gap-2 truncate">
            <span className="opacity-60 font-medium">Save Folder:</span>
            <span className="font-mono truncate opacity-90">{savePath || "Loading..."}</span>
          </div>
          <button
            onClick={handleSelectFolder}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/15 dark:hover:bg-white/15 transition-colors font-medium cursor-pointer"
          >
            Change Folder
          </button>
        </div>

        {filteredFolders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 opacity-50">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <p className="text-lg">No screenshots found.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredFolders.map((folder) => (
              <section key={folder.folder} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-semibold">{folder.folder}</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-xs font-medium">
                    {folder.screenshots.length}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {folder.screenshots.map((img: any) => (
                    <div 
                      key={img.path} 
                      className="group relative aspect-video rounded-xl overflow-hidden glass-panel border border-black/5 dark:border-white/10 bg-black/5 dark:bg-white/5 shadow-md hover:shadow-xl transition-all cursor-pointer"
                      onClick={() => setSelectedImage(img.url)}
                    >
                      <img 
                        src={img.url} 
                        alt={img.name} 
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                        <p className="text-white text-xs truncate mb-2">{img.name}</p>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => handleOpenFolder(e, img.path)}
                            className="p-1.5 rounded-md bg-white/20 hover:bg-white/40 text-white backdrop-blur-md transition-colors"
                            title="Open in Folder"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                          </button>
                          <button 
                            onClick={(e) => handleDelete(e, img.path)}
                            className="p-1.5 rounded-md bg-red-500/50 hover:bg-red-500/80 text-white backdrop-blur-md transition-colors"
                            title="Delete"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {selectedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-7xl max-h-full">
            <img 
              src={selectedImage} 
              alt="Preview" 
              className="max-w-full max-h-[90vh] rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
