import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TextInput, Alert, TouchableOpacity } from 'react-native';
import { Layout } from '../../components/Layout';
import { Text } from '../../components/Text';
import { Button } from '../../components/Button';
import { Mandala } from '../../components/Mandala';
import { useTheme } from '../../theme/ThemeProvider';
import { useNav } from '../../navigation/NavContext';
import { apiRequest, setStoredToken } from '../../services/api';
import { storage } from '../../services/storage';

export const OtpAuthScreen: React.FC = () => {
  const { colors } = useTheme();
  const { navigate } = useNav();

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('+91');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);

  const otpInputs = useRef<Array<{ focus: () => void } | null>>([]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (step === 'OTP' && countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [step, countdown]);

  const handleSendOtp = async () => {
    if (phone.length < 12) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number with country code (e.g., +919876543210).');
      return;
    }

    try {
      setLoading(true);
      await apiRequest('/auth/send-otp', 'POST', { phone });
      setStep('OTP');
      setCountdown(30);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (val: string, index: number) => {
    const normalized = val.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = normalized;
    setOtp(newOtp);

    if (normalized && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      Alert.alert('Incomplete Code', 'Please enter the 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);
      const res = await apiRequest('/auth/verify-otp', 'POST', { phone, code });

      await setStoredToken(res.token);
      await storage.setItem('yatra_user', JSON.stringify(res.user));
      if (res.user.isOnboarded) {
        navigate('home');
      } else {
        navigate('onboarding');
      }
    } catch (err: any) {
      Alert.alert('Verification Failed', err.message || 'Invalid OTP code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout style={styles.container}>
      <View style={styles.headerGfx}>
        <Mandala size={160} color={colors.primary} />
      </View>

      <View style={styles.content}>
        <Text variant="titleLarge" style={styles.title}>
          {step === 'PHONE' ? 'Welcome to Yatra' : 'Verify Phone'}
        </Text>
        <Text variant="body" color={colors.textSecondary} style={styles.subtitle}>
          {step === 'PHONE'
            ? 'Enter your mobile number to begin your sacred journey.'
            : `Enter the 6-digit OTP code sent to ${phone}`}
        </Text>

        {step === 'PHONE' ? (
          <View style={styles.form}>
            <TextInput
              style={[styles.phoneInput, { borderColor: colors.border, color: colors.text }]}
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 98765 43210"
              placeholderTextColor={colors.textTertiary}
              keyboardType="phone-pad"
              autoFocus
            />

            <Button
              title={loading ? 'Sending Code...' : 'Get OTP'}
              onPress={handleSendOtp}
              disabled={loading}
              style={styles.actionBtn}
            />
          </View>
        ) : (
          <View style={styles.form}>
            <View style={styles.otpRow}>
              {otp.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={ref => {
                    otpInputs.current[i] = ref as { focus: () => void } | null;
                  }}
                  style={[
                    styles.otpBox,
                    {
                      borderColor: digit ? colors.primary : colors.border,
                      backgroundColor: colors.card,
                      color: colors.text,
                    },
                  ]}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={v => handleOtpChange(v, i)}
                  onKeyPress={e => handleKeyPress(e, i)}
                />
              ))}
            </View>

            <Button
              title={loading ? 'Verifying...' : 'Verify & Continue'}
              onPress={handleVerifyOtp}
              disabled={loading}
              style={styles.actionBtn}
            />

            <View style={styles.resendRow}>
              {countdown > 0 ? (
                <Text variant="caption" color={colors.textTertiary}>
                  Resend OTP in {countdown}s
                </Text>
              ) : (
                <TouchableOpacity onPress={handleSendOtp} disabled={loading}>
                  <Text variant="caption" color={colors.primary} style={{ fontWeight: 'bold' }}>
                    Resend OTP
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setStep('PHONE')} style={{ marginLeft: 16 }}>
                <Text variant="caption" color={colors.textSecondary}>
                  Change Number
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  headerGfx: {
    alignItems: 'center',
    marginBottom: 20,
    opacity: 0.85,
  },
  content: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '700',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  phoneInput: {
    height: 52,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    letterSpacing: 1,
    marginBottom: 20,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  otpBox: {
    width: 48,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '600',
  },
  actionBtn: {
    height: 50,
    borderRadius: 12,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
});
