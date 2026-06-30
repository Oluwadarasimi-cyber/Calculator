// App.tsx
import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    View,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font';
import { useFonts, Inter_400Regular, Inter_700Bold } from '@expo-google-fonts/inter';
import { Display } from './src/components/display';
import { Keypad } from './src/components/Keypad';
import { InputModal } from './src/components/InputModal';
import { evaluateExpression } from './src/mathEngine';
import { theme } from './src/theme';

export default function App() {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_700Bold,
    });

    const [expression, setExpression] = useState('');
    const [result, setResult] = useState('');
    const [mode, setMode] = useState<'basic' | 'scientific'>('basic');
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        if (expression.includes('=')) {
            const expr = expression.replace('=', '');
            setResult(evaluateExpression(expr));
        }
    }, [expression]);

    const handleKeyPress = (key: string) => {
        if (key === 'C') {
            setExpression('');
            setResult('');
        } else if (key === '⌫') {
            setExpression((prev) => prev.slice(0, -1));
        } else if (key === '=') {
            // result is computed automatically by effect
        } else if (key === 'mode') {
            // placeholder for mode toggle (could be a button elsewhere)
            setMode((prev) => (prev === 'basic' ? 'scientific' : 'basic'));
        } else {
            setExpression((prev) => prev + key);
        }
    };

    if (!fontsLoaded) {
        return (
            <SafeAreaView style={styles.loader}>
                <ActivityIndicator size="large" color={theme.colors.accent} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="auto" />
            <Display expression={expression} result={result} />
            <Keypad onKeyPress={handleKeyPress} mode={mode} />
            <InputModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onConfirm={(val) => {
                    // Example usage: could be for custom variable input
                    setModalVisible(false);
                }}
                title="Enter Value"
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
});
