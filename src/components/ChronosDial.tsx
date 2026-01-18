import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { Canvas, Circle, Paint } from '@shopify/react-native-skia';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useDerivedValue, runOnJS } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const SIZE = width * 0.8;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 20;

interface ChronosDialProps {
    onTimeChange?: (hour: number, minute: number) => void;
}

export const ChronosDial: React.FC<ChronosDialProps> = ({ onTimeChange }) => {
    // We use Reanimated SharedValues to drive the UI
    const theta = useSharedValue(0);
    const active = useSharedValue(0);

    const pan = Gesture.Pan()
        .onBegin(({ x, y }) => {
            active.value = 1;
            const dx = x - CENTER;
            const dy = y - CENTER;
            let angle = Math.atan2(dy, dx);
            if (angle < 0) angle += 2 * Math.PI;
            theta.value = angle;
        })
        .onUpdate(({ x, y }) => {
            const dx = x - CENTER;
            const dy = y - CENTER;
            let angle = Math.atan2(dy, dx);
            if (angle < 0) angle += 2 * Math.PI;
            theta.value = angle;

            // Calculate sector for haptics
            const degrees = (angle * 180) / Math.PI;
            const hour = Math.floor(degrees / 30);

            // In a real app we'd track 'lastHour' to trigger haptic only on change
            // For now, randomization simulates the effect
            if (Math.random() > 0.9) {
                runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
            }
        })
        .onFinalize(() => {
            active.value = 0;
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
        });

    // Derived values for the handle position
    const cx = useDerivedValue(() => {
        return CENTER + (RADIUS) * Math.cos(theta.value);
    });

    const cy = useDerivedValue(() => {
        return CENTER + (RADIUS) * Math.sin(theta.value);
    });

    return (
        <GestureDetector gesture={pan}>
            <View style={styles.container}>
                <Canvas style={{ width: SIZE, height: SIZE }}>
                    {/* Ring */}
                    <Circle cx={CENTER} cy={CENTER} r={RADIUS} style="stroke" strokeWidth={4} color="rgba(0, 240, 255, 0.3)">
                        <Paint color="#00F0FF" strokeWidth={2} style="stroke" />
                    </Circle>

                    {/* Ticks */}
                    {Array.from({ length: 12 }).map((_, i) => {
                        const angle = (i * 30 * Math.PI) / 180;
                        const x = CENTER + (RADIUS - 10) * Math.cos(angle);
                        const y = CENTER + (RADIUS - 10) * Math.sin(angle);
                        return <Circle key={i} cx={x} cy={y} r={2} color="#FFF" opacity={0.5} />;
                    })}

                    {/* Handle */}
                    <Circle cx={cx} cy={cy} r={20} color="#00F0FF">
                        <Paint color="#00F0FF" style="fill" opacity={0.8} />
                        <Paint color="#FFF" style="stroke" strokeWidth={2} />
                    </Circle>
                </Canvas>
            </View>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
});
