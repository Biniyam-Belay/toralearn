"use client";

import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar'; // Assuming Sidebar is in the same directory

interface EditorLayoutProps {
  sidebar: React.ReactNode;
  editor: React.ReactNode;
}

const EditorLayout: React.FC<EditorLayoutProps> = ({ sidebar, editor }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative flex h-screen overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}>
        {sidebar}
      </Sidebar>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden p-4 bg-white text-gray-900 border-b border-gray-200 flex items-center">
          <button onClick={() => setIsSidebarOpen(true)} className="mr-4 text-gray-500 hover:text-gray-900">
            <Menu />
          </button>
          <h1 className="text-xl font-bold">AI Tutor</h1>
        </header>
        <main className="flex-1 overflow-auto bg-white">{editor}</main>
      </div>
    </div>
  );
};

export default EditorLayout;
