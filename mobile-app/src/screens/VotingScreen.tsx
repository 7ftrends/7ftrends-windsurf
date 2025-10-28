import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { supabase } from '../lib/supabase';

type Entry = {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
  vote_count?: number;
  has_voted?: boolean;
};

export default function VotingScreen({ route }: any) {
  const { competitionId } = route.params;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('competition_entries')
        .select('*')
        .eq('competition_id', competitionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleVote = async (entryId: string) => {
    try {
      const { error } = await supabase.from('votes').insert({
        competition_id: competitionId,
        entry_id: entryId,
      });

      if (error) throw error;

      Alert.alert('Success', 'Vote submitted!');
      loadEntries();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to vote');
    }
  };

  const renderEntry = ({ item }: { item: Entry }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: `https://qfgrufemkceaurbonwrv.supabase.co/storage/v1/object/public/media/${item.post_id}` }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.cardFooter}>
        <Text style={styles.voteCount}>❤️ {item.vote_count || 0} votes</Text>
        <TouchableOpacity
          style={styles.voteButton}
          onPress={() => handleVote(item.id)}
        >
          <Text style={styles.voteButtonText}>Vote</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading entries...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={entries}
        renderItem={renderEntry}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>No entries yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 300,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  voteCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  voteButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  voteButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
