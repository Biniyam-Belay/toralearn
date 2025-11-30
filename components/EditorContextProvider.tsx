// components/EditorContextProvider.tsx
"use client";

import React from 'react';
import { EditorContentProvider } from '@/contexts/EditorContentContext';

interface EditorContextProviderProps {
  children: React.ReactNode;
  lessonFiles: Record<string, string> | undefined;
  activeView: string | undefined;
  lessonType: string | undefined;
}

const EditorContextProvider: React.FC<EditorContextProviderProps> = ({
  children,
  lessonFiles,
  activeView,
  lessonType,
}) => {
  const contentRef = React.useRef<string | undefined>(
    (activeView === 'code' && lessonType === 'coding' && lessonFiles)
      ? JSON.stringify(lessonFiles)
      : undefined
  );

  const getCurrentFileContents = () => {
    return contentRef.current;
  };

  const setFileContents = (files: string) => {
    contentRef.current = files;
  };

  return (
    <EditorContentProvider getCurrentFileContents={getCurrentFileContents} setFileContents={setFileContents}>
      {children}
    </EditorContentProvider>
  );
};

export default EditorContextProvider;