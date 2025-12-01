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
import { Lock, CheckCircle, PlayCircle, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';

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
}

// --- Custom Node Component ---
const SkillNode = ({ data }: NodeProps) => {
    const { title, status, lessonCount, description } = data;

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
    `}>
            {/* Handles for connections */}
            <Handle type="target" position={Position.Top} className="!bg-border !w-3 !h-3" />
            <Handle type="source" position={Position.Bottom} className="!bg-border !w-3 !h-3" />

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
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                {description}
            </p>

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
    onModuleClick
}) => {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    // Calculate Nodes and Edges based on Curriculum
    const { nodes, edges } = useMemo(() => {
        const newNodes: Node[] = [];
        const newEdges: Edge[] = [];
        const xPos = 250; // Center X
        const yGap = 200; // Vertical gap between nodes

        curriculum.modules.forEach((mod, index) => {
            let status = 'locked';
            if (completedModules.includes(index)) status = 'completed';
            if (index === currentModuleIndex) status = 'active';
            // If previous is completed, this one is unlocked (or active)
            if (index > 0 && completedModules.includes(index - 1) && status === 'locked') {
                // This logic might need refinement based on exact app state, 
                // but 'currentModuleIndex' usually handles the 'active' one.
            }

            newNodes.push({
                id: `module-${index}`,
                type: 'skill',
                position: { x: xPos, y: index * yGap + 50 },
                data: {
                    title: mod.title,
                    description: mod.lessons[0]?.description || "Master this module to unlock the next.", // Use first lesson desc as placeholder
                    lessonCount: mod.lessons.length,
                    status: status,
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
    }, [curriculum, completedModules, currentModuleIndex, theme, mounted]);

    const [nodesState, , onNodesChange] = useNodesState(nodes);
    const [edgesState, , onEdgesChange] = useEdgesState(edges);

    const bgColor = mounted && theme === 'dark' ? '#020617' : '#f8fafc'; // slate-950 vs slate-50
    const dotColor = mounted && theme === 'dark' ? '#1e293b' : '#e2e8f0'; // slate-800 vs slate-200

    return (
        <div className="w-full h-[600px] bg-background rounded-xl border border-border overflow-hidden">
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