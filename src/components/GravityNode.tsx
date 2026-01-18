import React, { useEffect } from 'react';
import { StyleSheet, Text, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    Easing,
    runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { QuartzTask, useChronosStore } from '../store';

const { width, height } = Dimensions.get('window');
const DELETE_ZONE_Y = height - 120; // Slightly higher
const DELETE_ZONE_X_MIN = width / 2 - 75;
const DELETE_ZONE_X_MAX = width / 2 + 75;

interface GravityNodeProps {
    task: QuartzTask;
}

export const GravityNode: React.FC<GravityNodeProps> = ({ task }) => {
    const moveTask = useChronosStore((state) => state.moveTask);
    const deleteTask = useChronosStore((state) => state.deleteTask);

    const x = useSharedValue(task.x);
    const y = useSharedValue(task.y);
    const bobbing = useSharedValue(0);
    const isDragging = useSharedValue(false);

    useEffect(() => {
        x.value = task.x;
        y.value = task.y;
    }, [task.x, task.y]);

    useEffect(() => {
        bobbing.value = withRepeat(
            withSequence(
                withTiming(-5, { duration: 2000 + Math.random() * 500, easing: Easing.inOut(Easing.sin) }),
                withTiming(5, { duration: 2000 + Math.random() * 500, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
        );
    }, []);

    const contextX = useSharedValue(0);
    const contextY = useSharedValue(0);

    const pan = Gesture.Pan()
        .onStart(() => {
            contextX.value = x.value;
            contextY.value = y.value;
            isDragging.value = true;
        })
        .onUpdate((event) => {
            x.value = contextX.value + event.translationX;
            y.value = contextY.value + event.translationY;
        })
        .onEnd(() => {
            const finalX = x.value;
            const finalY = y.value;

            if (finalY > DELETE_ZONE_Y && finalX > DELETE_ZONE_X_MIN && finalX < DELETE_ZONE_X_MAX) {
                runOnJS(deleteTask)(task.id);
            } else {
                runOnJS(moveTask)(task.id, finalX, finalY);
            }
        })
        .onFinalize(() => {
            isDragging.value = false;
        });

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateX: x.value },
                { translateY: y.value + (isDragging.value ? 0 : bobbing.value) },
                { scale: isDragging.value ? 1.1 : 1 },
            ],
            zIndex: isDragging.value ? 100 : 1,
            // Urgent Glitch Effect: simple pulsing opacity if high priority
            opacity: task.priority === 'high'
                ? withRepeat(withTiming(0.8, { duration: 100 }), -1, true)
                : 1
        };
    });

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[
                styles.node,
                {
                    borderColor: task.color,
                    shadowColor: task.color,
                    backgroundColor: 'rgba(20, 20, 25, 0.85)'
                },
                animatedStyle
            ]}>
                <Text style={[styles.text, { color: task.color }]}>
                    {task.title}
                </Text>
            </Animated.View>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    node: {
        position: 'absolute',
        width: 140,
        minHeight: 80,
        borderWidth: 1.5,
        borderRadius: 12,
        padding: 12,
        justifyContent: 'center',
        alignItems: 'center',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 10,
    },
    text: {
        fontFamily: 'monospace',
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.8)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
    }
});
