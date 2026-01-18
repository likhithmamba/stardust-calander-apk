declare module 'expo-status-bar' {
    export interface StatusBarProps {
        style?: 'auto' | 'inverted' | 'light' | 'dark';
        backgroundColor?: string;
        hidden?: boolean;
        translucent?: boolean;
    }
    export class StatusBar extends React.Component<StatusBarProps> { }
}

declare module '@react-native-async-storage/async-storage' {
    const AsyncStorage: any;
    export default AsyncStorage;
}
