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
    };

    // Actions
    addEntity: (type: EntityType, data: Entity['data']) => void;
    removeEntity: (id: string) => void;
    updateEntityPosition: (id: string, orbitRadius: number, theta: number) => void;
    setTimeTheta: (theta: number) => void;
}

export const useChronosStore = create<ChronosState>()(
    persist(
        (set, get) => ({
            entities: [],
            viewState: {
                stressLevel: 0,
                timeTheta: 0,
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
            }))
        }),
        {
            name: 'chronos-singularity-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
