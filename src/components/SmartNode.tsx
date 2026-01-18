import React, { useEffect } from 'react';
import { StyleSheet, Text, Dimensions, View } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withTiming,
    withRepeat,
    withSequence,
    Easing,
    runOnJS,
    interpolateColor
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useFlagshipStore, SmartNode as SmartNodeType } from '../store';
import { calculateAttraction } from '../logic/physics';
import * as Haptics from 'expo-haptics';
import { differenceInMinutes, parseISO, startOfDay } from 'date-fns';

const { width, height } = Dimensions.get('window');
const HOUR_HEIGHT = 80;
const START_OFFSET = 20;

interface SmartNodeProps {
    node: SmartNodeType;
}

export const SmartNode: React.FC<SmartNodeProps> = ({ node }) => {
    const moveNode = useFlagshipStore((state) => state.moveNode);
    const completeNode = useFlagshipStore((state) => state.completeNode);

    // Shared Values for Position
    const x = useSharedValue(node.physics.x);
    const y = useSharedValue(node.physics.y);
    const scale = useSharedValue(1);
    const isDragging = useSharedValue(false);

    // Grid Position Calculation
    const getGridPosition = () => {
        if (node.mode === 'GRID' && node.schedule.startTime) {
            const start = parseISO(node.schedule.startTime);
            const todayStart = startOfDay(new Date());
            const minutes = differenceInMinutes(start, todayStart);
            const top = (minutes / 60) * HOUR_HEIGHT + START_OFFSET;
            return { x: 70, y: top, width: width - 90, height: (node.data.duration / 60) * HOUR_HEIGHT };
        }
        return null;
    };

    // React to Mode Changes
    useEffect(() => {
        if (node.mode === 'GRID') {
            const gridPos = getGridPosition();
            if (gridPos) {
                x.value = withSpring(gridPos.x);
                y.value = withSpring(gridPos.y);
            }
        } else {
            // Re-enter Void
            x.value = withSpring(node.physics.x);
            y.value = withSpring(node.physics.y);
        }
    }, [node.mode, node.schedule.startTime]);

    // Gravity Logic (Void Mode Only)
    useEffect(() => {
        if (node.mode === 'GRID') return;

        const interval = setInterval(() => {
            if (isDragging.value) return;

            const attraction = calculateAttraction(x.value, y.value, node.data.tag, width, height, 0.2);
            if (attraction.x !== 0 || attraction.y !== 0) {
                x.value = withTiming(x.value + attraction.x, { duration: 1000 });
                y.value = withTiming(y.value + attraction.y, { duration: 1000 });
                // Sync back to store occasionally? 
                // meaningful updates are handled on drag end, this is visual drift
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [node.mode]);


    // Gesture Handler
    const pan = Gesture.Pan()
        .enabled(node.mode === 'VOID') // Only draggable in Void
        .onStart(() => {
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
            isDragging.value = true;
            scale.value = withSpring(1.1);
        })
        .onUpdate((event) => {
            x.value = node.physics.x + event.translationX;
            y.value = node.physics.y + event.translationY;
        })
        .onEnd((event) => {
            runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
            isDragging.value = false;
            scale.value = withSpring(1);
            runOnJS(moveNode)(node.id, x.value, y.value);

            // Check for completion zone (Black Hole)
            if (y.value > height - 150) {
                runOnJS(completeNode)(node.id);
                runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
            }
        });

    const animatedStyle = useAnimatedStyle(() => {
        const gridPos = getGridPosition();

        return {
            transform: [
                { translateX: x.value },
                { translateY: y.value },
                { scale: scale.value }
            ],
            width: node.mode === 'GRID' && gridPos ? withSpring(gridPos.width) : 140,
            height: node.mode === 'GRID' && gridPos ? withSpring(gridPos.height) : 80,
            zIndex: isDragging.value ? 100 : 1,
            opacity: node.mode === 'GRID' ? 1 : 0.9
        };
    });

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[styles.node, { borderColor: getColor(node.data.tag) }, animatedStyle]}>
                <Text style={styles.title}>{node.data.title}</Text>
                <Text style={styles.tag}>{node.data.tag.toUpperCase()}</Text>
            </Animated.View>
        </GestureDetector>
    );
};

const getColor = (tag: string) => {
    switch (tag) {
        case 'Work': return '#00F0FF';
        case 'Personal': return '#F0FF00';
        case 'Health': return '#00FF41';
        default: return '#BD00FF';
    }
};

const styles = StyleSheet.create({
    node: {
        position: 'absolute',
        backgroundColor: 'rgba(20, 20, 30, 0.9)',
        borderRadius: 12,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
    },
    title: {
        color: '#FFF',
        fontFamily: 'monospace',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    tag: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        marginTop: 4,
        fontFamily: 'monospace',
    }
});
