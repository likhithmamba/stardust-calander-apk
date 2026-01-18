import React, { useMemo } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Canvas, Circle, Group, Paint, Path, BlurMask, SweepGradient, vec, useFont } from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, runOnJS, withSpring, useDerivedValue } from 'react-native-reanimated';
import { useChronosStore } from '../store/ChronosStore';
import * as d3 from 'd3-shape';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');
const CENTER = { x: width / 2, y: height / 2 };
const ORIGIN = vec(CENTER.x, CENTER.y);
const R_HOURS = width * 0.40;
const R_MINS = width * 0.35;
const R_SECS = width * 0.30;

export const HeliosRing = () => {
    const setTimeTheta = useChronosStore(state => state.setTimeTheta);
    const entities = useChronosStore(state => state.entities);

    const rotation = useSharedValue(0);
    const savedRotation = useSharedValue(0);

    const pan = Gesture.Pan()
        .onBegin(() => { savedRotation.value = rotation.value; })
        .onUpdate((e) => {
            const delta = (e.translationX / width) * Math.PI * 2;
            rotation.value = savedRotation.value + delta;
        })
        .onFinalize(() => {
            runOnJS(setTimeTheta)(rotation.value % (Math.PI * 2));
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
        });

    const ringTransform = useDerivedValue(() => [{ rotate: rotation.value }]);

    // Event Arcs
    const arcGen = useMemo(() => d3.arc().cornerRadius(5), []);
    const eventArcs = entities.filter(e => e.type === 'ENERGY').map(e => {
        const start = e.theta;
        const end = e.theta + (e.data.duration / 60 / 12) * Math.PI * 2;
        const d = arcGen({
            startAngle: start,
            endAngle: end,
            innerRadius: R_HOURS - 10,
            outerRadius: R_HOURS + 10
        });
        return { path: d, color: e.data.urgency > 5 ? '#FF2A6D' : '#00F0FF' };
    });

    return (
        <GestureDetector gesture={pan}>
            <Canvas style={StyleSheet.absoluteFill}>
                <Group origin={ORIGIN} transform={ringTransform}>
                    {/* Ring 1: Hours (Backlit) - BOOSTED VISIBILITY */}
                    <Circle cx={CENTER.x} cy={CENTER.y} r={R_HOURS} style="stroke" strokeWidth={4} color="rgba(0,240,255,0.6)">
                        <BlurMask blur={8} style="normal" />
                    </Circle>
                    <Circle cx={CENTER.x} cy={CENTER.y} r={R_HOURS} style="stroke" strokeWidth={2} color="#fff" opacity={0.8} />

                    {/* Ring 2: Minutes - BOOSTED */}
                    <Circle cx={CENTER.x} cy={CENTER.y} r={R_MINS} style="stroke" strokeWidth={1.5} color="rgba(255,255,255,0.3)" />

                    {/* Ring 3: Seconds (Inner) - BOOSTED */}
                    <Circle cx={CENTER.x} cy={CENTER.y} r={R_SECS} style="stroke" strokeWidth={1} color="rgba(255,255,255,0.2)" />

                    {/* Events as Neon Arcs */}
                    {eventArcs.map((arc, i) => (
                        arc.path && <Path key={i} path={arc.path} color={arc.color} style="fill" opacity={0.9}>
                            <BlurMask blur={2} style="outer" />
                            {/* Inner solidity */}
                            <Paint color={arc.color} style="fill" />
                        </Path>
                    ))}

                    {/* Laser Needle (Static relative to screen, user rotates ring) 
                        Wait, typically needle rotates OR ring rotates. 
                        Prompt says "User rotates the ring". So needle should be static at top (12 o clock) or 'Now'.
                        Let's keep needle static at top for clock metaphor.
                    */}
                </Group>

                {/* Static Needle Overlay */}
                <Path
                    path={`M ${CENTER.x} ${CENTER.y - R_SECS + 10} L ${CENTER.x} ${CENTER.y - R_HOURS - 20}`}
                    style="stroke" strokeWidth={3} color="#FF003C"
                >
                    <BlurMask blur={2} style="normal" />
                </Path>
            </Canvas>
        </GestureDetector>
    );
};
