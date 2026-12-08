import React from "react";
import {
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";

// Top Header with Step Counter (e.g. 1/16)
export const PolicyHeader: React.FC<{
  step: number;
  total?: number;
  onBack: () => void;
}> = ({ step, total = 16, onBack }) => (
  <View>
    <View style={styles.headerRow}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Yatra Policy Builder</Text>
      <Text style={styles.stepCount}>
        {step}/{total}
      </Text>
    </View>
    {/* Pink progress bar line */}
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          { width: `${Math.min(100, (step / total) * 100)}%` },
        ]}
      />
    </View>
  </View>
);

// Toggle Switch Row (e.g., Inclusions / Substitution)
export const PolicySwitchRow: React.FC<{
  icon?: string;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}> = ({ icon, title, subtitle, value, onValueChange }) => (
  <View style={styles.switchRow}>
    {icon && (
      <View style={styles.iconCircle}>
        <Text style={styles.iconText}>{icon}</Text>
      </View>
    )}
    <View style={{ flex: 1 }}>
      <Text style={styles.switchTitle}>{title}</Text>
      {subtitle && <Text style={styles.switchSubtitle}>{subtitle}</Text>}
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: "#E9ECEF", true: "#E60050" }}
      thumbColor="#FFFFFF"
    />
  </View>
);

// Radio Selection Card
export const PolicyRadioCard: React.FC<{
  icon?: string;
  title: string;
  subtitle?: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ icon, title, subtitle, selected, onSelect }) => (
  <TouchableOpacity
    style={[styles.radioCard, selected && styles.radioCardSelected]}
    activeOpacity={0.8}
    onPress={onSelect}
  >
    {icon && (
      <View style={[styles.iconCircle, { backgroundColor: "#FFF4E6" }]}>
        <Text style={styles.iconText}>{icon}</Text>
      </View>
    )}
    <View style={{ flex: 1 }}>
      <Text style={styles.radioTitle}>{title}</Text>
      {subtitle && <Text style={styles.radioSub}>{subtitle}</Text>}
    </View>
    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
      {selected && <View style={styles.radioInner} />}
    </View>
  </TouchableOpacity>
);

// Checkbox Row
export const PolicyCheckRow: React.FC<{
  label: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, checked, onToggle }) => (
  <TouchableOpacity
    style={styles.checkRow}
    activeOpacity={0.7}
    onPress={onToggle}
  >
    <View style={[styles.checkbox, checked && styles.checkboxActive]}>
      {checked && <Text style={styles.checkMark}>✓</Text>}
    </View>
    <Text style={styles.checkLabel}>{label}</Text>
  </TouchableOpacity>
);

// Info Callout Box
export const PolicyInfoBox: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.infoBox}>
    <Text style={styles.infoIcon}>ℹ️</Text>
    <Text style={styles.infoText}>{text}</Text>
  </View>
);

// Date Selector Field Box
export const PolicyDateField: React.FC<{
  label: string;
  value?: string;
  onPress?: () => void;
}> = ({ label, value, onPress }) => (
  <TouchableOpacity
    style={styles.dateField}
    activeOpacity={0.75}
    onPress={onPress}
  >
    <View style={styles.dateIconCircle}>
      <Text>📅</Text>
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.dateLabel}>{label}</Text>
      {value ? <Text style={styles.dateValue}>{value}</Text> : null}
    </View>
    <Text style={styles.calendarIcon}>🗓️</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { padding: 4 },
  backArrow: { fontSize: 20, color: "#212529" },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#212529" },
  stepCount: { fontSize: 13, fontWeight: "600", color: "#868E96" },
  progressTrack: {
    height: 3,
    backgroundColor: "#E9ECEF",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#E60050",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#F8F9FA",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: { fontSize: 16 },
  switchTitle: { fontSize: 14, fontWeight: "600", color: "#212529" },
  switchSubtitle: { fontSize: 11, color: "#868E96", marginTop: 2 },
  radioCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  radioCardSelected: {
    borderColor: "#E60050",
    backgroundColor: "#FFFFFF",
  },
  radioTitle: { fontSize: 14, fontWeight: "700", color: "#212529" },
  radioSub: { fontSize: 11, color: "#6C757D", marginTop: 2 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  radioOuterSelected: {
    borderColor: "#E60050",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E60050",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  checkboxActive: {
    backgroundColor: "#E60050",
    borderColor: "#E60050",
  },
  checkMark: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  checkLabel: { fontSize: 13, color: "#343A40" },
  infoBox: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 12,
    marginVertical: 14,
  },
  infoIcon: { marginRight: 8, fontSize: 16 },
  infoText: { flex: 1, fontSize: 12, color: "#6C757D", lineHeight: 17 },
  dateField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  dateIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  dateLabel: { fontSize: 12, color: "#6C757D" },
  dateValue: { fontSize: 14, fontWeight: "700", color: "#212529", marginTop: 2 },
  calendarIcon: { fontSize: 18, opacity: 0.6 },
});