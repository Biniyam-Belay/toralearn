"use client";

import React from 'react';
import { motion } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, children }) => {
  return (
    <>
      {/* Mobile Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ duration: 0.3 }}
        className="fixed inset-y-0 left-0 w-64 bg-white text-gray-900 p-4 z-50 md:hidden border-r border-gray-200 shadow-xl h-full overflow-y-auto"
      >
        <div className="flex justify-end mb-4">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 text-2xl focus:outline-none">
            &times;
          </button>
        </div>
        {children}
      </motion.aside>

      {/* Mobile Overlay (optional, for better UX) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 bg-gray-50 text-gray-900 p-4 relative border-r border-gray-200 h-full overflow-y-auto">
        {children}
      </aside>
    </>
  );
};

export default Sidebar;
