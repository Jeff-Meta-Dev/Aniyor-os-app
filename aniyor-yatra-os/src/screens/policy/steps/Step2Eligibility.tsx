import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyRadioCard } from "../PolicyComponents";

export const Step2Eligibility: React.FC<{
  eligibility: string;
  minAge: string;
  maxAge: string;
  onChange: (fields: any) => void;
}> = ({ eligibility, minAge, maxAge, onChange }) => (
  <View>
    <Text style={styles.title}>Eligibility Policy</Text>
    <Text style={styles.subtitle}>
      Define who can participate and the requirements they must fulfil.
    </Text>

    <PolicyRadioCard
      icon="📍"
      title="Open to All"
      subtitle="Anyone can register (subject to terms)"
      selected={eligibility === "open"}
      onSelect={() => onChange({ eligibility: "open" })}
    />
    <PolicyRadioCard
      icon="👥"
      title="Members Only"
      subtitle="Only existing members"
      selected={eligibility === "members"}
      onSelect={() => onChange({ eligibility: "members" })}
    />
    <PolicyRadioCard
      icon="⭕"
      title="Age Restricted"
      subtitle="Specify age range"
      selected={eligibility === "age"}
      onSelect={() => onChange({ eligibility: "age" })}
    />

    {eligibility === "age" && (
      <View style={styles.ageBox}>
        <Text style={styles.ageBoxTitle}>ℹ️ Age Range (Optional)</Text>
        <View style={styles.ageRow}>
          <View style={styles.ageCol}>
            <Text style={styles.ageLabel}>Min age</Text>
            <TextInput
              style={styles.ageInput}
              keyboardType="number-pad"
              value={minAge}
              onChangeText={(v) => onChange({ minAge: v })}
            />
          </View>
          <View style={styles.ageCol}>
            <Text style={styles.ageLabel}>Max age</Text>
            <TextInput
              style={styles.ageInput}
              keyboardType="number-pad"
              value={maxAge}
              onChangeText={(v) => onChange({ maxAge: v })}
            />
          </View>
        </View>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  ageBox: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
  },
  ageBoxTitle: { fontSize: 12, color: "#6C757D", fontWeight: "600", marginBottom: 10 },
  ageRow: { flexDirection: "row", gap: 12 },
  ageCol: { flex: 1 },
  ageLabel: { fontSize: 11, color: "#868E96", marginBottom: 4 },
  ageInput: {
    height: 44,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#212529",
  },
});