import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { supabase } from './src/lib/supabase';
import { Session } from '@supabase/supabase-js';

// Screens
import AuthScreen from './src/screens/AuthScreen';
import FeedScreen from './src/screens/FeedScreen';
import CompetitionDetailScreen from './src/screens/CompetitionDetailScreen';
import SubmitEntryScreen from './src/screens/SubmitEntryScreen';
import VotingScreen from './src/screens/VotingScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Home: undefined;
  CompetitionDetail: { competition: any };
  SubmitEntry: { competitionId: string };
  Voting: { competitionId: string };
};

export type TabParamList = {
  Feed: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
      }}
    >
      <Tab.Screen 
        name="Feed" 
        component={FeedScreen}
        options={{ tabBarLabel: '🏆 Feed' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ tabBarLabel: '👤 Profile' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!session ? (
          <Stack.Screen 
            name="Auth" 
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen 
              name="Home" 
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="CompetitionDetail" 
              component={CompetitionDetailScreen}
              options={{ title: 'Competition' }}
            />
            <Stack.Screen 
              name="SubmitEntry" 
              component={SubmitEntryScreen}
              options={{ title: 'Submit Entry' }}
            />
            <Stack.Screen 
              name="Voting" 
              component={VotingScreen}
              options={{ title: 'Vote' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
