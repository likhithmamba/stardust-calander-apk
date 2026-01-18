import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue, useAnimatedStyle, interpolate, Extrapolate } from 'react-native-reanimated';
import { useChronosStore, Entity } from '../store/ChronosStore';
import { BlurMask, Canvas, RoundedRect, Paint } from '@shopify/react-native-skia';

const { width, height } = Dimensions.get('window');
const ITEM_HEIGHT = 100;
const SPACING = 20;

const FishEyeItem = ({ entity, index, scrollY }: { entity: Entity, index: number, scrollY: Animated.SharedValue<number> }) => {
    // Calculate position
    const itemY = index * (ITEM_HEIGHT + SPACING);

    // Derived animation based on distance from center of visible area
    const animatedStyle = useAnimatedStyle(() => {
        const centerOffset = height / 2 - ITEM_HEIGHT / 2;
        const relativeY = itemY - scrollY.value;
        const distFromCenter = Math.abs(relativeY - centerOffset);

        // Logarithmic/Gaussian scaling
        // Items at center = Scale 1.2
        // Items far away = Scale 0.6
        const scale = interpolate(
            distFromCenter,
            [0, height / 2, height],
            [1.2, 0.8, 0.6],
            Extrapolate.CLAMP
        );

        const opacity = interpolate(
            distFromCenter,
            [0, height / 2, height],
            [1, 0.8, 0.3],
            Extrapolate.CLAMP
        );

        return {
            transform: [{ scale }],
            opacity
        };
    });

    const isTask = entity.type === 'MATTER';
    const color = isTask ?
        (entity.data.tag === 'Work' ? '#00F0FF' : '#FF003C') :
        '#FFE600'; // Gold for Events

    return (
        <Animated.View style={[styles.item, animatedStyle]}>
            {/* Skia Background for Neon Glow */}
            <View style={StyleSheet.absoluteFill}>
                <Canvas style={{ flex: 1 }}>
                    <RoundedRect x={0} y={0} width={width * 0.8} height={ITEM_HEIGHT} r={20} color={color}>
                        <Paint style="stroke" strokeWidth={2} color={color} opacity={0.5}>
                            <BlurMask blur={4} style="normal" />
                        </Paint>
                        <Paint style="fill" color="#1a1c2e" opacity={0.8} />
                    </RoundedRect>
                </Canvas>
            </View>

            <View style={styles.content}>
                <Text style={[styles.time, { color }]}>
                    {isTask ? 'TASK' : 'EVENT'}
                </Text>
                <Text style={styles.title}>{entity.data.title}</Text>
                <Text style={styles.tag}>#{entity.data.tag}</Text>
            </View>
        </Animated.View>
    );
};

export const FishEyeList = () => {
    const entities = useChronosStore(state => state.entities);
    const scrollY = useSharedValue(0);

    const onScroll = useAnimatedScrollHandler((e) => {
        scrollY.value = e.contentOffset.y;
    });

    return (
        <Animated.ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            onScroll={onScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
        >
            {/* Spacer for top */}
            <View style={{ height: height / 2 - ITEM_HEIGHT / 2 }} />

            {entities.map((entity, index) => (
                <FishEyeItem key={entity.id} entity={entity} index={index} scrollY={scrollY} />
            ))}

            {/* Spacer for bottom */}
            <View style={{ height: height / 2 }} />
        </Animated.ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
    },
    contentContainer: {
        alignItems: 'center',
    },
    item: {
        width: width * 0.8,
        height: ITEM_HEIGHT,
        marginBottom: SPACING,
        justifyContent: 'center',
    },
    content: {
        padding: 20,
    },
    time: {
        fontFamily: 'monospace',
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    title: {
        color: '#FFF',
        fontSize: 24,
        fontFamily: 'monospace', // Or custom font
        fontWeight: 'bold',
    },
    tag: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 12,
        marginTop: 4,
        fontFamily: 'monospace',
    }
});
