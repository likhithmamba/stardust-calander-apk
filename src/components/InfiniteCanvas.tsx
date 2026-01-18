import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, StatusBar, Dimensions } from 'react-native';
import { Svg, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useChronosStore } from '../store';
import { GravityNode } from './GravityNode';
import { Plus } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// Background Pattern
const VoidBackground = () => (
    <View style={StyleSheet.absoluteFill}>
        <Svg height="100%" width="100%">
            <Defs>
                <RadialGradient
                    id="grad"
                    cx="50%"
                    cy="50%"
                    rx="60%" // Tighter gradient for that central glow
                    ry="60%"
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

export const InfiniteCanvas = () => {
    const nodes = useChronosStore((state) => state.nodes);
    const addNode = useChronosStore((state) => state.addNode);

    const handleAddNode = () => {
        // Spawn slightly offset from center to avoid perfect overlap if multiple added
        const offset = (Math.random() - 0.5) * 40;
        addNode(width / 2 - 70 + offset, height / 2 - 45 + offset);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#050508" translucent />

            <VoidBackground />

            {/* Black Hole Zone */}
            <View style={styles.blackHoleContainer}>
                <View style={styles.blackHoleAccretion} />
                <View style={styles.blackHoleCore} />
                <Text style={styles.blackHoleText}>TERMINAL</Text>
            </View>

            {/* Nodes Layer - Rendered above background, below UI */}
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                {nodes.map((node) => (
                    <GravityNode key={node.id} node={node} />
                ))}
            </View>

            {/* Add Button */}
            <TouchableOpacity style={styles.fab} onPress={handleAddNode} activeOpacity={0.8}>
                <View style={styles.fabGlow} />
                <Plus color="#000" size={32} strokeWidth={3.5} />
            </TouchableOpacity>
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
        bottom: 40,
        left: width / 2 - 75,
        width: 150,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        // zIndex: 0, // Behind nodes visibly? No, nodes need to be dragged over it.
        // But visually it's on the "floor"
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
        borderColor: 'rgba(255, 0, 60, 0.3)', // Redshift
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
    fab: {
        position: 'absolute',
        bottom: 50,
        right: 30,
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#00F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 15,
        shadowColor: '#00F0FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 20,
        zIndex: 1000,
    },
    fabGlow: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(0, 240, 255, 0.2)',
        zIndex: -1,
    }
});
