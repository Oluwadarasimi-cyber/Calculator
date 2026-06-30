// src/theme.ts
// Theme configuration based on the random design selections

export const colors = {
    // Twilight Indigo (mid‑tone) primary palette
    primary: '#5C6BC0',          // indigo
    background: '#F5F7FA',       // very light gray for contrast
    surface: '#FFFFFF',
    accent: '#2979FF',           // Electric Blue (accent colour)
    text: '#212121',
    textSecondary: '#757575',
    button: '#5C6BC0',
    buttonText: '#FFFFFF',
    buttonOperator: '#FF7043',   // complementary colour for operators
};

export const typography = {
    // Inter font from @expo-google-fonts/inter
    regular: 'Inter_400Regular',
    bold: 'Inter_700Bold',
};

export const layout = {
    // Display Style: Full‑Width Flush
    displayHeight: 120,
    displayPadding: 16,
};

export const buttonShape = {
    // Key Shape: Soft Squircles
    borderRadius: 12,
};

export const theme = {
    colors,
    typography,
    layout,
    buttonShape,
};
