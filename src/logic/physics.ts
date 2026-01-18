export interface Vector {
    x: number;
    y: number;
}

export type Tag = 'Work' | 'Personal' | 'Health' | 'Misc';

// Define Gravity Wells positions (normalized 0-1 relative to screen)
export const WELLS: Record<Tag, Vector> = {
    'Work': { x: 0.25, y: 0.25 },     // Top-Left
    'Personal': { x: 0.75, y: 0.25 }, // Top-Right
    'Health': { x: 0.25, y: 0.75 },   // Bottom-Left
    'Misc': { x: 0.75, y: 0.75 }      // Bottom-Right
};

export const calculateAttraction = (
    currentX: number,
    currentY: number,
    tag: Tag,
    width: number,
    height: number,
    strength: number = 0.5
): Vector => {
    const well = WELLS[tag] || WELLS['Misc'];
    const targetX = well.x * width;
    const targetY = well.y * height;

    const dx = targetX - currentX;
    const dy = targetY - currentY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 50) return { x: 0, y: 0 }; // Deadzone to stop jitter

    // Normalize and apply strength
    const vx = (dx / distance) * strength;
    const vy = (dy / distance) * strength;

    return { x: vx, y: vy };
};
