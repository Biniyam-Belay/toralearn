import React from 'react';
import { motion } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, children }) => {
  return (
    <motion.aside
      initial={false}
      animate={{ x: isOpen ? 0 : '-100%' }}
      transition={{ duration: 0.3 }}
      className="fixed inset-y-0 left-0 w-64 bg-gray-800 text-white p-4 z-50 md:relative md:translate-x-0"
    >
      <div className="flex justify-end md:hidden">
        <button onClick={onClose} className="text-white text-2xl">
          &times;
        </button>
      </div>
      {children}
    </motion.aside>
  );
};

export default Sidebar;
