import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { Svg, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useChronosStore } from '../store';
import { GravityNode } from './GravityNode';

const { width, height } = Dimensions.get('window');

const VoidBackground = () => (
    <View style={StyleSheet.absoluteFill}>
        <Svg height="100%" width="100%">
            <Defs>
                <RadialGradient
                    id="grad"
                    cx="50%"
                    cy="50%"
                    rx="70%"
                    ry="70%"
                    fx="50%"
                    fy="50%"
                    gradientUnits="userSpaceOnUse"
                >
                    <Stop offset="0" stopColor="#1a1c2e" stopOpacity="1" />
                    <Stop offset="1" stopColor="#050508" stopOpacity="1" />
                </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#grad)" />
        </Svg>
    </View>
);

export const VoidView = () => {
    const tasks = useChronosStore((state) => state.tasks);

    return (
        <View style={styles.container}>
            <VoidBackground />

            {/* Black Hole Zone */}
            <View style={styles.blackHoleContainer}>
                <View style={styles.blackHoleAccretion} />
                <View style={styles.blackHoleCore} />
                <Text style={styles.blackHoleText}>TERMINAL</Text>
            </View>

            {/* Nodes Layer */}
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                {tasks.map((task) => (
                    <GravityNode key={task.id} task={task} />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050508',
    },
    blackHoleContainer: {
        position: 'absolute',
        bottom: 120, // Adjusted for Tab Bar clearance
        left: width / 2 - 75,
        width: 150,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.8,
    },
    blackHoleCore: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#000',
        zIndex: 2,
    },
    blackHoleAccretion: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: 'rgba(255, 0, 60, 0.3)',
        backgroundColor: 'rgba(255, 0, 0, 0.05)',
        zIndex: 1,
    },
    blackHoleText: {
        position: 'absolute',
        bottom: -20,
        color: '#FF003C',
        fontFamily: 'monospace',
        fontSize: 10,
        letterSpacing: 2,
        opacity: 0.6,
    },
});
