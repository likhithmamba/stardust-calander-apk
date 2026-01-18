import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, withTiming, withRepeat, Easing, cancelAnimation, withSequence } from 'react-native-reanimated';
import { useChronosStore, Entity } from '../store/ChronosStore';
import { useChronosRuntime } from '../logic/ChronosRuntime';
import { GESTURE_CONFIG, RESISTANCE_RULES } from '../logic/InteractionConfig';

const { width, height } = Dimensions.get('window');
const CENTER = { x: width / 2, y: height / 2 };

interface MatterNodeProps {
    entity: Entity;
}

export const MatterNode: React.FC<MatterNodeProps> = ({ entity }) => {
    const { trackInteraction, resistanceMultiplier } = useChronosRuntime();

    // Shared Values for position
    const thetaOffset = useSharedValue(Math.random() * Math.PI * 2);
    const orbitRadius = useSharedValue(entity.orbitRadius * (width / 2));

    // Drag offsets
    const dragX = useSharedValue(0);
    const dragY = useSharedValue(0);
    const isDragging = useSharedValue(false);
    const scale = useSharedValue(0);

    const updateEntityPosition = useChronosStore(state => state.updateEntityPosition);
    const removeEntity = useChronosStore(state => state.removeEntity);
    const scheduleMatter = useChronosStore(state => state.scheduleMatter);

    useEffect(() => {
        // Entrance
        scale.value = withSpring(1);

        // Orbit
        const duration = 20000 + entity.mass * 2000;
        thetaOffset.value = withRepeat(
            withTiming(thetaOffset.value + Math.PI * 2, { duration, easing: Easing.linear }),
            -1
        );
        return () => cancelAnimation(thetaOffset);
    }, []);

    // 1. Long Press: "This matters"
    const longPress = Gesture.LongPress()
        .minDuration(GESTURE_CONFIG.LONG_PRESS_MS)
        .onStart(() => {
            runOnJS(trackInteraction)('GESTURE_LONG_PRESS');
            // Heartbeat Pulse
            scale.value = withSequence(withSpring(1.3), withSpring(1.1));
        });

    // 2. Pan: Movement with Resistance + Meaning
    const pan = Gesture.Pan()
        .onBegin(() => {
            isDragging.value = true;
            scale.value = withSpring(1.2);
            runOnJS(trackInteraction)('GESTURE_START');
        })
        .onUpdate((e) => {
            // APPLY TIME RESISTANCE
            // If day is overloaded (resistanceMultiplier < 1), the node feels heavier.
            dragX.value = e.translationX * resistanceMultiplier;
            dragY.value = e.translationY * resistanceMultiplier;
        })
        .onEnd((e) => {
            isDragging.value = false;
            scale.value = withSpring(1);

            // ANALYZE INTENT
            const speed = Math.sqrt(e.velocityX ** 2 + e.velocityY ** 2);
            const isFast = speed > GESTURE_CONFIG.FAST_DRAG_VELOCITY;

            if (isFast) {
                runOnJS(trackInteraction)('GESTURE_FAST_DRAG'); // "Move, don't think"
            } else {
                runOnJS(trackInteraction)('GESTURE_SLOW_DRAG'); // "Reconsider"
            }

            // Drop Logic
            const currentBaseR = orbitRadius.value;
            const currentBaseTheta = thetaOffset.value;
            const baseX = CENTER.x + currentBaseR * Math.cos(currentBaseTheta);
            const baseY = CENTER.y + currentBaseR * Math.sin(currentBaseTheta);

            const finalX = baseX + dragX.value;
            const finalY = baseY + dragY.value;

            const distToCenter = Math.sqrt(
                Math.pow(finalX - CENTER.x, 2) +
                Math.pow(finalY - CENTER.y, 2)
            );

            // Schedule Zone
            if (distToCenter < 120) {
                runOnJS(trackInteraction)('DROP_SUCCESS');
                runOnJS(scheduleMatter)(entity.id);
            }
            // Delete Zone
            else if (finalY > height - 100) {
                runOnJS(trackInteraction)('DROP_DELETE');
                runOnJS(removeEntity)(entity.id);
            }
            else {
                // Return to orbit
                dragX.value = withSpring(0);
                dragY.value = withSpring(0);
                runOnJS(trackInteraction)('DROP_CANCEL');
            }
        });

    // Compose: LongPress can happen, but Pan overrides it if movement starts? 
    // Actually Simultaneous is fine. If you hold and don't move -> LongPress.
    // If you move -> Pan takes over translation.
    const gesture = Gesture.Simultaneous(longPress, pan);

    const animatedStyle = useAnimatedStyle(() => {
        const r = orbitRadius.value;
        const theta = thetaOffset.value;
        const x = CENTER.x + r * Math.cos(theta) - 30;
        const y = CENTER.y + r * Math.sin(theta) - 30;

        return {
            transform: [
                { translateX: isDragging.value ? x + dragX.value : x },
                { translateY: isDragging.value ? y + dragY.value : y },
                { scale: scale.value }
            ]
        };
    });

    const color = entity.data.tag === 'Work' ? '#00F0FF' : '#FF003C';

    return (
        <GestureDetector gesture={gesture}>
            <Animated.View style={[styles.bubble, animatedStyle]}>
                <View style={[styles.dot, { backgroundColor: color, shadowColor: color }]} />
                <Text style={styles.label}>{entity.data.title}</Text>
            </Animated.View>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    bubble: {
        position: 'absolute',
        top: 0, left: 0,
        width: 60, height: 60,
        justifyContent: 'center', alignItems: 'center',
    },
    dot: {
        width: 20, height: 20,
        borderRadius: 10,
        marginBottom: 5,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 5
    },
    label: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 10,
        fontFamily: 'monospace',
        textAlign: 'center',
        width: 80,
        textShadowColor: 'black',
        textShadowRadius: 2
    }
});
