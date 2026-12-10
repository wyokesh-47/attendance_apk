import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@/components/icons';
import {useAuth} from '@/providers/AuthProvider';
import {backOrReplace} from '@/navigation/back';

import {
  AppCard,
  AppHeader,
  DetailRow,
  ErrorMessage,
  Page,
  colors,
} from '@/components/ui';

export default function ProfileScreen() {
  const {profile, logout} = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setError('');
    try {
      await logout();
      router.replace('/');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }
  return (
    <View style={styles.screen}>
      <AppHeader title="Account profile" onBack={() => backOrReplace(profile?.role === 'staff' ? '/home' : '/management')} />
      <Page scroll style={styles.page}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons
            name="account-outline"
            color={colors.green}
            size={40}
          />
        </View>
        <Text style={styles.name}>{profile?.name}</Text>
        <Text style={styles.role}>{profile?.role}</Text>
        <View style={styles.details}>
          <DetailRow
            icon="email-outline"
            title="Email"
            value={profile?.email ?? ''}
          />
          <DetailRow
            icon="shield-outline"
            title="Account mode"
            value={profile?.approved ? 'Approved' : 'Pending approval'}
          />
          <DetailRow
            icon="database-outline"
            title="Attendance storage"
            value="Shared securely through Supabase"
          />
        </View>
        <AppCard
          onPress={() => { void signOut(); }}
          style={styles.signOut}
        >
          <Text style={styles.signOutText}>{signingOut ? 'Signing out…' : 'Sign out'}</Text>
        </AppCard>
        {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      </Page>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  page: {paddingTop: 26},
  avatar: {
    alignSelf: 'center',
    marginTop: 15,
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: colors.ink,
    textAlign: 'center',
    fontSize: 23,
    fontWeight: '800',
    marginTop: 14,
  },
  role: {color: colors.muted, textAlign: 'center', fontSize: 14, marginTop: 4},
  details: {gap: 10, marginTop: 22, marginBottom: 18},
  signOut: {
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  signOutText: {color: colors.green, fontSize: 14, fontWeight: '600'},
});
