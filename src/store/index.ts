import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserStats, calculateLevel, XP_PER_TASK, XP_PER_LEVEL, determineClass } from '../logic/gamification';
import { Tag } from '../logic/physics';

export type NodeMode = 'VOID' | 'GRID';

export interface PhysicsState {
    x: number;
    y: number;
    vx: number;
    vy: number;
}

export interface NodeData {
    title: string;
    tag: Tag;
    duration: number; // minutes
    urgency: 'low' | 'high' | 'critical';
}

export interface ScheduleData {
    startTime?: string; // ISO
    endTime?: string;   // ISO
}

export interface SmartNode {
    id: string;
    mode: NodeMode;
    physics: PhysicsState;
    data: NodeData;
    schedule: ScheduleData;
}

interface FlagshipState {
    user: UserStats;
    nodes: SmartNode[];

    // Actions
    addNode: (title: string, tag: Tag, mode?: NodeMode) => void;
    transformNode: (id: string, targetMode: NodeMode, schedule?: ScheduleData) => void;
    moveNode: (id: string, x: number, y: number) => void;
    completeNode: (id: string) => void;
    updatePhysics: (id: string, vx: number, vy: number) => void;
}

export const useFlagshipStore = create<FlagshipState>()(
    persist(
        (set, get) => ({
            user: {
                xp: 0,
                level: 1,
                streak: 1, // Default start
                class: 'Novice'
            },
            nodes: [],

            addNode: (title, tag, mode = 'VOID') =>
                set((state) => {
                    const id = Math.random().toString(36).substring(7);
                    const newNode: SmartNode = {
                        id,
                        mode,
                        physics: { x: 150, y: 300, vx: 0, vy: 0 },
                        data: { title, tag, duration: 60, urgency: 'low' },
                        schedule: {}
                    };
                    return { nodes: [...state.nodes, newNode] };
                }),

            transformNode: (id, targetMode, schedule) =>
                set((state) => ({
                    nodes: state.nodes.map(n =>
                        n.id === id
                            ? { ...n, mode: targetMode, schedule: schedule || n.schedule }
                            : n
                    )
                })),

            moveNode: (id, x, y) =>
                set((state) => ({
                    nodes: state.nodes.map(n =>
                        n.id === id
                            ? { ...n, physics: { ...n.physics, x, y } }
                            : n
                    )
                })),

            completeNode: (id) =>
                set((state) => {
                    const newXP = state.user.xp + XP_PER_TASK;
                    const newLevel = calculateLevel(newXP);
                    const newClass = determineClass(newLevel);
                    return {
                        nodes: state.nodes.filter(n => n.id !== id),
                        user: { ...state.user, xp: newXP, level: newLevel, class: newClass }
                    };
                }),

            updatePhysics: (id, vx, vy) =>
                set((state) => ({
                    nodes: state.nodes.map(n =>
                        n.id === id ? { ...n, physics: { ...n.physics, vx, vy } } : n
                    )
                }))
        }),
        {
            name: 'stardust-flagship-v1', // New namespace
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
