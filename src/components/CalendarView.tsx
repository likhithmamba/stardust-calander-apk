import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';
import { useChronosStore, QuartzEvent } from '../store';
import { startOfDay, differenceInMinutes, parseISO } from 'date-fns';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const HOUR_HEIGHT = 80;
const START_OFFSET = 20;

export const CalendarView = () => {
    const events = useChronosStore((state) => state.events);
    const [currentTime, setCurrentTime] = useState(new Date());
    const scrollViewRef = useRef<ScrollView>(null);

    // Update current time line
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    // Initial scroll to now
    useEffect(() => {
        if (scrollViewRef.current) {
            const minutes = differenceInMinutes(new Date(), startOfDay(new Date()));
            const y = (minutes / 60) * HOUR_HEIGHT;
            setTimeout(() => {
                scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 200), animated: true });
            }, 500);
        }
    }, []);

    const renderTimeSlots = () => {
        const slots = [];
        for (let i = 0; i < 24; i++) {
            slots.push(
                <View key={i} style={[styles.timeSlot, { top: i * HOUR_HEIGHT + START_OFFSET }]}>
                    <Text style={styles.timeLabel}>{`${i.toString().padStart(2, '0')}:00`}</Text>
                    <View style={styles.timeLine} />
                </View>
            );
        }
        return slots;
    };

    const renderEvents = () => {
        const todayStart = startOfDay(new Date());

        return events.map((event) => {
            const start = parseISO(event.startTime);
            const end = parseISO(event.endTime);

            const startMinutes = differenceInMinutes(start, todayStart);
            const durationMinutes = differenceInMinutes(end, start);

            const top = (startMinutes / 60) * HOUR_HEIGHT + START_OFFSET;
            const height = (durationMinutes / 60) * HOUR_HEIGHT;

            return (
                <View
                    key={event.id}
                    style={[
                        styles.eventBlock,
                        {
                            top,
                            height,
                            borderColor: event.color,
                            shadowColor: event.color,
                        },
                    ]}
                >
                    <View style={[styles.eventGlow, { backgroundColor: event.color }]} />
                    <Text style={[styles.eventTitle, { color: event.color }]}>{event.title}</Text>
                    <Text style={styles.eventTime}>
                        {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                        {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
            );
        });
    };

    const renderCurrentTimeLine = () => {
        const minutes = differenceInMinutes(currentTime, startOfDay(currentTime));
        const top = (minutes / 60) * HOUR_HEIGHT + START_OFFSET;

        return (
            <View style={[styles.currentTimeLine, { top }]}>
                <View style={styles.laserHead} />
                <View style={styles.laserBeam} />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView
                ref={scrollViewRef}
                contentContainerStyle={{ height: 24 * HOUR_HEIGHT + 100 }}
                showsVerticalScrollIndicator={false}
            >
                {renderTimeSlots()}
                {renderEvents()}
                {renderCurrentTimeLine()}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050508',
    },
    timeSlot: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeLabel: {
        color: 'rgba(255,255,255,0.4)',
        fontFamily: 'monospace',
        fontSize: 12,
        width: 50,
        textAlign: 'right',
        marginRight: 10,
    },
    timeLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    eventBlock: {
        position: 'absolute',
        left: 70,
        right: 20,
        backgroundColor: 'rgba(20, 20, 30, 0.9)',
        borderLeftWidth: 3,
        borderRadius: 4,
        padding: 8,
        justifyContent: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderStyle: 'solid',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 5,
    },
    eventGlow: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 100, // Gradient width simulated
        opacity: 0.1,
    },
    eventTitle: {
        fontWeight: 'bold',
        fontSize: 14,
        fontFamily: 'monospace',
    },
    eventTime: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 10,
        marginTop: 4,
    },
    currentTimeLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 2,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 100,
    },
    laserHead: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#00F0FF',
        marginLeft: 55,
        shadowColor: '#00F0FF',
        shadowOpacity: 1,
        shadowRadius: 10,
    },
    laserBeam: {
        flex: 1,
        height: 2,
        backgroundColor: '#00F0FF',
        shadowColor: '#00F0FF',
        shadowOpacity: 0.8,
        shadowRadius: 5,
    }
});
