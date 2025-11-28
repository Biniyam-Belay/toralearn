import React from 'react';
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackPreview } from '@codesandbox/sandpack-react';

interface CodeEditorProps {
  files: { [key: string]: string };
}

const CodeEditor: React.FC<CodeEditorProps> = ({ files }) => {
  return (
    <SandpackProvider
      template="react"
      files={files}
      theme="dark" // Use dark theme for Sandpack
      options={{
        // Override Sandpack's internal CSS variables for dark theme
        // These are examples, actual variables might need to be inspected
        // via browser developer tools or Sandpack documentation.
        // This is a placeholder for the actual styling challenge.
        // For now, we'll rely on the 'dark' theme prop.
      }}
    >
      <SandpackLayout>
        <SandpackCodeEditor />
        <SandpackPreview />
      </SandpackLayout>
    </SandpackProvider>
  );
};

export default CodeEditor;
