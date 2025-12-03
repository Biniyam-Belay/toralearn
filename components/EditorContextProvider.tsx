// components/EditorContextProvider.tsx
"use client";

import React from 'react';
import { EditorContentProvider } from '@/contexts/EditorContentContext';

interface EditorContextProviderProps {
  children: React.ReactNode;
  lessonFiles: Record<string, string> | undefined;
  activeView: string | undefined;
  lessonType: string | undefined;
  lessonId?: string;
}

const EditorContextProvider: React.FC<EditorContextProviderProps> = ({
  children,
  lessonFiles,
  activeView,
  lessonType,
  lessonId,
}) => {
  const contentRef = React.useRef<string | undefined>(undefined);
  
  // Initialize or reset content when lessonId changes
  React.useEffect(() => {
    if (activeView === 'code' && (lessonType === 'coding' || lessonType === 'capstone') && lessonFiles) {
       contentRef.current = JSON.stringify(lessonFiles);
    } else {
       contentRef.current = undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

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