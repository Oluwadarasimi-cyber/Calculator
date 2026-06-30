// src/components/InputModal.tsx
import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { theme } from '../theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (value: string) => void;
  title: string;
};

export const InputModal: React.FC<Props> = ({
  visible,
  onClose,
  onConfirm,
  title,
}) => {
  const [value, setValue] = useState('');

  const handleConfirm = () => {
    onConfirm(value);
    setValue('');
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter value"
            placeholderTextColor={theme.colors.textSecondary}
            value={value}
            onChangeText={setValue}
          />
          <View style={styles.actions}>
            <TouchableOpacity style={styles.button} onPress={onClose}>
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={handleConfirm}
            >
              <Text style={styles.buttonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    width: '80%',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: theme.typography.bold,
    marginBottom: 12,
    color: theme.colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.textSecondary,
    borderRadius: 8,
    padding: 10,
    fontFamily: theme.typography.regular,
    color: theme.colors.text,
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginLeft: 10,
  },
  confirmButton: {
    backgroundColor: theme.colors.accent,
    borderRadius: 6,
  },
  buttonText: {
    fontFamily: theme.typography.bold,
    color: theme.colors.buttonText,
  },
});
