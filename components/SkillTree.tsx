'use client';

import React, { useMemo } from 'react';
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
                ? 'bg-slate-100 border-slate-200 text-slate-400 grayscale'
                : isCompleted
                    ? 'bg-emerald-50 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                    : 'bg-white border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)] scale-105'
            }
    `}>
            {/* Handles for connections */}
            <Handle type="target" position={Position.Top} className="!bg-slate-300 !w-3 !h-3" />
            <Handle type="source" position={Position.Bottom} className="!bg-slate-300 !w-3 !h-3" />

            <div className="flex items-start justify-between mb-2">
                <div className={`
          p-2 rounded-lg 
          ${isLocked ? 'bg-slate-200' : isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}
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

            <h3 className={`font-bold text-sm mb-1 ${isLocked ? 'text-slate-500' : 'text-slate-800'}`}>
                {title}
            </h3>
            <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                {description}
            </p>

            <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-full w-fit">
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
                newEdges.push({
                    id: `e-${index - 1}-${index}`,
                    source: `module-${index - 1}`,
                    target: `module-${index}`,
                    animated: completedModules.includes(index - 1),
                    style: { stroke: completedModules.includes(index - 1) ? '#10b981' : '#cbd5e1', strokeWidth: 2 },
                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: completedModules.includes(index - 1) ? '#10b981' : '#cbd5e1',
                    },
                });
            }
        });

        return { nodes: newNodes, edges: newEdges };
    }, [curriculum, completedModules, currentModuleIndex]);

    const [nodesState, , onNodesChange] = useNodesState(nodes);
    const [edgesState, , onEdgesChange] = useEdgesState(edges);

    return (
        <div className="w-full h-[600px] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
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
                <Background color="#e2e8f0" gap={16} />
                <Controls showInteractive={false} />
            </ReactFlow>
        </div>
    );
};

export default SkillTree;
