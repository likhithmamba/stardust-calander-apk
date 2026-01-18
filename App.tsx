import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { HeliosDashboard } from './src/components/HeliosDashboard';
import { StatusBar } from 'expo-status-bar';

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
            {/* Singularity Edition */}
            <HeliosDashboard />
        </GestureHandlerRootView>
    );
}
