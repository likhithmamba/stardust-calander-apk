import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type EntityType = 'MATTER' | 'ENERGY';

export interface Entity {
    id: string;
    type: EntityType;
    mass: number; // Priority 1-10. Heavier items pull others.
    orbitRadius: number; // 0-1 (Normalized distance from Helios center)
    theta: number; // Angle on the ring (0 - 2PI)
    data: {
        title: string;
        tag: 'Work' | 'Personal' | 'Health' | 'Misc';
        duration: number; // minutes
        urgency: number; // Affects color/glitch
    };
}

interface ChronosState {
    entities: Entity[];
    viewState: {
        stressLevel: number; // Calculated from total mass of 'MATTER'
        timeTheta: number; // Current rotation of the ring
        lastInteraction: number; // Timestamp
        dailyStress: number; // Accumulator for the "Daily Reaction"
    };

    // Actions
    addEntity: (type: EntityType, data: Entity['data']) => void;
    removeEntity: (id: string) => void;
    updateEntityPosition: (id: string, orbitRadius: number, theta: number) => void;
    setTimeTheta: (theta: number) => void;
    scheduleMatter: (id: string) => void;
}

export const useChronosStore = create<ChronosState>()(
    persist(
        (set, get) => ({
            entities: [],
            viewState: {
                stressLevel: 0,
                timeTheta: 0,
                lastInteraction: Date.now(),
                dailyStress: 0,
            },

            addEntity: (type, data) => set((state) => {
                const id = Math.random().toString(36).substring(7);
                const mass = data.urgency * 2; // Simple mass calc

                // Spawn logic: 
                // Matter spawns in outer orbit (random). 
                // Energy spawns on the ring (orbitRadius ~ 0.5) at specific theta (time).
                const orbitRadius = type === 'MATTER' ? 0.7 + Math.random() * 0.2 : 0.5;
                const theta = Math.random() * 2 * Math.PI;

                const newEntity: Entity = {
                    id,
                    type,
                    mass,
                    orbitRadius,
                    theta,
                    data
                };

                const newEntities = [...state.entities, newEntity];

                // Recalculate stress
                const totalMass = newEntities
                    .filter(e => e.type === 'MATTER')
                    .reduce((acc, curr) => acc + curr.mass, 0);

                return {
                    entities: newEntities,
                    viewState: { ...state.viewState, stressLevel: totalMass }
                };
            }),

            removeEntity: (id) => set((state) => {
                const newEntities = state.entities.filter(e => e.id !== id);
                const totalMass = newEntities
                    .filter(e => e.type === 'MATTER')
                    .reduce((acc, curr) => acc + curr.mass, 0);

                return {
                    entities: newEntities,
                    viewState: { ...state.viewState, stressLevel: totalMass }
                };
            }),

            updateEntityPosition: (id, orbitRadius, theta) => set((state) => ({
                entities: state.entities.map(e =>
                    e.id === id ? { ...e, orbitRadius, theta } : e
                )
            })),

            setTimeTheta: (theta) => set((state) => ({
                viewState: { ...state.viewState, timeTheta: theta }
            })),

            // --- Logic Improvisation ---

            // "Smart Schedule": Converts Matter -> Energy
            // Finds the next empty slot on the ring if 12h view? 
            // For now, simpler: It slots it at the "Now" needle (top) + offset.
            scheduleMatter: (id) => set((state) => {
                const entity = state.entities.find(e => e.id === id);
                if (!entity || entity.type !== 'MATTER') return state;

                // 1. Calculate duration in radians
                const durationRad = (entity.data.duration / 60 / 12) * Math.PI * 2;

                // 2. Find collision-free slot?
                // Logic: Iterate existing ENERGY
                // For this demo, let's just place it at current "Time Theta" (Needle)
                // But normally we'd scan.
                const targetTheta = (state.viewState.timeTheta + Math.PI * 1.5) % (Math.PI * 2); // Top of screen ish

                return {
                    entities: state.entities.map(e =>
                        e.id === id ? {
                            ...e,
                            type: 'ENERGY',
                            theta: targetTheta,
                            orbitRadius: 0.4 // Lock to ring radius
                        } : e
                    ),
                    viewState: { ...state.viewState, stressLevel: state.viewState.stressLevel - entity.mass }
                };
            })
        }),
        {
            name: 'chronos-singularity-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
