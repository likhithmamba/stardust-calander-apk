import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Canvas, Circle, Skia, useClock } from '@shopify/react-native-skia';
import { useSharedValue, useFrameCallback, useDerivedValue } from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('window');
const COUNT = 30;

// Initialize particles properly
const initialParticles = new Array(COUNT).fill(0).map(() => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 1,
    vy: (Math.random() - 0.5) * 1,
    r: Math.random() * 2 + 1,
}));

export const ParticleField = () => {
    // We use a shared value to hold the entire state as a flattened array for performance?
    // Actually, handling this with Reanimated shared values for EACH particle is heavy boiler plate.
    // For a demo, let's use a simpler "clock based" animation or just acceptable Reanimated usage.

    // Alternative: Just use Skia's useClock and do deterministic motion? 
    // No, we need repulsion.

    // Let's use a SharedValue that holds the array of particles.
    const particles = useSharedValue(initialParticles);
    const touch = useSharedValue({ x: -100, y: -100, active: false });

    const pan = Gesture.Pan()
        .onBegin((e) => { touch.value = { x: e.x, y: e.y, active: true }; })
        .onUpdate((e) => { touch.value = { x: e.x, y: e.y, active: true }; })
        .onFinalize(() => { touch.value = { x: -100, y: -100, active: false }; });

    useFrameCallback(() => {
        const ps = particles.value;
        const t = touch.value;

        // We must clone to trigger update if we were strict, but mutating shared value content usually works if we reassign
        // However, in Reanimated 2+ mutating objects inside SV is tricky.
        // Let's try to just mutate and notify.
        const nextParticles = ps.map(p => {
            let { x, y, vx, vy, r } = p;

            x += vx;
            y += vy;

            // Walls
            if (x < 0) x = width;
            if (x > width) x = 0;
            if (y < 0) y = height;
            if (y > height) y = 0;

            // Repulsion
            if (t.active) {
                const dx = x - t.x;
                const dy = y - t.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    const force = (120 - dist) / 120;
                    x += (dx / dist) * force * 5;
                    y += (dy / dist) * force * 5;
                }
            }

            return { x, y, vx, vy, r };
        });

        particles.value = nextParticles;
    });

    // Determine derived values for rendering? 
    // Mapping shared values to Skia is best done via useDerivedValue per element usually, 
    // but we have a list.
    // Skia's <Circle> accepts shared values for cx/cy.
    // But we have an array.
    // We can map the array index.

    // This is a bit of a hack to get individual accessors
    const pAnims = initialParticles.map((_, i) => ({
        cx: useDerivedValue(() => particles.value[i].x),
        cy: useDerivedValue(() => particles.value[i].y),
        r: initialParticles[i].r
    }));

    return (
        <GestureDetector gesture={pan}>
            <View style={StyleSheet.absoluteFill}>
                <Canvas style={{ flex: 1 }}>
                    {pAnims.map((p, i) => (
                        <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} color="rgba(255,255,255,0.4)" />
                    ))}
                </Canvas>
            </View>
        </GestureDetector>
    );
};
