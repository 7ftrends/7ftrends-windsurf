import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// import { ViroARSceneNavigator } from '@viro-community/react-viro';

/**
 * AR View Screen - Phase 2
 * 
 * Features:
 * 1. Product Visualization in AR
 * 2. AR Try-On for fashion items
 * 3. AR Filters for photos
 * 4. AR Measurement tools
 * 
 * Dependencies to install:
 * npm install @viro-community/react-viro
 * npm install three @react-three/fiber @react-three/drei
 * npm install expo-gl expo-three
 */

export default function ARViewScreen({ route, navigation }: any) {
  const { productId, mode = 'view' } = route.params || {};
  const [arActive, setArActive] = useState(false);

  const startAR = () => {
    Alert.alert(
      'AR Feature',
      'AR features will be available in Phase 2. This includes:\n\n' +
      '• Product visualization in 3D\n' +
      '• Try-on for fashion items\n' +
      '• AR filters for photos\n' +
      '• Measurement tools\n\n' +
      'Stay tuned!',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>AR Experience</Text>
        <Text style={styles.subtitle}>Coming in Phase 2</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📱</Text>
          <Text style={styles.featureTitle}>Product Visualization</Text>
          <Text style={styles.featureDesc}>
            View products in your space using AR
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>👓</Text>
          <Text style={styles.featureTitle}>AR Try-On</Text>
          <Text style={styles.featureDesc}>
            Try fashion items virtually before buying
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📸</Text>
          <Text style={styles.featureTitle}>AR Filters</Text>
          <Text style={styles.featureDesc}>
            Apply creative filters to your photos
          </Text>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureIcon}>📏</Text>
          <Text style={styles.featureTitle}>Measurement Tool</Text>
          <Text style={styles.featureDesc}>
            Measure objects in real-world using AR
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={startAR}>
        <Text style={styles.buttonText}>Preview AR Features</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 30,
    paddingTop: 60,
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  featureCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#2563eb',
  },
  featureIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  featureDesc: {
    fontSize: 14,
    color: '#9ca3af',
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#2563eb',
    margin: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    padding: 20,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#9ca3af',
    fontSize: 16,
  },
});

/**
 * AR Scene Component (Phase 2 Implementation)
 * 
 * Uncomment when @viro-community/react-viro is installed
 */

/*
import { ViroARScene, Viro3DObject, ViroAmbientLight } from '@viro-community/react-viro';

const ARProductScene = ({ productId }: any) => {
  return (
    <ViroARScene>
      <ViroAmbientLight color="#ffffff" />
      <Viro3DObject
        source={require('../assets/models/product.glb')}
        position={[0, -0.5, -1]}
        scale={[0.5, 0.5, 0.5]}
        type="GLB"
        animation={{ name: 'rotate', run: true, loop: true }}
      />
    </ViroARScene>
  );
};
*/
