import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { HeliosDashboard } from './src/components/HeliosDashboard';
import { ChronosRuntime } from './src/logic/ChronosRuntime';
import { StatusBar } from 'expo-status-bar';

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
            {/* Singularity Edition */}
            <ChronosRuntime>
                <HeliosDashboard />
            </ChronosRuntime>
        </GestureHandlerRootView>
    );
}
