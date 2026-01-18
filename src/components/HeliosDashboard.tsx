import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, interpolate, Extrapolate, runOnJS } from 'react-native-reanimated';
import { NebulaShader } from './Background/NebulaShader';
import { ParticleField } from './fx/ParticleField';
import { HeliosRing } from './HeliosRing';
import { MatterNode } from './MatterNode';
import { FishEyeList } from '../layout/FishEyeList';
import { StatusBar } from 'expo-status-bar';
import { useChronosStore } from '../store/ChronosStore';
import { useChronosRuntime } from '../logic/ChronosRuntime';
import { Plus, List, Circle as CircleIcon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

type ViewMode = 'RING' | 'LIST';

export const HeliosDashboard = () => {
    const [mode, setMode] = useState<ViewMode>('RING');
    const { trackInteraction } = useChronosRuntime();
    const entities = useChronosStore(state => state.entities);
    const addEntity = useChronosStore(state => state.addEntity);

    // Animation driver for mode switch (0 = RING, 1 = LIST)
    const modeAnim = useSharedValue(0);

    React.useEffect(() => {
        if (entities.length === 0) {
            addEntity('ENERGY', { title: 'Deep Work', tag: 'Work', duration: 120, urgency: 8 });
            addEntity('MATTER', { title: 'Review PRs', tag: 'Work', duration: 30, urgency: 5 });
            addEntity('MATTER', { title: 'Health Check', tag: 'Health', duration: 45, urgency: 2 });
        }
    }, []);

    React.useEffect(() => {
        modeAnim.value = withSpring(mode === 'LIST' ? 1 : 0);
    }, [mode]);

    const handleAdd = () => {
        trackInteraction('FAB_PRESS');
        addEntity('MATTER', {
            title: `Task ${Math.floor(Math.random() * 100)}`,
            tag: Math.random() > 0.5 ? 'Work' : 'Personal',
            duration: 30,
            urgency: Math.random() * 10
        });
    };

    const toggleMode = () => {
        const newMode = mode === 'RING' ? 'LIST' : 'RING';
        setMode(newMode);
        trackInteraction('MODE_SWITCH', { mode: newMode });
    };

    const matterNodes = entities.filter(e => e.type === 'MATTER');

    // Ring Opacity/Transform
    const ringStyle = useAnimatedStyle(() => ({
        opacity: interpolate(modeAnim.value, [0, 1], [1, 0], Extrapolate.CLAMP),
        transform: [
            { scale: interpolate(modeAnim.value, [0, 1], [1, 0.5], Extrapolate.CLAMP) },
            { translateY: interpolate(modeAnim.value, [0, 1], [0, -height], Extrapolate.CLAMP) }
        ]
    }));

    // List Opacity/Transform
    const listStyle = useAnimatedStyle(() => ({
        opacity: interpolate(modeAnim.value, [0, 1], [0, 1], Extrapolate.CLAMP),
        transform: [
            { translateY: interpolate(modeAnim.value, [0, 1], [height, 0], Extrapolate.CLAMP) }
        ],
        zIndex: modeAnim.value > 0.5 ? 10 : 0
    }));

    // Swipe Up Gesture to Open List
    const swipeGest = Gesture.Pan()
        .activeOffsetY([-20, 20]) // vertical only
        .onEnd((e) => {
            if (e.velocityY < -500 && mode === 'RING') {
                // Swipe Up
                runOnJS(setMode)('LIST');
                runOnJS(trackInteraction)('SWIPE_UP_WARP');
            } else if (e.velocityY > 500 && mode === 'LIST') {
                // Swipe Down
                runOnJS(setMode)('RING');
                runOnJS(trackInteraction)('SWIPE_DOWN_BACK');
            }
        });

    return (
        <GestureDetector gesture={swipeGest}>
            <View style={styles.container}>
                <StatusBar style="light" />

                {/* Layer 1: Living Void (Always visible) */}
                <NebulaShader />
                <ParticleField />

                {/* Layer 2: Ring View */}
                <Animated.View style={[StyleSheet.absoluteFill, ringStyle]} pointerEvents={mode === 'RING' ? 'auto' : 'none'}>
                    <View style={styles.ringContainer}>
                        <HeliosRing />
                    </View>
                    {/* Floating Matter */}
                    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                        {matterNodes.map(node => (
                            <MatterNode key={node.id} entity={node} />
                        ))}
                    </View>

                    {/* HUD */}
                    <View style={styles.centerHud} pointerEvents="none">
                        <Text style={styles.timeDisplay}>14:30</Text>
                        <Text style={styles.bpm}>FLUX: {entities.length}</Text>
                        <Text style={styles.hint}>SWIPE UP TO WARP</Text>
                    </View>
                </Animated.View>

                {/* Layer 3: Fish Eye List View */}
                <Animated.View style={[StyleSheet.absoluteFill, listStyle]} pointerEvents={mode === 'LIST' ? 'auto' : 'none'}>
                    <View style={styles.listHeader}>
                        <Text style={styles.appTitle}>TIME WARP LOG</Text>
                    </View>
                    <FishEyeList />
                </Animated.View>


                {/* Layer 5: Controls */}
                <View style={styles.controls}>
                    {/* Mode Switcher */}
                    <TouchableOpacity onPress={toggleMode} style={styles.modeBtn}>
                        {mode === 'RING' ? <List color="#00F0FF" /> : <CircleIcon color="#00F0FF" />}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleAdd} style={styles.fab}>
                        <Plus color="#000" size={32} />
                    </TouchableOpacity>
                </View>
            </View>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    ringContainer: { flex: 1 },
    centerHud: {
        position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
        justifyContent: 'center', alignItems: 'center',
    },
    timeDisplay: {
        color: '#FFF', fontSize: 42, fontWeight: 'bold', fontFamily: 'monospace',
        textShadowColor: 'rgba(0, 240, 255, 0.5)', textShadowRadius: 20,
    },
    bpm: { color: 'rgba(255,255,255,0.5)', marginTop: 5, fontFamily: 'monospace', fontSize: 10 },
    hint: { color: 'rgba(255,255,255,0.3)', marginTop: 20, fontFamily: 'monospace', fontSize: 10, letterSpacing: 2 },

    listHeader: {
        paddingTop: 60, paddingBottom: 20, alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)'
    },
    appTitle: {
        color: 'rgba(255,255,255,0.6)', fontFamily: 'monospace', letterSpacing: 4, fontSize: 14,
    },

    controls: {
        position: 'absolute', bottom: 40, left: 20, right: 20,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
    },
    fab: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: '#00F0FF',
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#00F0FF', shadowOpacity: 0.6, shadowRadius: 20, elevation: 10
    },
    modeBtn: {
        width: 50, height: 50, borderRadius: 25,
        backgroundColor: 'rgba(20,20,30,0.8)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(0,240,255,0.3)'
    }
});
