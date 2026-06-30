// src/keyLayouts.ts
// Layout definitions for the selected “Split Grid” layout.
// Each row is an array of button identifiers. The identifiers will be mapped
// to displayed labels inside `Keypad.tsx`.

export const basicLayout = [
    ['7', '8', '9', '/', 'C'],
    ['4', '5', '6', '*', '('],
    ['1', '2', '3', '-', ')'],
    ['0', '.', '=', '+', '⌫'],
];

export const scientificLayout = [
    ['sin', 'cos', 'tan', '^', 'log'],
    ['√', 'π', 'e', '(', ')'],
    ['ln', 'abs', '%', '⌫', 'C'],
];
