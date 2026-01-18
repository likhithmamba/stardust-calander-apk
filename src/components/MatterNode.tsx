import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, withTiming } from 'react-native-reanimated';
import { BlurMask, Canvas, Circle, Group, Paint } from '@shopify/react-native-skia';
import { useChronosStore, Entity } from '../store/ChronosStore';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');
const CENTER = { x: width / 2, y: height / 2 };

interface MatterNodeProps {
    entity: Entity;
}

export const MatterNode: React.FC<MatterNodeProps> = ({ entity }) => {
    // Random initial position if not set (or use store orbit logic)
    // For "Void" mode, they float.
    // We map orbitRadius/theta to x/y relative to center
    const r = entity.orbitRadius * (width / 2); // Map 0-1 to screen radius
    const x = CENTER.x + r * Math.cos(entity.theta);
    const y = CENTER.y + r * Math.sin(entity.theta);

    const translateX = useSharedValue(x - 30); // Center the 60px bubble
    const translateY = useSharedValue(y - 30);
    const scale = useSharedValue(0);

    const updateEntityPosition = useChronosStore(state => state.updateEntityPosition);
    const removeEntity = useChronosStore(state => state.removeEntity);

    useEffect(() => {
        scale.value = withSpring(1);
    }, []);

    const pan = Gesture.Pan()
        .onBegin(() => {
            scale.value = withSpring(1.2);
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
        })
        .onUpdate((e) => {
            translateX.value = e.absoluteX - 30;
            translateY.value = e.absoluteY - 30;
        })
        .onFinalize((e) => {
            scale.value = withSpring(1);

            // Interaction Logic:
            // 1. Drag to Center (Ring) -> Schedule (Convert to Energy)
            // 2. Drag to Bottom -> Delete

            const distToCenter = Math.sqrt(
                Math.pow(e.absoluteX - CENTER.x, 2) +
                Math.pow(e.absoluteY - CENTER.y, 2)
            );

            if (distToCenter < 100) {
                // Schedule It! (Mock for now: just haptic and delete/convert)
                runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
                // logic to convert to energy would go here
                runOnJS(removeEntity)(entity.id);
            } else if (e.absoluteY > height - 100) {
                // Delete
                runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
                runOnJS(removeEntity)(entity.id);
            } else {
                // Update position in store (simplified)
                const newTheta = Math.atan2(e.absoluteY - CENTER.y, e.absoluteX - CENTER.x);
                const newR = distToCenter / (width / 2);
                runOnJS(updateEntityPosition)(entity.id, newR, newTheta);
            }
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value }
        ]
    }));

    // Color based on tag/urgency
    const color = entity.data.tag === 'Work' ? '#00F0FF' : '#FF003C';

    return (
        <GestureDetector gesture={pan}>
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
        width: 80
    }
});
