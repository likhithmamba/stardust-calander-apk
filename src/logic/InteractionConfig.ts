import * as Haptics from 'expo-haptics';

export const GESTURE_CONFIG = {
    LONG_PRESS_MS: 400,
    FAST_DRAG_VELOCITY: 1200, // px/sec
    SLOW_DRAG_VELOCITY: 100,
    ZOOM_THRESHOLD: 1.5,
};

export const RESISTANCE_RULES = {
    // If stress > threshold, drag friction increases
    STRESS_THRESHOLD: 25,
    HIGH_FRICTION_MULTIPLIER: 0.6, // Movement is 60% effective
    NORMAL_FRICTION: 1,

    // Day Overload
    DAY_OVERLOAD_LIMIT: 8 * 60, // 8 Hours
};

// Emotional Mapping for Gestures
export const GESTURE_MEANING = {
    LONG_PRESS: "This matters",
    FAST_DRAG: "Move, don't think",
    SLOW_DRAG: "Reconsider placement",
    PINCH_OUT: "Zoom into focus",
    PINCH_IN: "Step back",
};

export const FEEDBACK_PATTERNS = {
    SUCCESS: Haptics.NotificationFeedbackType.Success,
    ERROR: Haptics.NotificationFeedbackType.Error,
    WARNING: Haptics.NotificationFeedbackType.Warning,
    IMPACT_LIGHT: Haptics.ImpactFeedbackStyle.Light,
    IMPACT_MEDIUM: Haptics.ImpactFeedbackStyle.Medium,
    IMPACT_HEAVY: Haptics.ImpactFeedbackStyle.Heavy,

    // Custom patterns (simulated by sequence)
    DAILY_OVERLOAD: 'DAILY_OVERLOAD', // Special case handling
};
