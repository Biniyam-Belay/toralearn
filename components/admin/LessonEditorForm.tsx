"use client";
import React, { useState, useEffect } from 'react';
import { Lesson } from '@/lib/project-utils';
import { updateLesson } from '@/app/admin/actions';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, AlertCircle, Layout, FileCode, Code, Type, Trash2, Plus } from 'lucide-react';

export default function LessonEditorForm({ 
  lesson, 
  projectId, 
  moduleIndex, 
  lessonIndex 
}: { 
  lesson: Lesson, 
  projectId: number, 
  moduleIndex: number, 
  lessonIndex: number 
}) {
  const [activeTab, setActiveTab] = useState<'visual' | 'json'>('visual');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Form State
  const [title, setTitle] = useState(lesson.title);
  const [description, setDescription] = useState(lesson.description);
  const [type, setType] = useState(lesson.type);
  const [content, setContent] = useState(lesson.content || '');
  const [files, setFiles] = useState<Record<string, string>>(lesson.files || {});
  const [questions, setQuestions] = useState<any[]>(lesson.questions || []);

  // Sync JSON view when visual changes
  const getLessonObject = (): Lesson => {
    const base: Lesson = { title, description, type: type as any };
    if (type === 'reading') base.content = content;
    if (type === 'coding' || type === 'capstone') base.files = files;
    if (type === 'quiz') base.questions = questions;
    return base;
  };

  // JSON Editor State
  const [jsonContent, setJsonContent] = useState(JSON.stringify(lesson, null, 2));

  // Update JSON when switching to it
  useEffect(() => {
    if (activeTab === 'json') {
      setJsonContent(JSON.stringify(getLessonObject(), null, 2));
    }
  }, [activeTab]);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      let dataToSave: Lesson;
      
      if (activeTab === 'json') {
        dataToSave = JSON.parse(jsonContent);
      } else {
        dataToSave = getLessonObject();
      }

      if (!dataToSave.title || !dataToSave.type) throw new Error("Missing title or type");
      
      await updateLesson(projectId, moduleIndex, lessonIndex, dataToSave);
      router.refresh();
      alert("Saved successfully!");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  // --- File Helpers ---
  const [activeFile, setActiveFile] = useState(Object.keys(files)[0] || '');
  
  const addFile = () => {
    const name = prompt("File name (e.g., script.js):");
    if (name) {
      setFiles(prev => ({ ...prev, [name]: '' }));
      setActiveFile(name);
    }
  };

  const updateFileContent = (val: string) => {
    setFiles(prev => ({ ...prev, [activeFile]: val }));
  };

  const removeFile = (name: string) => {
    if (confirm(`Delete ${name}?`)) {
      const newFiles = { ...files };
      delete newFiles[name];
      setFiles(newFiles);
      setActiveFile(Object.keys(newFiles)[0] || '');
    }
  };

  // --- Quiz Helpers ---
  const addQuestion = () => {
    setQuestions([...questions, { question: 'New Question', options: ['Option A', 'Option B'], answer: 'Option A' }]);
  };

  const updateQuestion = (idx: number, field: string, val: any) => {
    const newQs = [...questions];
    newQs[idx] = { ...newQs[idx], [field]: val };
    setQuestions(newQs);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header & Toolbar */}
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 text-sm font-medium">
            <ArrowLeft size={16} /> Back to Project
          </button>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setActiveTab('visual')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'visual' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Visual Editor
            </button>
            <button 
              onClick={() => setActiveTab('json')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'json' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Raw JSON
            </button>
          </div>
          <button 
             onClick={handleSave} 
             disabled={isSaving}
             className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50 transition-colors shadow-sm"
           >
             <Save size={16} />
             {isSaving ? 'Saving...' : 'Save Changes'}
           </button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      {activeTab === 'json' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[70vh]">
           <textarea
            value={jsonContent}
            onChange={(e) => setJsonContent(e.target.value)}
            className="w-full h-full p-6 font-mono text-sm text-slate-800 bg-white resize-none focus:outline-none"
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="space-y-6">
           {/* Metadata Card */}
           <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Type size={18} className="text-slate-400" /> Metadata
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                   <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Title</label>
                   <input 
                     type="text" 
                     value={title} 
                     onChange={(e) => setTitle(e.target.value)}
                     className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-medium"
                   />
                </div>
                <div className="col-span-2">
                   <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Description</label>
                   <textarea 
                     value={description} 
                     onChange={(e) => setDescription(e.target.value)}
                     className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-600 text-sm h-20 resize-none"
                   />
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Lesson Type</label>
                   <select 
                     value={type} 
                     onChange={(e) => setType(e.target.value as any)}
                     className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 text-sm"
                   >
                     <option value="reading">Reading (Article)</option>
                     <option value="coding">Coding Challenge</option>
                     <option value="quiz">Quiz</option>
                     <option value="capstone">Capstone Project</option>
                   </select>
                </div>
              </div>
           </div>

           {/* Content Editor based on Type */}
           {type === 'reading' && (
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[60vh]">
                <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <FileCode size={18} className="text-slate-400" /> Markdown Content
                </h3>
                <textarea 
                   value={content} 
                   onChange={(e) => setContent(e.target.value)}
                   className="flex-1 w-full p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm text-slate-800 focus:outline-none focus:border-indigo-500 resize-none"
                   placeholder="# Heading..."
                 />
             </div>
           )}

           {(type === 'coding' || type === 'capstone') && (
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[60vh] flex flex-col">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Code size={18} className="text-slate-400" /> Files
                  </h3>
                  <button onClick={addFile} className="text-xs flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded hover:bg-slate-50">
                    <Plus size={12} /> Add File
                  </button>
                </div>
                <div className="flex-1 flex overflow-hidden">
                  {/* Sidebar */}
                  <div className="w-48 border-r border-slate-200 bg-slate-50/50 overflow-y-auto">
                    {Object.keys(files).map(fileName => (
                      <div 
                        key={fileName}
                        onClick={() => setActiveFile(fileName)}
                        className={`px-4 py-2 text-xs cursor-pointer flex items-center justify-between group ${activeFile === fileName ? 'bg-white border-l-2 border-indigo-500 text-indigo-600 font-medium shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
                      >
                        {fileName}
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeFile(fileName); }}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {/* Editor */}
                  <textarea 
                     value={files[activeFile] || ''} 
                     onChange={(e) => updateFileContent(e.target.value)}
                     className="flex-1 w-full p-4 font-mono text-sm text-slate-800 focus:outline-none resize-none"
                     placeholder={activeFile ? "// Edit code here..." : "Select a file"}
                     disabled={!activeFile}
                  />
                </div>
             </div>
           )}

           {type === 'quiz' && (
             <div className="space-y-4">
               <div className="flex items-center justify-between">
                 <h3 className="font-semibold text-slate-800">Quiz Questions</h3>
                 <button onClick={addQuestion} className="text-xs flex items-center gap-1 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100">
                    <Plus size={14} /> Add Question
                 </button>
               </div>
               
               {questions.map((q, idx) => (
                 <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 relative group">
                    <button 
                      onClick={() => {
                        const newQs = [...questions];
                        newQs.splice(idx, 1);
                        setQuestions(newQs);
                      }}
                      className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Question {idx + 1}</label>
                      <input 
                        type="text" 
                        value={q.question} 
                        onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm font-medium"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Answer</label>
                          <input 
                            type="text" 
                            value={q.answer} 
                            onChange={(e) => updateQuestion(idx, 'answer', e.target.value)}
                            className="w-full px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg focus:outline-none focus:border-emerald-500 text-emerald-700 text-sm font-medium"
                            placeholder="Must match one option exactly"
                          />
                       </div>
                       <div>
                          <label className="block text-xs font-medium text-slate-500 uppercase mb-1">Options (comma separated)</label>
                          <input 
                            type="text" 
                            value={q.options.join(', ')} 
                            onChange={(e) => updateQuestion(idx, 'options', e.target.value.split(',').map((s: string) => s.trim()))}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
                          />
                       </div>
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      )}
    </div>
  );
}
