"use client";
import React, { useState, useEffect } from 'react';
import { Lesson } from '@/lib/project-utils';
import { updateLesson } from '@/app/admin/actions';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, AlertCircle, Layout, FileCode, Code, Type, Trash2, Plus, MonitorPlay, GraduationCap, BookOpen, Layers, Edit2 } from 'lucide-react';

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
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium transition-colors">
            <ArrowLeft size={16} /> Back to Project
          </button>

          <div className="flex bg-[#111] p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setActiveTab('visual')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'visual' ? 'bg-[#FF4D29] text-white shadow-lg shadow-[#FF4D29]/20' : 'text-gray-400 hover:text-white'}`}
            >
              <Layout size={14} /> Visual Editor
            </button>
            <button
              onClick={() => setActiveTab('json')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'json' ? 'bg-[#FF4D29] text-white shadow-lg shadow-[#FF4D29]/20' : 'text-gray-400 hover:text-white'}`}
            >
              <Code size={14} /> Raw JSON
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2 bg-[#FF4D29] hover:bg-[#FF3D19] text-white rounded-lg font-bold disabled:opacity-50 transition-colors shadow-lg shadow-[#FF4D29]/20"
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      {activeTab === 'json' ? (
        <div className="bg-[#0A0A0A] rounded-2xl border border-white/10 shadow-sm overflow-hidden h-[70vh]">
          <textarea
            value={jsonContent}
            onChange={(e) => setJsonContent(e.target.value)}
            className="w-full h-full p-6 font-mono text-sm text-gray-300 bg-[#0A0A0A] resize-none focus:outline-none custom-scrollbar"
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-sm space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4D29]/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Edit2 size={18} className="text-[#FF4D29]" /> Lesson Metadata
            </h3>

            <div className="grid grid-cols-2 gap-6 relative z-10">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] text-white font-medium transition-colors"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] text-gray-300 text-sm h-24 resize-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Lesson Type</label>
                <div className="relative">
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] text-white text-sm appearance-none transition-colors"
                  >
                    <option value="reading">Reading (Article)</option>
                    <option value="coding">Coding Challenge</option>
                    <option value="quiz">Quiz</option>
                    <option value="capstone">Capstone Project</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                    <Layers size={14} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Editor based on Type */}
          {type === 'reading' && (
            <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-sm flex flex-col h-[60vh]">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <FileCode size={18} className="text-[#FF4D29]" /> Markdown Content
              </h3>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="flex-1 w-full p-4 bg-[#050505] border border-white/10 rounded-xl font-mono text-sm text-gray-300 focus:outline-none focus:border-[#FF4D29] resize-none transition-colors custom-scrollbar"
                placeholder="# Heading..."
              />
            </div>
          )}

          {(type === 'coding' || type === 'capstone') && (
            <div className="bg-[#0A0A0A] rounded-2xl border border-white/10 shadow-sm overflow-hidden h-[60vh] flex flex-col">
              <div className="px-4 py-3 border-b border-white/10 bg-[#111] flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Code size={16} className="text-[#FF4D29]" /> Project Files
                </h3>
                <button onClick={addFile} className="text-xs flex items-center gap-1 bg-[#050505] border border-white/10 text-white px-3 py-1.5 rounded-lg hover:bg-[#222] transition-colors">
                  <Plus size={12} /> Add File
                </button>
              </div>
              <div className="flex-1 flex overflow-hidden">
                {/* Sidebar */}
                <div className="w-56 border-r border-white/10 bg-[#050505] overflow-y-auto custom-scrollbar">
                  {Object.keys(files).map(fileName => (
                    <div
                      key={fileName}
                      onClick={() => setActiveFile(fileName)}
                      className={`px-4 py-3 text-xs cursor-pointer flex items-center justify-between group border-l-2 transition-all ${activeFile === fileName ? 'bg-[#111] border-[#FF4D29] text-white font-medium' : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-[#111]'}`}
                    >
                      <span className="flex items-center gap-2">
                        <FileCode size={12} className={activeFile === fileName ? 'text-[#FF4D29]' : 'text-gray-600'} />
                        {fileName}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeFile(fileName); }}
                        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition-colors"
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
                  className="flex-1 w-full p-6 font-mono text-sm text-gray-300 bg-[#0A0A0A] focus:outline-none resize-none custom-scrollbar"
                  placeholder={activeFile ? "// Edit code here..." : "Select a file to edit"}
                  disabled={!activeFile}
                />
              </div>
            </div>
          )}

          {type === 'quiz' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <MonitorPlay size={20} className="text-[#FF4D29]" /> Quiz Questions
                </h3>
                <button onClick={addQuestion} className="text-xs flex items-center gap-1 bg-[#111] border border-white/10 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-[#222] transition-colors">
                  <Plus size={14} /> Add Question
                </button>
              </div>

              {questions.map((q, idx) => (
                <div key={idx} className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4 relative group">
                  <button
                    onClick={() => {
                      const newQs = [...questions];
                      newQs.splice(idx, 1);
                      setQuestions(newQs);
                    }}
                    className="absolute top-4 right-4 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Question {idx + 1}</label>
                    <input
                      type="text"
                      value={q.question}
                      onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] text-white text-sm font-medium transition-colors"
                      placeholder="Enter question text..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Correct Answer</label>
                      <input
                        type="text"
                        value={q.answer}
                        onChange={(e) => updateQuestion(idx, 'answer', e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#050505] border border-emerald-500/20 rounded-xl focus:outline-none focus:border-emerald-500 text-emerald-400 text-sm font-medium transition-colors"
                        placeholder="Must match one option exactly"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Options (comma separated)</label>
                      <input
                        type="text"
                        value={q.options.join(', ')}
                        onChange={(e) => updateQuestion(idx, 'options', e.target.value.split(',').map((s: string) => s.trim()))}
                        className="w-full px-4 py-2.5 bg-[#050505] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] text-gray-300 text-sm transition-colors"
                        placeholder="Option A, Option B, Option C"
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
