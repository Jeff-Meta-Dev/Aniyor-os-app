import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicySwitchRow } from "../PolicyComponents";

export const Step11ChildrenHealth: React.FC<{
  requireMedAssistance: boolean;
  onToggleMed: (val: boolean) => void;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ requireMedAssistance, onToggleMed, checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Children, Health & Safety</Text>
    <Text style={styles.subtitle}>
      Set consent, emergency and accessibility requirements.
    </Text>

    <Text style={styles.sectionHeading}>Children & Consent</Text>
    <PolicyCheckRow label="Parent or guardian consent for minors" checked={checks["children.minorGuardianConsent"]} onToggle={() => onToggleCheck("children.minorGuardianConsent")} />

    <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Health Requirements</Text>
    <PolicyCheckRow label="Self-declaration of fitness" checked={checks["health.fitnessDeclaration"]} onToggle={() => onToggleCheck("health.fitnessDeclaration")} />
    <PolicyCheckRow label="Carry basic medicines" checked={checks["health.carryMedicines"]} onToggle={() => onToggleCheck("health.carryMedicines")} />
    <PolicyCheckRow label="Emergency contact details" checked={checks["health.emergencyContacts"]} onToggle={() => onToggleCheck("health.emergencyContacts")} />
    <PolicyCheckRow label="Personal medical or travel insurance required" checked={checks["health.insuranceRequired"]} onToggle={() => onToggleCheck("health.insuranceRequired")} />
    <PolicyCheckRow label="Accessibility requests due by 30 Sep 2026" checked={checks["health.accessibilityRequests"]} onToggle={() => onToggleCheck("health.accessibilityRequests")} />

    <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Special Assistance</Text>
    <PolicySwitchRow
      title="Require medical assistance"
      value={requireMedAssistance}
      onValueChange={onToggleMed}
    />

    <View style={styles.warnBox}>
      <Text style={{ fontSize: 16, marginRight: 8 }}>⚠️</Text>
      <Text style={styles.warnText}>
        Participants with serious health conditions should inform the organizer in advance.
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
  warnBox: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  warnText: { flex: 1, fontSize: 11, color: "#92400E", lineHeight: 16 },
});