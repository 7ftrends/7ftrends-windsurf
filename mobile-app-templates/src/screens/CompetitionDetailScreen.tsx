import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function CompetitionDetailScreen({ route, navigation }: any) {
  const { competition } = route.params;

  return (
    <ScrollView style={styles.container}>
      {competition.banner_url && (
        <Image
          source={{ uri: competition.banner_url }}
          style={styles.banner}
          resizeMode="cover"
        />
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{competition.title}</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.label}>Prize:</Text>
          <Text style={styles.value}>{competition.prize}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Status:</Text>
          <Text style={[styles.value, styles.status]}>{competition.status}</Text>
        </View>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{competition.description}</Text>

        {competition.rules && (
          <>
            <Text style={styles.sectionTitle}>Rules</Text>
            <Text style={styles.description}>{competition.rules}</Text>
          </>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('SubmitEntry', { competitionId: competition.id })}
        >
          <Text style={styles.buttonText}>Submit Entry</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => navigation.navigate('Voting', { competitionId: competition.id })}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>View Entries & Vote</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  banner: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1f2937',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    width: 80,
  },
  value: {
    fontSize: 16,
    color: '#1f2937',
    flex: 1,
  },
  status: {
    color: '#10b981',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    color: '#1f2937',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4b5563',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#2563eb',
  },
  secondaryButtonText: {
    color: '#2563eb',
  },
});
