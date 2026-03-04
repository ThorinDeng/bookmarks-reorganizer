/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { UploadZone } from '@/components/UploadZone';
import { BookmarkTree } from '@/components/BookmarkTree';
import { Stats } from '@/components/Stats';
import { AutoOrganizer } from '@/components/AutoOrganizer';
import { parseBookmarks, BookmarkNode } from '@/lib/utils';
import { LayoutDashboard, FolderTree, Wand2, Upload, Menu, X, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

type View = 'upload' | 'dashboard' | 'organize';

export default function App() {
  const [bookmarks, setBookmarks] = useState<BookmarkNode[]>([]);
  const [currentView, setCurrentView] = useState<View>('upload');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleFileLoaded = useCallback((content: string) => {
    const parsed = parseBookmarks(content);
    setBookmarks(parsed);
    setCurrentView('dashboard');
  }, []);

  const handleReorganize = useCallback((newStructure: BookmarkNode[]) => {
    setBookmarks(newStructure);
    setCurrentView('dashboard'); // Go back to dashboard to see changes
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black z-20 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className={cn(
          "fixed md:relative z-30 h-full bg-white border-r border-gray-200 flex flex-col shadow-xl md:shadow-none overflow-hidden",
          !isSidebarOpen && "md:w-0 md:opacity-0 pointer-events-none"
        )}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
            <FolderTree className="w-6 h-6" />
            Bookmark Arch
          </h1>
          <button onClick={toggleSidebar} className="md:hidden p-1 rounded-md hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem 
            icon={<Upload size={20} />} 
            label="Upload File" 
            isActive={currentView === 'upload'} 
            onClick={() => setCurrentView('upload')} 
          />
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            isActive={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')} 
            disabled={bookmarks.length === 0}
          />
          <NavItem 
            icon={<Wand2 size={20} />} 
            label="AI Organizer" 
            isActive={currentView === 'organize'} 
            onClick={() => setCurrentView('organize')} 
            disabled={bookmarks.length === 0}
          />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3 bg-indigo-50 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
              {bookmarks.length > 0 ? bookmarks.length : 0}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">Total Items</p>
              <p className="text-xs text-gray-500 truncate">
                {bookmarks.length > 0 ? 'Loaded successfully' : 'No file loaded'}
              </p>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 justify-between shrink-0">
          <button 
            onClick={toggleSidebar}
            className="p-2 rounded-md hover:bg-gray-100 text-gray-600 focus:outline-none"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Github size={20} />
            </a>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              {currentView === 'upload' && (
                <motion.div 
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Analyze & Organize Your Bookmarks</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                      Upload your Chrome bookmarks HTML file to visualize your collection, find duplicates, and reorganize with AI.
                    </p>
                  </div>
                  <UploadZone onFileLoaded={handleFileLoaded} />
                </motion.div>
              )}

              {currentView === 'dashboard' && (
                <motion.div 
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
                    <button 
                      onClick={() => setCurrentView('organize')}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 text-sm font-medium"
                    >
                      <Wand2 size={16} />
                      Auto-Organize
                    </button>
                  </div>

                  <Stats bookmarks={bookmarks} />

                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                      <h3 className="font-semibold text-gray-800">Bookmark Structure</h3>
                    </div>
                    <div className="p-4 max-h-[600px] overflow-y-auto">
                      <BookmarkTree nodes={bookmarks} />
                    </div>
                  </div>
                </motion.div>
              )}

              {currentView === 'organize' && (
                <motion.div 
                  key="organize"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="max-w-3xl mx-auto"
                >
                  <div className="mb-8">
                    <button 
                      onClick={() => setCurrentView('dashboard')}
                      className="text-sm text-gray-500 hover:text-gray-900 mb-4 flex items-center gap-1"
                    >
                      ← Back to Dashboard
                    </button>
                    <h2 className="text-2xl font-bold text-gray-900">AI Auto-Organizer</h2>
                    <p className="text-gray-600 mt-2">
                      Let Gemini analyze your links and suggest a cleaner folder structure.
                    </p>
                  </div>

                  <AutoOrganizer bookmarks={bookmarks} onApply={handleReorganize} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick, disabled }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void, disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
        isActive 
          ? "bg-indigo-50 text-indigo-700" 
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
        disabled && "opacity-50 cursor-not-allowed hover:bg-transparent hover:text-gray-600"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

