import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useChronosStore } from '../store/ChronosStore';
import * as Haptics from 'expo-haptics';
import { FEEDBACK_PATTERNS, RESISTANCE_RULES } from './InteractionConfig';
import Animated, { useSharedValue, withSequence, withTiming, withSpring, useAnimatedStyle, runOnJS } from 'react-native-reanimated';

interface ChronosContextType {
    trackInteraction: (type: string, metadata?: any) => void;
    resistanceMultiplier: number; // Derived from rules
}

const ChronosContext = createContext<ChronosContextType | null>(null);

export const useChronosRuntime = () => {
    const context = useContext(ChronosContext);
    if (!context) throw new Error("useChronosRuntime must be used within <ChronosRuntime>");
    return context;
};

export const ChronosRuntime = ({ children }: { children: React.ReactNode }) => {
    const stressLevel = useChronosStore(state => state.viewState.stressLevel);
    const dailyStress = useChronosStore(state => state.viewState.dailyStress);
    // We could persist a flag for "hasTriggeredOverloadToday", but for now perform a simple check
    // In a real app we'd reset this flag at midnight.

    // UI State for "Voice of Chronos"
    const messageOpacity = useSharedValue(0);
    const messageY = useSharedValue(-50);
    const [messageText, setMessageText] = React.useState("");

    // Calculate generic resistance based on stress
    // If stress > threshold, multiplier < 1 (slower, heavier)
    const resistanceMultiplier = stressLevel > RESISTANCE_RULES.STRESS_THRESHOLD
        ? RESISTANCE_RULES.HIGH_FRICTION_MULTIPLIER
        : RESISTANCE_RULES.NORMAL_FRICTION;

    const showMessage = (text: string) => {
        setMessageText(text);
        messageY.value = -50;
        messageOpacity.value = 1;
        messageY.value = withSequence(
            withSpring(50, { damping: 12 }),
            withTiming(50, { duration: 2000 }),
            withTiming(-50, { duration: 500 })
        );
    };

    const trackInteraction = useCallback((type: string, metadata?: any) => {
        // Telemetry / Logging could go here

        // Immediate Feedback
        if (type === 'GESTURE_START') {
            // Subtle tick
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        else if (type === 'GESTURE_LONG_PRESS') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        else if (type === 'DROP_SUCCESS') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        else if (type === 'DROP_CANCEL') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    }, []);

    // Daily Reaction Logic
    useEffect(() => {
        // Example check: If stress level suddenly spikes or exceeds a new high
        if (stressLevel > RESISTANCE_RULES.STRESS_THRESHOLD) {
            // Check if we warned them recently? 
            // For this task, we just trigger it once per session or simple React effect
            // Ideally we check a 'hasWarned' ref

            // Simplification: Trigger on mount if already high, or when it crosses?
            // Let's assume this effect runs when stressLevel changes.

            // We'll use a local ref to ensure we don't spam.
        }
    }, [stressLevel]);

    const hasWarnedRef = React.useRef(false);
    useEffect(() => {
        if (!hasWarnedRef.current && stressLevel > RESISTANCE_RULES.STRESS_THRESHOLD) {
            hasWarnedRef.current = true;
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            showMessage("This day is getting heavy.");
        }
    }, [stressLevel]);


    const msgStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: messageY.value }],
        opacity: messageOpacity.value
    }));

    return (
        <ChronosContext.Provider value={{ trackInteraction, resistanceMultiplier }}>
            <View style={{ flex: 1 }}>
                {children}

                {/* Voice of Chronos Overlay */}
                <Animated.View style={[styles.messageOverlay, msgStyle]} pointerEvents="none">
                    <Text style={styles.messageText}>{messageText}</Text>
                </Animated.View>
            </View>
        </ChronosContext.Provider>
    );
};

const styles = StyleSheet.create({
    messageOverlay: {
        position: 'absolute',
        top: 0,
        left: 0, right: 0,
        alignItems: 'center',
        zIndex: 9999,
    },
    messageText: {
        color: '#00F0FF',
        fontFamily: 'monospace',
        fontSize: 12,
        backgroundColor: 'rgba(0,0,0,0.8)',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(0, 240, 255, 0.3)',
        letterSpacing: 1
    }
});
