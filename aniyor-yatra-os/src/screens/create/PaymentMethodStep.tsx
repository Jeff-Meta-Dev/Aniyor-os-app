import React from "react";
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { Text } from "../../components/Text";

export interface PaymentFormData {
  upiId: string;
  upiPhone: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  bankBranch: string;
  paymentUrl: string;
  buttonLabel: string;
}

interface Props {
  formData: PaymentFormData;
  onChange: (fields: Partial<PaymentFormData>) => void;
}

export const PaymentMethodStep: React.FC<Props> = ({ formData, onChange }) => {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      <View style={styles.infoBanner}>
        <Text style={styles.infoIcon}>ℹ️</Text>
        <Text style={styles.infoText}>
          Configure how Yatris can pay you. All three options can be active
          simultaneously — Yatri picks their preferred method.
        </Text>
      </View>

      {/* 1. UPI */}
      <View style={styles.sectionHeaderPill}>
        <Text style={styles.sectionIcon}>📲</Text>
        <Text style={styles.sectionPillTitle}>UPI</Text>
        <View style={styles.recommendedBadge}>
          <Text style={styles.recommendedText}>✓ Recommended</Text>
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>UPI ID</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. yourname@bank"
          placeholderTextColor="#ADB5BD"
          value={formData.upiId}
          onChangeText={(v) => onChange({ upiId: v })}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>UPI Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. +91 98765 43210"
          placeholderTextColor="#ADB5BD"
          value={formData.upiPhone}
          onChangeText={(v) => onChange({ upiPhone: v })}
        />
      </View>

      <TouchableOpacity style={styles.qrUploadBtn}>
        <Text style={styles.qrIcon}>📷</Text>
        <Text style={styles.qrText}>Upload UPI QR Code image</Text>
      </TouchableOpacity>

      {/* 2. Bank Transfer */}
      <View style={[styles.sectionHeaderPill, { marginTop: 18 }]}>
        <Text style={styles.sectionIcon}>🏦</Text>
        <Text style={styles.sectionPillTitle}>Bank Transfer (NEFT / IMPS)</Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Account Holder Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Full name on account"
          placeholderTextColor="#ADB5BD"
          value={formData.accountHolder}
          onChangeText={(v) => onChange({ accountHolder: v })}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Account Number</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 1234 5678 9012 3456"
          placeholderTextColor="#ADB5BD"
          value={formData.accountNumber}
          onChangeText={(v) => onChange({ accountNumber: v })}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>IFSC Code</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. HDFC0001234"
          placeholderTextColor="#ADB5BD"
          value={formData.ifscCode}
          onChangeText={(v) => onChange({ ifscCode: v })}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Bank Name & Branch</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. HDFC Bank, Karol Bagh"
          placeholderTextColor="#ADB5BD"
          value={formData.bankBranch}
          onChangeText={(v) => onChange({ bankBranch: v })}
        />
      </View>

      {/* 3. Payment Link / Gateway */}
      <View style={[styles.sectionHeaderPill, { marginTop: 18 }]}>
        <Text style={styles.sectionIcon}>🔗</Text>
        <Text style={styles.sectionPillTitle}>Payment Link / Gateway</Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Payment URL</Text>
        <TextInput
          style={styles.input}
          placeholder="https://rzp.io/l/your-yatra"
          placeholderTextColor="#ADB5BD"
          value={formData.paymentUrl}
          onChangeText={(v) => onChange({ paymentUrl: v })}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  infoIcon: {
    marginRight: 6,
  },
  infoText: {
    flex: 1,
    fontSize: 11,
    color: "#6C757D",
    lineHeight: 16,
  },
  sectionHeaderPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F3F5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  sectionIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  sectionPillTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#343A40",
  },
  recommendedBadge: {
    marginLeft: "auto",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#0B7285",
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6C757D",
    marginBottom: 5,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#CED4DA",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#212529",
  },
  qrUploadBtn: {
    height: 44,
    borderWidth: 1,
    borderColor: "#CED4DA",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    marginTop: 4,
  },
  qrIcon: {
    marginRight: 6,
  },
  qrText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#495057",
  },
});