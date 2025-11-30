"use client";

import React, { createContext, useContext } from 'react';

interface EditorContentContextType {
  getCurrentFileContents: () => string | undefined;
  setFileContents: (files: string) => void;
  lessonFiles?: Record<string, string>;
}

const EditorContentContext = createContext<EditorContentContextType | undefined>(undefined);

export const EditorContentProvider: React.FC<{
  children: React.ReactNode,
  getCurrentFileContents: () => string | undefined,
  setFileContents: (files: string) => void,
  lessonFiles?: Record<string, string>
}> = ({ children, getCurrentFileContents, setFileContents, lessonFiles }) => {
  return (
    <EditorContentContext.Provider value={{ getCurrentFileContents, setFileContents, lessonFiles }}>
      {children}
    </EditorContentContext.Provider>
  );
};

export const useEditorContent = () => {
  const context = useContext(EditorContentContext);
  if (context === undefined) {
    throw new Error('useEditorContent must be used within an EditorContentProvider');
  }
  return context;
};