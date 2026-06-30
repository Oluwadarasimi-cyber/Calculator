// src/components/CalcButton.tsx
import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    GestureResponderEvent,
} from 'react-native';
import { theme } from '../theme';

type Props = {
    label: string;
    onPress: (event: GestureResponderEvent) => void;
    isOperator?: boolean;
};

export const CalcButton: React.FC<Props> = ({
    label,
    onPress,
    isOperator = false,
}) => {
    return (
        <TouchableOpacity
            style={[
                styles.button,
                isOperator ? styles.operatorButton : styles.valueButton,
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text
                style={[
                    styles.label,
                    isOperator ? styles.operatorLabel : styles.valueLabel,
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flex: 1,
        margin: 4,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: theme.buttonShape.borderRadius,
        minHeight: 60,
    },
    valueButton: {
        backgroundColor: theme.colors.button,
    },
    operatorButton: {
        backgroundColor: theme.colors.buttonOperator,
    },
    label: {
        fontSize: 20,
        fontFamily: theme.typography.regular,
    },
    valueLabel: {
        color: theme.colors.buttonText,
    },
    operatorLabel: {
        color: theme.colors.buttonText,
    },
});
