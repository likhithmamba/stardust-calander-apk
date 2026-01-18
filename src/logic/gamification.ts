export type UserClass = 'Novice' | 'Time Lord' | 'Void Walker';

export interface UserStats {
    xp: number;
    level: number;
    streak: number;
    class: UserClass;
}

export const XP_PER_TASK = 10;
export const XP_PER_STREAK = 50;
export const XP_PER_LEVEL = 1000;

export const calculateLevel = (xp: number): number => {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
};

export const calculateProgress = (xp: number): number => {
    return (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
};

export const determineClass = (level: number): UserClass => {
    if (level >= 20) return 'Void Walker';
    if (level >= 10) return 'Time Lord';
    return 'Novice';
};
