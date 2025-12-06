'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import { SandpackProvider, SandpackLayout, SandpackCodeEditor, SandpackFileExplorer } from '@codesandbox/sandpack-react';

interface AdminCodeEditorProps {
    code: string;
    onChange: (code: string) => void;
    language?: 'javascript' | 'typescript' | 'python' | 'java' | 'css' | 'html' | 'react';
    readOnly?: boolean;
    height?: string;
}

const darkTheme = {
    colors: {
        surface1: '#050505',
        surface2: '#111',
        surface3: '#222',
        clickable: '#999',
        base: '#fff',
        disabled: '#444',
        hover: '#333',
        accent: '#FF4D29',
        error: '#ff453a',
        errorSurface: '#2c0b0e',
    },
    syntax: {
        plain: '#fff',
        comment: { color: '#666', fontStyle: 'italic' as const },
        keyword: '#FF4D29',
        tag: '#FF4D29',
        punctuation: '#888',
        definition: '#fff',
        property: '#4ade80',
        static: '#FF4D29',
        string: '#fbbf24',
    },
    font: {
        body: 'Inter, sans-serif',
        mono: '"JetBrains Mono", monospace',
        size: '14px',
        lineHeight: '1.5',
    },
};

export default function AdminCodeEditor({
    code,
    onChange,
    language = 'javascript',
    readOnly = false,
    height = '300px'
}: AdminCodeEditorProps) {

    const isMultiFile = language === 'react';
    const lastEmittedCode = useRef(code);

    // Map language to file extension for Sandpack to detect syntax (single file mode)
    const fileExt = {
        javascript: 'js',
        typescript: 'ts',
        python: 'py',
        java: 'java',
        css: 'css',
        html: 'html',
        react: 'tsx'
    }[language] || 'js';

    const singleFilename = `/App.${fileExt}`;

    // Helper to parse files from code string
    const parseFiles = (codeStr: string) => {
        if (isMultiFile) {
            try {
                const parsed = JSON.parse(codeStr || '{}');
                if (typeof parsed === 'object' && parsed !== null && Object.keys(parsed).length > 0) {
                    return parsed;
                }
            } catch (e) {
                // Fallback
            }
            return { '/App.tsx': codeStr || '// Start coding here' };
        } else {
            return {
                [singleFilename]: {
                    code: codeStr || '',
                    active: true
                }
            };
        }
    };

    const [files, setFiles] = useState(() => parseFiles(code));

    // Only update files if code changed externally
    useEffect(() => {
        if (code !== lastEmittedCode.current) {
            setFiles(parseFiles(code));
            lastEmittedCode.current = code;
        }
    }, [code, isMultiFile, singleFilename]);

    return (
        <div className="border border-white/10 rounded-lg overflow-hidden bg-[#050505]" style={{ height }}>
            <SandpackProvider
                template={isMultiFile ? "react-ts" : "vanilla"}
                theme={darkTheme}
                files={files}
                options={{
                    visibleFiles: isMultiFile ? Object.keys(files) : [singleFilename],
                    activeFile: isMultiFile ? Object.keys(files)[0] : singleFilename
                }}
            >
                <SandpackLayout className="!bg-[#050505] !h-full flex">
                    {isMultiFile && (
                        <div className="h-full border-r border-white/10 w-[160px] shrink-0 overflow-y-auto custom-scrollbar">
                            <SandpackFileExplorer style={{ height: '100%' }} />
                        </div>
                    )}
                    <div className="flex-1 h-full min-w-0">
                        <SandpackCodeEditor
                            showTabs={true}
                            showLineNumbers={true}
                            showInlineErrors={true}
                            wrapContent={true}
                            readOnly={readOnly}
                            style={{ height: '100%', fontFamily: '"JetBrains Mono", monospace' }}
                            initMode="immediate"
                        />
                    </div>
                    <EditorListener
                        onChange={onChange}
                        isMultiFile={isMultiFile}
                        singleFilename={singleFilename}
                        lastEmittedCode={lastEmittedCode}
                    />
                </SandpackLayout>
            </SandpackProvider>
        </div>
    );
}

// Helper component to listen to changes
import { useSandpack } from '@codesandbox/sandpack-react';

function EditorListener({
    onChange,
    isMultiFile,
    singleFilename,
    lastEmittedCode
}: {
    onChange: (code: string) => void,
    isMultiFile: boolean,
    singleFilename: string,
    lastEmittedCode: React.MutableRefObject<string>
}) {
    const { sandpack } = useSandpack();
    const { files } = sandpack;

    useEffect(() => {
        let newCode = '';
        if (isMultiFile) {
            const content = Object.entries(files).reduce((acc, [path, file]) => {
                acc[path] = file.code;
                return acc;
            }, {} as Record<string, string>);
            newCode = JSON.stringify(content);
        } else {
            newCode = files[singleFilename]?.code || '';
        }

        // Only emit if different from what we last thought it was (though sandpack updates frequently)
        // We update the ref BEFORE calling onChange to prevent the loop in the parent effect
        if (newCode !== lastEmittedCode.current) {
            lastEmittedCode.current = newCode;
            onChange(newCode);
        }
    }, [files, isMultiFile, singleFilename, onChange, lastEmittedCode]);

    return null;
}
