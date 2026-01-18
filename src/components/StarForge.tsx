import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Modal, Text, TextInput, Switch, Keyboard } from 'react-native';
import { Plus, X, Calendar, Sparkles } from 'lucide-react-native';
import { useChronosStore } from '../store';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

export const StarForge = () => {
    const [visible, setVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [isEvent, setIsEvent] = useState(false);
    const [startTime, setStartTime] = useState('09:00');
    const [duration, setDuration] = useState('60'); // minutes

    const addTask = useChronosStore((state) => state.addTask);
    const addEvent = useChronosStore((state) => state.addEvent);

    const handleCreate = () => {
        if (!title.trim()) return;

        if (isEvent) {
            // Simple string parsing for demo - in prod use a DateTimePicker
            const now = new Date();
            const [hours, minutes] = startTime.split(':').map(Number);
            const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours || 9, minutes || 0);
            const end = new Date(start.getTime() + parseInt(duration) * 60000);

            addEvent(title, start.toISOString(), end.toISOString());
        } else {
            addTask(title, 'low');
        }

        // Reset
        setTitle('');
        setVisible(false);
        Keyboard.dismiss();
    };

    return (
        <>
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setVisible(true)}
                activeOpacity={0.8}
            >
                <View style={styles.fabGlow} />
                <Plus color="#000" size={32} strokeWidth={3.5} />
            </TouchableOpacity>

            <Modal
                transparent
                visible={visible}
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <View style={styles.overlay}>
                    <View style={styles.forgeContainer}>
                        <View style={styles.header}>
                            <Text style={styles.title}>STAR FORGE</Text>
                            <TouchableOpacity onPress={() => setVisible(false)}>
                                <X color="#FFF" size={24} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modeSwitch}>
                            <TouchableOpacity
                                style={[styles.modeBtn, !isEvent && styles.activeMode]}
                                onPress={() => setIsEvent(false)}
                            >
                                <Sparkles size={16} color={!isEvent ? '#000' : '#FFF'} />
                                <Text style={[styles.modeText, !isEvent && styles.activeText]}>TASK</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modeBtn, isEvent && styles.activeMode]}
                                onPress={() => setIsEvent(true)}
                            >
                                <Calendar size={16} color={isEvent ? '#000' : '#FFF'} />
                                <Text style={[styles.modeText, isEvent && styles.activeText]}>EVENT</Text>
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder={isEvent ? "Meeting Title..." : "Task Name..."}
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            value={title}
                            onChangeText={setTitle}
                            autoFocus
                        />

                        {isEvent && (
                            <View style={styles.timeRow}>
                                <View style={{ flex: 1, marginRight: 10 }}>
                                    <Text style={styles.label}>START (HH:MM)</Text>
                                    <TextInput
                                        style={styles.timeInput}
                                        value={startTime}
                                        onChangeText={setStartTime}
                                        keyboardType="numbers-and-punctuation"
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.label}>DURATION (MIN)</Text>
                                    <TextInput
                                        style={styles.timeInput}
                                        value={duration}
                                        onChangeText={setDuration}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                        )}

                        <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
                            <Text style={styles.createBtnText}>MATERIALIZE</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        bottom: 40, // Centered in TabBar usually
        alignSelf: 'center',
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#00F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
        zIndex: 2000,
        transform: [{ translateY: -20 }] // Pop out from bottom bar
    },
    fabGlow: {
        position: 'absolute',
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(0, 240, 255, 0.3)',
        zIndex: -1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(5, 5, 8, 0.9)',
        justifyContent: 'center',
        padding: 20,
    },
    forgeContainer: {
        backgroundColor: '#1E1E24',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: '#00F0FF',
        shadowColor: '#00F0FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        color: '#00F0FF',
        fontFamily: 'monospace',
        fontSize: 18,
        letterSpacing: 2,
        fontWeight: 'bold',
    },
    input: {
        backgroundColor: '#0A0A0F',
        borderRadius: 10,
        padding: 15,
        color: '#FFF',
        fontSize: 16,
        fontFamily: 'monospace',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modeSwitch: {
        flexDirection: 'row',
        marginBottom: 20,
        backgroundColor: '#0A0A0F',
        borderRadius: 10,
        padding: 4,
    },
    modeBtn: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        gap: 8,
    },
    activeMode: {
        backgroundColor: '#00F0FF',
    },
    modeText: {
        color: '#888',
        fontWeight: 'bold',
        fontSize: 12,
        fontFamily: 'monospace',
    },
    activeText: {
        color: '#000',
    },
    createBtn: {
        backgroundColor: '#00F0FF',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    createBtnText: {
        color: '#000',
        fontWeight: 'bold',
        fontFamily: 'monospace',
        fontSize: 16,
    },
    timeRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    label: {
        color: '#666',
        fontSize: 10,
        marginBottom: 5,
        fontWeight: 'bold',
    },
    timeInput: {
        backgroundColor: '#0A0A0F',
        padding: 12,
        borderRadius: 8,
        color: '#FFF',
        fontFamily: 'monospace',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    }
});
