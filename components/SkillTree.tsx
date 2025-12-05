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

    return (
        <div
            className="relative flex items-center justify-center"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* The Orb */}
            <motion.div
                className={`
                    w-24 h-24 rounded-full flex items-center justify-center relative z-10 transition-all duration-500
                    ${isLocked
                        ? 'bg-[#111] border border-white/5 grayscale opacity-50'
                        : isCompleted
                            ? 'bg-[#050505] border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                            : 'bg-[#050505] border-2 border-[#FF4D29] shadow-[0_0_40px_rgba(255,77,41,0.4)]'
                    }
                `}
                animate={isActive ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Inner Core */}
                <div className={`
                    w-16 h-16 rounded-full flex items-center justify-center
                    ${isLocked ? 'bg-white/5' : isCompleted ? 'bg-emerald-500/10' : 'bg-[#FF4D29]/10'}
                `}>
                    {isLocked && <Lock size={24} className="text-gray-600" />}
                    {isCompleted && <CheckCircle size={24} className="text-emerald-500" />}
                    {isActive && <Sparkles size={24} className="text-[#FF4D29]" />}
                </div>

                {/* Orbiting Particles (Active Only) */}
                {isActive && (
                    <motion.div
                        className="absolute inset-0 rounded-full border border-[#FF4D29]/30"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    >
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-[#FF4D29] rounded-full shadow-[0_0_10px_#FF4D29]" />
                    </motion.div>
                )}
            </motion.div>

            {/* Label (Always Visible) */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
                <h3 className={`text-xs font-bold uppercase tracking-widest ${isLocked ? 'text-gray-600' : 'text-white'}`}>
                    {title}
                </h3>
                <p className="text-[10px] text-gray-500 font-mono mt-1">{lessonCount} Nodes</p>
            </div>

            {/* Holographic Data Card (Hover Only) */}
            <AnimatePresence>
                {isHovered && !isLocked && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        className="absolute top-0 left-28 w-64 bg-[#0A0A0A]/90 backdrop-blur-xl border border-white/10 rounded-xl p-4 z-50 shadow-2xl"
                    >
                        <div className="absolute -left-1 top-10 w-2 h-2 bg-[#0A0A0A] border-l border-t border-white/10 rotate-45" />

                        <h4 className="text-sm font-bold text-white mb-1">{title}</h4>
                        <p className="text-xs text-gray-400 mb-3 leading-relaxed">{description}</p>

                        <div className="space-y-1">
                            {lessons.slice(0, 3).map((lesson: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-2 text-[10px] text-gray-400">
                                    <div className={`w-1.5 h-1.5 rounded-full ${lesson.completed ? 'bg-emerald-500' : 'bg-gray-700'}`} />
                                    <span className={lesson.completed ? 'text-gray-500 line-through' : ''}>{lesson.title}</span>
                                </div>
                            ))}
                            {lessons.length > 3 && (
                                <div className="text-[10px] text-[#FF4D29] mt-1">+{lessons.length - 3} more nodes</div>
                            )}
                        </div>

                        {isOwner && (
                            <div className="mt-3 pt-3 border-t border-white/5">
                                <ModuleVideoManager
                                    projectId={projectId}
                                    moduleIndex={moduleIndex}
                                    moduleTitle={title}
                                    lessons={lessons}
                                />
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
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
        const xGap = 250; // Horizontal gap (tighter for constellation feel)
        const yOffset = 120; // Vertical zigzag offset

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
        <div className="w-full h-full flex-1 bg-[#02040a] overflow-hidden relative">
            {/* Starry Background */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1a1a2e] via-[#02040a] to-[#000000] opacity-80" />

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
                <Background color="#ffffff" gap={50} size={1} style={{ opacity: 0.05 }} />
                <Controls showInteractive={false} className="!bg-[#111] !border-white/10 !text-white [&>button]:!fill-white" />
            </ReactFlow>
        </div>
    );
};

export default SkillTree;