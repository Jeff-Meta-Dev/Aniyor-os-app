import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow } from "../PolicyComponents";

export const Step14Liability: React.FC<{
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Liability & Complaints</Text>
    <Text style={styles.subtitle}>
      Set responsibilities, incident reporting and complaint handling.
    </Text>

    <Text style={styles.sectionHeading}>Liability</Text>
    <PolicyCheckRow label="Participant's own responsibility" checked={checks["liability.participantResponsibility"]} onToggle={() => onToggleCheck("liability.participantResponsibility")} />
    <PolicyCheckRow label="Not liable for personal loss" checked={checks["liability.noPersonalLossLiability"]} onToggle={() => onToggleCheck("liability.noPersonalLossLiability")} />
    <PolicyCheckRow label="Follow local laws and guidelines" checked={checks["liability.followLocalLaws"]} onToggle={() => onToggleCheck("liability.followLocalLaws")} />
    <PolicyCheckRow label="Report lost property to the yatra desk on the same day" checked={checks["liability.reportLostProperty"]} onToggle={() => onToggleCheck("liability.reportLostProperty")} />
    <PolicyCheckRow label="Escalate unresolved complaints to the organizing committee" checked={checks["liability.escalateComplaints"]} onToggle={() => onToggleCheck("liability.escalateComplaints")} />

    {/* Complaint Process Box */}
    <View style={styles.complaintBox}>
      <Text style={styles.warnIcon}>⚠️</Text>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.complaintTitle}>Complaint Process</Text>
        <Text style={styles.complaintSub}>Contact the organizer at</Text>
        <Text style={styles.contactHighlight}>+91 98765 43210</Text>
        <Text style={styles.complaintSub}>or email</Text>
        <Text style={styles.contactHighlight}>support@yatray.org</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
  complaintBox: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    padding: 16,
    marginTop: 14,
  },
  warnIcon: { fontSize: 20 },
  complaintTitle: { fontSize: 13, fontWeight: "700", color: "#212529" },
  complaintSub: { fontSize: 11, color: "#6C757D", marginTop: 2 },
  contactHighlight: { fontSize: 12, fontWeight: "700", color: "#C92A2A", marginVertical: 1 },
});