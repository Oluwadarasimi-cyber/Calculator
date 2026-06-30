// src/components/Keypad.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CalcButton } from './CalcButton';
import { basicLayout, scientificLayout } from '../keylayouts';
import { theme } from '../theme';

type Props = {
    onKeyPress: (key: string) => void;
    mode: 'basic' | 'scientific';
};

export const Keypad: React.FC<Props> = ({ onKeyPress, mode }) => {
    const layout = mode === 'basic' ? basicLayout : scientificLayout;

    return (
        <View style={styles.container}>
            {layout.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.row}>
                    {row.map((key) => (
                        <CalcButton
                            key={key}
                            label={key}
                            onPress={() => onKeyPress(key)}
                            isOperator={['/', '*', '-', '+', '^', '=', 'C', '⌫', '%'].includes(key)}
                        />
                    ))}
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.surface,
        padding: 8,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
});
