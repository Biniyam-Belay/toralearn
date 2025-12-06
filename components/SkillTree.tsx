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
import { Lock, CheckCircle, PlayCircle, Star, Video as VideoIcon, Code2 as CodeIcon, CircleHelp as HelpCircleIcon, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
    const [isHovered, setIsHovered] = useState(false);

    const isLocked = status === 'locked';
    const isCompleted = status === 'completed';
    const isActive = status === 'active';

    // Calculate progress
    const completedLessons = lessons.filter((l: any) => l.completed).length;
    const progress = Math.round((completedLessons / lessonCount) * 100);

    return (
        <div
            className="relative group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Card Node */}
            <motion.div
                className={`
                    w-72 bg-[#111] border rounded-xl p-5 transition-all duration-300 relative z-10
                    ${isActive
                        ? 'border-[#FF4D29] shadow-[0_0_30px_rgba(255,77,41,0.2)] scale-105'
                        : isCompleted
                            ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                            : 'border-white/10 hover:border-white/30'
                    }
                    ${isLocked ? 'opacity-60 grayscale' : 'opacity-100'}
                `}
                animate={isActive ? { y: [0, -5, 0] } : {}}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border
                        ${isActive ? 'bg-[#FF4D29] border-[#FF4D29] text-white' :
                            isCompleted ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' :
                                'bg-[#0A0A0A] border-white/20 text-gray-500'}
                    `}>
                        {moduleIndex + 1}
                    </div>
                    {isCompleted && <CheckCircle size={16} className="text-emerald-500" />}
                    {isLocked && <Lock size={16} className="text-gray-600" />}
                </div>

                {/* Content */}
                <h3 className={`text-lg font-bold mb-2 leading-tight ${isActive ? 'text-white' : 'text-gray-200'}`}>
                    {title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                    {description}
                </p>

                {/* Footer / Progress */}
                <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-gray-500">
                    <span>{lessonCount} Lessons</span>
                    <span>{progress}% Complete</span>
                </div>

                {/* Progress Bar */}
                <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-[#FF4D29]'}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Owner Actions (Video Manager) */}
                {isOwner && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ModuleVideoManager
                            projectId={projectId}
                            moduleIndex={moduleIndex}
                            moduleTitle={title}
                            lessons={lessons}
                        />
                    </div>
                )}
            </motion.div>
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
        const xGap = 350; // Horizontal gap (wider for cards)
        const yOffset = 150; // Vertical zigzag offset

        curriculum.modules.forEach((mod, index) => {
            let status = 'locked';
            if (completedModules.includes(index)) status = 'completed';
            if (index === currentModuleIndex) status = 'active';

            // Horizontal Zigzag: X increases, Y alternates
            const xPos = index * xGap + 100;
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

                newEdges.push({
                    id: `e-${index - 1}-${index}`,
                    source: `module-${index - 1}`,
                    target: `module-${index}`,
                    animated: isPathActive,
                    style: {
                        stroke: isPathActive ? '#10b981' : '#333',
                        strokeWidth: isPathActive ? 2 : 1,
                        opacity: isPathActive ? 1 : 0.3
                    },
                });
            }
        });

        return { nodes: newNodes, edges: newEdges };
    }, [curriculum, completedModules, currentModuleIndex, theme, mounted, projectId, isOwner]);

    const [nodesState, , onNodesChange] = useNodesState(nodes);
    const [edgesState, , onEdgesChange] = useEdgesState(edges);

    return (
        <div className="w-full h-full flex-1 bg-[#050505] overflow-hidden relative">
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
                proOptions={{ hideAttribution: true }}
            >
                <Background color="#333" gap={40} size={1} style={{ opacity: 0.1 }} />
                <Controls showInteractive={false} className="!bg-[#111] !border-white/10 !text-white [&>button]:!fill-white" />
            </ReactFlow>
        </div>
    );
};

export default SkillTree;