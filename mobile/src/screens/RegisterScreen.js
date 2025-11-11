import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Picker } from '@react-native-picker/picker';
import { register } from '../store/slices/authSlice';
import { COLORS, SIZES } from '../constants/config';

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading, pendingApproval } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: 'USER',
    bio: '',
    denomination: '',
    credentials: '',
    church: '',
  });

  const handleRegister = async () => {
    if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    try {
      await dispatch(register(formData)).unwrap();

      if (pendingApproval) {
        Alert.alert(
          'Registration Successful',
          'Your account is pending approval. You will be notified once approved.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (err) {
      Alert.alert('Registration Failed', err);
    }
  };

  const updateFormData = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Join Bios</Text>
        <Text style={styles.subtitle}>Create your account</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="First Name *"
            placeholderTextColor={COLORS.textSecondary}
            value={formData.firstName}
            onChangeText={(value) => updateFormData('firstName', value)}
          />

          <TextInput
            style={styles.input}
            placeholder="Last Name *"
            placeholderTextColor={COLORS.textSecondary}
            value={formData.lastName}
            onChangeText={(value) => updateFormData('lastName', value)}
          />

          <TextInput
            style={styles.input}
            placeholder="Email *"
            placeholderTextColor={COLORS.textSecondary}
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password (min 8 characters) *"
            placeholderTextColor={COLORS.textSecondary}
            value={formData.password}
            onChangeText={(value) => updateFormData('password', value)}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm Password *"
            placeholderTextColor={COLORS.textSecondary}
            value={formData.confirmPassword}
            onChangeText={(value) => updateFormData('confirmPassword', value)}
            secureTextEntry
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Account Type</Text>
            <Picker
              selectedValue={formData.role}
              onValueChange={(value) => updateFormData('role', value)}
              style={styles.picker}
            >
              <Picker.Item label="Viewer" value="USER" />
              <Picker.Item label="Creator/Pastor (requires approval)" value="CREATOR" />
            </Picker>
          </View>

          {formData.role === 'CREATOR' && (
            <>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Bio/About Me"
                placeholderTextColor={COLORS.textSecondary}
                value={formData.bio}
                onChangeText={(value) => updateFormData('bio', value)}
                multiline
                numberOfLines={3}
              />

              <TextInput
                style={styles.input}
                placeholder="Denomination"
                placeholderTextColor={COLORS.textSecondary}
                value={formData.denomination}
                onChangeText={(value) => updateFormData('denomination', value)}
              />

              <TextInput
                style={styles.input}
                placeholder="Credentials/Education"
                placeholderTextColor={COLORS.textSecondary}
                value={formData.credentials}
                onChangeText={(value) => updateFormData('credentials', value)}
              />

              <TextInput
                style={styles.input}
                placeholder="Church Affiliation"
                placeholderTextColor={COLORS.textSecondary}
                value={formData.church}
                onChangeText={(value) => updateFormData('church', value)}
              />
            </>
          )}

          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.secondaryButtonText}>
              Already have an account? Sign In
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SIZES.padding * 2,
    paddingTop: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
    fontWeight: '500',
  },
  picker: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    marginTop: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 14,
  },
});
