import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useFlagshipStore } from '../store';
import { SmartNode } from './SmartNode';
import { ChronosDial } from './ChronosDial';
import { calculateProgress } from '../logic/gamification';
import { Svg, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Plus, Grid, Hexagon, Calendar as CalendarIcon } from 'lucide-react-native';
import { startOfDay, addHours } from 'date-fns';

const { width, height } = Dimensions.get('window');

// Background
const DashboardBackground = () => (
    <View style={StyleSheet.absoluteFill}>
        <Svg height="100%" width="100%">
            <Defs>
                <RadialGradient id="grad" cx="50%" cy="50%" rx="80%" ry="80%">
                    <Stop offset="0" stopColor="#1a1c2e" stopOpacity="1" />
                    <Stop offset="1" stopColor="#050508" stopOpacity="1" />
                </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#grad)" />
            {/* Grid Lines for style */}
            <Rect x="0" y="0" width="100%" height="100%" fill="none" stroke="rgba(0,240,255,0.03)" strokeWidth="1" strokeDasharray="20, 20" />
        </Svg>
    </View>
);

export const Dashboard = () => {
    const user = useFlagshipStore(state => state.user);
    const nodes = useFlagshipStore(state => state.nodes);
    const addNode = useFlagshipStore(state => state.addNode);

    const [viewMode, setViewMode] = useState<'VOID' | 'GRID'>('VOID');

    // HUD Stats
    const progress = calculateProgress(user.xp);

    return (
        <View style={styles.container}>
            <DashboardBackground />

            {/* HUD / Header */}
            <View style={styles.hud}>
                <View style={styles.avatar}>
                    <Text style={styles.levelText}>{user.level}</Text>
                </View>
                <View style={styles.stats}>
                    <Text style={styles.roleText}>{user.class}</Text>
                    <View style={styles.xpBarBg}>
                        <View style={[styles.xpBarFill, { width: `${progress * 100}%` }]} />
                    </View>
                    <Text style={styles.xpText}>{user.xp} XP</Text>
                </View>
                <View style={styles.streak}>
                    <Text style={styles.fireText}>🔥 {user.streak}</Text>
                </View>
            </View>

            {/* Content Area */}
            <View style={styles.content}>
                {viewMode === 'GRID' && (
                    <View style={styles.gridBackground}>
                        {Array.from({ length: 14 }).map((_, i) => (
                            <View key={i} style={styles.gridLine}>
                                <Text style={styles.timeLabel}>{i + 8}:00</Text>
                                <View style={styles.line} />
                            </View>
                        ))}
                    </View>
                )}

                {/* Render ALL Nodes (SmartNode handles its own positioning/mode) */}
                {nodes.map(node => (
                    <SmartNode key={node.id} node={node} />
                ))}
            </View>

            {/* Controls */}
            <View style={styles.controls}>
                <TouchableOpacity onPress={() => setViewMode(viewMode === 'VOID' ? 'GRID' : 'VOID')} style={styles.modeBtn}>
                    {viewMode === 'VOID' ? <Grid color="#FFF" /> : <Hexagon color="#FFF" />}
                    <Text style={styles.btnText}>{viewMode === 'VOID' ? 'TO GRID' : 'TO VOID'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => addNode('New Task', 'Work', viewMode)}
                >
                    <Plus color="#000" size={32} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050508' },
    hud: {
        flexDirection: 'row',
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
        alignItems: 'center',
        zIndex: 10,
    },
    avatar: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: '#00F0FF',
        justifyContent: 'center', alignItems: 'center',
        marginRight: 15,
        borderWidth: 2, borderColor: '#FFF'
    },
    levelText: { fontWeight: 'bold', fontSize: 18 },
    stats: { flex: 1 },
    roleText: { color: '#00F0FF', fontFamily: 'monospace', fontSize: 12, marginBottom: 4 },
    xpBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' },
    xpBarFill: { height: 100, backgroundColor: '#00F0FF' },
    xpText: { color: '#666', fontSize: 10, marginTop: 4, fontFamily: 'monospace' },
    streak: { width: 50, alignItems: 'center' },
    fireText: { fontSize: 16 },

    content: { flex: 1, overflow: 'hidden' },
    gridBackground: {
        ...StyleSheet.absoluteFillObject,
        paddingTop: 20,
    },
    gridLine: {
        height: 80,
        borderTopWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        flexDirection: 'row',
        paddingLeft: 10
    },
    timeLabel: { color: '#666', fontSize: 10, fontFamily: 'monospace', width: 40 },
    line: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', flex: 1, alignSelf: 'flex-start' },

    controls: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    modeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 20, 30, 0.9)',
        padding: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)'
    },
    btnText: { color: '#FFF', marginLeft: 8, fontFamily: 'monospace', fontWeight: 'bold' },
    fab: {
        width: 60, height: 60, borderRadius: 30, backgroundColor: '#00F0FF',
        justifyContent: 'center', alignItems: 'center',
        shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 10, elevation: 10
    }
});
