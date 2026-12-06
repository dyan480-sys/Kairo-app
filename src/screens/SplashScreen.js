import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Text, Easing } from 'react-native';
import { COLORS } from '../theme/theme';

export default function SplashScreen({ navigation }) {
  // Animaciones
  const scaleAnim = useRef(new Animated.Value(2.5)).current; // Empieza GIGANTE
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(-200)).current; // Para el destello
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Secuencia de animaciones (dura 5 segundos en total)
    Animated.sequence([
      // 1. La K aparece gigante y se achica (zoom inverso) - 1.5 segundos
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),

      // 2. Destello dorado que cruza la K - 1 segundo
      Animated.timing(shineAnim, {
        toValue: 200,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),

      // 3. Aparece "KAIRO" - 1 segundo
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),

      // 4. Aparece el eslogan - 1 segundo
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),

      // 5. Pausa de 0.5 segundos antes de navegar
      Animated.delay(500),
    ]).start();

    // Navegar al Login después de 5 segundos
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* Círculo dorado con la K (zoom inverso) */}
      <Animated.View
        style={[
          styles.logoCircle,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <Text style={styles.logoText}>K</Text>

        {/* Destello dorado que cruza la K */}
        <Animated.View
          style={[
            styles.shine,
            {
              transform: [{ translateX: shineAnim }],
            },
          ]}
        />
      </Animated.View>

      {/* Título KAIRO con fade */}
      <Animated.View style={{ opacity: titleOpacity }}>
        <Text style={styles.brandTitle}>KAIRO</Text>
      </Animated.View>

      {/* Eslogan con fade */}
      <Animated.View style={{ opacity: taglineOpacity }}>
        <Text style={styles.tagline}>Tu historia comienza aquí</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: COLORS.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  logoText: {
    fontSize: 68,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 60,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    transform: [{ skewX: '-20deg' }],
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
    letterSpacing: 3,
    marginTop: 10,
  },
  tagline: {
    fontSize: 14,
    color: COLORS.gray,
    letterSpacing: 1.2,
    marginTop: 8,
    fontStyle: 'italic',
  },
});