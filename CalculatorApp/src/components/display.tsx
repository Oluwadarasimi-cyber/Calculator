// src/components/Display.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';

type Props = {
    expression: string;
    result: string;
};

export const Display: React.FC<Props> = ({ expression, result }) => {
    return (
        <View style={styles.container}>
            <Text style={styles.expression} numberOfLines={1} adjustsFontSizeToFit>
                {expression}
            </Text>
            <Text style={styles.result} numberOfLines={1} adjustsFontSizeToFit>
                {result}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: theme.layout.displayHeight,
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingHorizontal: theme.layout.displayPadding,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.textSecondary,
    },
    expression: {
        color: theme.colors.textSecondary,
        fontSize: 24,
        fontFamily: theme.typography.regular,
    },
    result: {
        color: theme.colors.text,
        fontSize: 32,
        fontFamily: theme.typography.bold,
        marginTop: 4,
    },
});
