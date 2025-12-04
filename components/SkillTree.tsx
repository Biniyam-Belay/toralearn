'use client';

import React, { useMemo, useEffect, useState } from 'react';
import ReactFlow, {
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    Handle,
    Position,
    NodeProps,
    Edge,
    Node,
    MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Lock, CheckCircle, PlayCircle, Star, Video as VideoIcon, Code2 as CodeIcon, CircleHelp as HelpCircleIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { ModuleVideoManager } from './project/ModuleVideoManager';

// --- Types ---
interface Lesson {
    title: string;
    type: 'reading' | 'quiz' | 'coding' | 'capstone';
    description: string;
}

interface Module {
    title: string;
    lessons: Lesson[];
}

interface Curriculum {
    modules: Module[];
}

interface SkillTreeProps {
    curriculum: Curriculum;
    completedModules: number[]; // Indices of completed modules
    currentModuleIndex: number;
    onModuleClick?: (index: number) => void;
    projectId: number;
    isOwner: boolean;
}

// --- Custom Node Component ---
const SkillNode = ({ data }: NodeProps) => {
    const { title, status, lessonCount, description, projectId, moduleIndex, isOwner, lessons } = data;

    const isLocked = status === 'locked';
    const isCompleted = status === 'completed';
    const isActive = status === 'active';

    return (
        <div className={`
      relative w-64 p-4 rounded-xl border-2 transition-all duration-300
      ${isLocked
                ? 'bg-muted border-border text-muted-foreground grayscale'
                : isCompleted
                    ? 'bg-green-500/10 border-green-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                    : 'bg-card border-primary shadow-[0_0_30px_rgba(var(--primary),0.3)] scale-105'
            }
            }
    `}>
            {isOwner && (
                <ModuleVideoManager
                    projectId={projectId}
                    moduleIndex={moduleIndex}
                    moduleTitle={title}
                    lessons={lessons}
                />
            )}
            {/* Handles for connections */}
            <Handle type="target" position={Position.Left} className="!bg-border !w-3 !h-3" />
            <Handle type="source" position={Position.Right} className="!bg-border !w-3 !h-3" />

            <div className="flex items-start justify-between mb-2">
                <div className={`
          p-2 rounded-lg 
          ${isLocked ? 'bg-muted-foreground/20' : isCompleted ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-primary/20 text-primary'}
        `}>
                    {isLocked && <Lock size={18} />}
                    {isCompleted && <CheckCircle size={18} />}
                    {isActive && <PlayCircle size={18} />}
                </div>
                {isActive && (
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    >
                        <Star size={16} className="text-yellow-400 fill-yellow-400" />
                    </motion.div>
                )}
            </div>

            <h3 className={`font-bold text-sm mb-1 ${isLocked ? 'text-muted-foreground' : 'text-card-foreground'}`}>
                {title}
            </h3>
            <div className="space-y-2 mb-3">
                {lessons.map((lesson: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-xs p-1.5 rounded bg-muted/50 border border-border/50">
                        <div className={`
                            w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold
                            ${lesson.completed ? 'bg-green-500 text-white' : 'bg-muted-foreground/20 text-muted-foreground'}
                        `}>
                            {lesson.completed ? <CheckCircle size={12} /> : (idx + 1)}
                        </div>
                        <span className={`flex-1 truncate ${lesson.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                            {lesson.title}
                        </span>
                        {lesson.type === 'reading' && <VideoIcon size={12} className="text-blue-500" />}
                        {lesson.type === 'coding' && <CodeIcon size={12} className="text-orange-500" />}
                        {lesson.type === 'quiz' && <HelpCircleIcon size={12} className="text-purple-500" />}
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground bg-muted/30 px-2 py-1 rounded-full w-fit">
                <span>{lessonCount} Lessons</span>
            </div>
        </div>
    );
};

const nodeTypes = {
    skill: SkillNode,
};

// --- Main Component ---
const SkillTree: React.FC<SkillTreeProps> = ({
    curriculum,
    completedModules = [],
    currentModuleIndex = 0,
    onModuleClick,
    projectId,
    isOwner
}) => {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    // Calculate Nodes and Edges based on Curriculum
    const { nodes, edges } = useMemo(() => {
        const newNodes: Node[] = [];
        const newEdges: Edge[] = [];
        const centerY = 300; // Center Y
        const xGap = 350; // Horizontal gap
        const yOffset = 100; // Vertical zigzag offset

        curriculum.modules.forEach((mod, index) => {
            let status = 'locked';
            if (completedModules.includes(index)) status = 'completed';
            if (index === currentModuleIndex) status = 'active';

            // Horizontal Zigzag: X increases, Y alternates
            const xPos = index * xGap + 50;
            const yPos = index % 2 === 0 ? centerY - yOffset : centerY + yOffset;

            newNodes.push({
                id: `module-${index}`,
                type: 'skill',
                position: { x: xPos, y: yPos },
                data: {
                    title: mod.title,
                    description: mod.lessons[0]?.description || "Master this module to unlock the next.",
                    lessonCount: mod.lessons.length,
                    status: status,
                    projectId: projectId,
                    moduleIndex: index,
                    isOwner: isOwner,
                    lessons: mod.lessons,
                },
            });

            if (index > 0) {
                const isPathActive = completedModules.includes(index - 1);
                // Colors need to be hex for React Flow styles usually, or we can use vars if supported. 
                // Let's use generic colors that work on both or specifically targeted ones.
                // #10b981 is emerald-500. #cbd5e1 is slate-300.
                // Dark mode slate-300 might be too bright for inactive? No, it's fine.
                // Ideally we check theme here too, but useMemo dependency on theme might cause re-renders.

                newEdges.push({
                    id: `e-${index - 1}-${index}`,
                    source: `module-${index - 1}`,
                    target: `module-${index}`,
                    animated: isPathActive,
                    style: {
                        stroke: isPathActive ? '#10b981' : (mounted && theme === 'dark' ? '#334155' : '#cbd5e1'),
                        strokeWidth: 2
                    },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: isPathActive ? '#10b981' : (mounted && theme === 'dark' ? '#334155' : '#cbd5e1'),
                    },
                });
            }
        });

        return { nodes: newNodes, edges: newEdges };
    }, [curriculum, completedModules, currentModuleIndex, theme, mounted, projectId, isOwner]);

    const [nodesState, , onNodesChange] = useNodesState(nodes);
    const [edgesState, , onEdgesChange] = useEdgesState(edges);

    const bgColor = mounted && theme === 'dark' ? '#020617' : '#f8fafc'; // slate-950 vs slate-50
    const dotColor = mounted && theme === 'dark' ? '#1e293b' : '#e2e8f0'; // slate-800 vs slate-200

    return (
        <div className="w-full h-full flex-1 bg-background rounded-xl border border-border overflow-hidden">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
                attributionPosition="bottom-right"
                minZoom={0.5}
                maxZoom={1.5}
            >
                <Background color={dotColor} gap={16} style={{ backgroundColor: bgColor }} />
                <Controls showInteractive={false} className="fill-foreground text-foreground" />
            </ReactFlow>
        </div>
    );
};

export default SkillTree;