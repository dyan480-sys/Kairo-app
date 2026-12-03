// src/constants/theme.ts
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#f0f0f3',
    backgroundSelected: '#e0e1e6',
    textSecondary: '#60646c',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#17141D', // Tu color carbón
    backgroundSelected: '#2A2535',
    textSecondary: '#AAA3B3', // Tu gris secundario
  },
};

// Función auxiliar para obtener colores según el tema (opcional)
export function getColors(scheme: 'light' | 'dark') {
  return Colors[scheme];
}