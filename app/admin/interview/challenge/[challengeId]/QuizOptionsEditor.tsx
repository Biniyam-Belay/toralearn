'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Code, List } from 'lucide-react';

interface QuizOptionsEditorProps {
    initialOptions: string[];
}

export default function QuizOptionsEditor({ initialOptions }: QuizOptionsEditorProps) {
    const [mode, setMode] = useState<'visual' | 'json'>('visual');
    const [options, setOptions] = useState<string[]>(initialOptions);
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [jsonValue, setJsonValue] = useState(JSON.stringify(initialOptions, null, 2));

    // Sync visual options to JSON value when in visual mode
    useEffect(() => {
        if (mode === 'visual') {
            setJsonValue(JSON.stringify(options, null, 2));
        }
    }, [options, mode]);

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const addOption = () => {
        setOptions([...options, `Option ${options.length + 1}`]);
    };

    const removeOption = (index: number) => {
        const newOptions = options.filter((_, i) => i !== index);
        setOptions(newOptions);
    };

    const handleJsonChange = (value: string) => {
        setJsonValue(value);
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) {
                setOptions(parsed);
                setJsonError(null);
            } else {
                setJsonError('Must be an array of strings');
            }
        } catch (e) {
            setJsonError('Invalid JSON');
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-gray-500">Options</label>
                <div className="flex bg-[#111] rounded-lg p-0.5 border border-white/10">
                    <button
                        type="button"
                        onClick={() => setMode('visual')}
                        className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${mode === 'visual' ? 'bg-[#FF4D29] text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        <List size={12} /> Visual
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('json')}
                        className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${mode === 'json' ? 'bg-[#FF4D29] text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        <Code size={12} /> JSON
                    </button>
                </div>
            </div>

            {/* Hidden input to submit the value */}
            <input type="hidden" name="options" value={JSON.stringify(options)} />

            {mode === 'visual' ? (
                <div className="space-y-2">
                    {options.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <span className="text-xs font-mono text-gray-500 w-4 text-right">{index + 1}.</span>
                            <input
                                type="text"
                                value={option}
                                onChange={(e) => handleOptionChange(index, e.target.value)}
                                className="flex-1 px-3 py-2 bg-[#050505] border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#FF4D29] transition-colors"
                                placeholder={`Option ${index + 1}`}
                            />
                            <button
                                type="button"
                                onClick={() => removeOption(index)}
                                className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                                title="Remove Option"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={addOption}
                        className="w-full py-2 border border-dashed border-white/10 rounded-lg text-gray-400 text-sm hover:text-white hover:border-white/20 transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus size={14} /> Add Option
                    </button>
                </div>
            ) : (
                <div>
                    <textarea
                        value={jsonValue}
                        onChange={(e) => handleJsonChange(e.target.value)}
                        className={`w-full px-3 py-2 bg-[#050505] border rounded-lg text-white font-mono text-xs focus:outline-none transition-colors min-h-[150px] ${jsonError ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-[#FF4D29]'}`}
                    />
                    {jsonError && <p className="text-xs text-red-500 mt-1">{jsonError}</p>}
                </div>
            )}
        </div>
    );
}
