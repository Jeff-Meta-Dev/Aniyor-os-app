import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, Alert, TouchableOpacity } from 'react-native';
import { Layout } from '../../components/Layout';
import { Text } from '../../components/Text';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { useTheme } from '../../theme/ThemeProvider';
import { useNav } from '../../navigation/NavContext';
import { apiRequest } from '../../services/api';
import { storage } from '../../services/storage';

const TRAVEL_PREFERENCES = [
  'Temples & Darshan',
  'Parikrama',
  'Peace & Meditation',
  'Spiritual Discourses',
  'Heritage & Architecture',
  'Nature & Rivers',
  'Trekking & Hills',
];

const USER_ROLES = [
  { id: 'yatri', label: 'Yatri (Traveler)' },
  { id: 'yatri-leader', label: 'Yatra Leader (Trip Organizer)' },
  { id: 'vendor', label: 'Vendor (Service/Stay Provider)' },
];

export const OnboardingScreen: React.FC = () => {
  const { colors } = useTheme();
  const { navigate, setUser , push } = useNav();

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [selectedRole, setSelectedRole] = useState<'yatri' | 'yatri-leader' | 'vendor'>('yatri');
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const togglePreference = (pref: string) => {
    if (selectedPreferences.includes(pref)) {
      setSelectedPreferences(selectedPreferences.filter(p => p !== pref));
    } else {
      setSelectedPreferences([...selectedPreferences, pref]);
    }
  };

  const handleCompleteOnboarding = async () => {
    if (!fullName.trim() || !age.trim() || !city.trim() || !state.trim()) {
      Alert.alert('Incomplete Details', 'Please provide your full name, age, city, and state.');
      return;
    }

    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 120) {
      Alert.alert('Invalid Age', 'Please provide a valid age.');
      return;
    }

    try {
      setLoading(true);
      const current = await storage.getItem('yatra_user');
      const user = current ? JSON.parse(current) : { phone: '', role: 'yatri', isOnboarded: false };
      const updatedUser = {
        ...user,
        fullName: fullName.trim(),
        age: parsedAge,
        role: selectedRole,
        isOnboarded: true,
      };

      const response = await apiRequest('/users/onboarding', 'POST', {
        fullName: fullName.trim(),
        age: parsedAge,
        location: { city: city.trim(), state: state.trim() },
        travelPreference: selectedPreferences,
        role: selectedRole,
      });

      const profile = response.profile;
      const savedUser = {
        ...updatedUser,
        id: profile.id,
        phone: profile.phone,
        fullName: profile.full_name,
        age: profile.age,
        location: profile.location,
        travelPreference: profile.travel_preference,
        role: profile.role,
        isOnboarded: profile.is_onboarded,
      };
      await storage.setItem('yatra_user', JSON.stringify(savedUser));
      setUser(savedUser);
      
      Alert.alert('Success', 'Welcome to Yatra OS!', [
        { text: 'Start Journey', onPress: () => navigate('home') },
      ]);
      push("Home");
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text variant="titleLarge" style={styles.heading}>
          Complete Your Profile
        </Text>
        <Text variant="body" color={colors.textSecondary} style={styles.subheading}>
          Help us personalize your yatra experience and match you with sacred destinations.
        </Text>

        <View style={styles.fieldGroup}>
          <Text variant="label" style={styles.label}>Full Name</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
            value={fullName}
            onChangeText={setFullName}
            placeholder="e.g. Rishee Shukla"
            placeholderTextColor={colors.textTertiary}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text variant="label" style={styles.label}>Age</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
            value={age}
            onChangeText={setAge}
            placeholder="e.g. 24"
            placeholderTextColor={colors.textTertiary}
            keyboardType="number-pad"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text variant="label" style={styles.label}>Your Location</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              value={city}
              onChangeText={setCity}
              placeholder="City (e.g. Ranchi)"
              placeholderTextColor={colors.textTertiary}
            />
            <TextInput
              style={[styles.input, styles.halfInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
              value={state}
              onChangeText={setState}
              placeholder="State (e.g. Jharkhand)"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text variant="label" style={styles.label}>How do you plan to use Yatra?</Text>
          <View style={styles.roleContainer}>
            {USER_ROLES.map(r => {
              const active = selectedRole === r.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => setSelectedRole(r.id as 'yatri' | 'yatri-leader' | 'vendor')}
                  style={[
                    styles.roleCard,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? `${colors.primary}15` : colors.card,
                    },
                  ]}
                >
                  <Text
                    variant="body"
                    color={active ? colors.primary : colors.text}
                    style={{ fontWeight: active ? '700' : '400' }}
                  >
                    {r.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text variant="label" style={styles.label}>Travel Preferences</Text>
          <View style={styles.chipsWrap}>
            {TRAVEL_PREFERENCES.map(pref => {
              const selected = selectedPreferences.includes(pref);
              return (
                <Chip
                  key={pref}
                  label={pref}
                  selected={selected}
                  onPress={() => togglePreference(pref)}
                  style={styles.chip}
                />
              );
            })}
          </View>
        </View>

        <Button
          title={loading ? 'Saving Profile...' : 'Complete & Continue'}
          onPress={handleCompleteOnboarding}
          disabled={loading}
          style={styles.submitBtn}
        />
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 48,
  },
  heading: {
    fontWeight: '700',
    marginBottom: 6,
  },
  subheading: {
    marginBottom: 24,
    lineHeight: 20,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    height: 48,
    borderWidth: 1.2,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  roleContainer: {
    gap: 8,
  },
  roleCard: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.2,
    borderRadius: 10,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginBottom: 4,
  },
  submitBtn: {
    height: 52,
    borderRadius: 12,
    marginTop: 12,
  },
});
