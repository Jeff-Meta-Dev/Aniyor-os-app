import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyInfoBox, PolicyRadioCard } from "../PolicyComponents";

export const Step6Cancellation: React.FC<{
  refundModel: string;
  onSelectModel: (m: string) => void;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ refundModel, onSelectModel, checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Cancellation & Refund Policy</Text>
    <Text style={styles.subtitle}>
      Choose one refund model and its key deadlines.
    </Text>

    <Text style={styles.sectionHeading}>Refund Model</Text>
    <PolicyRadioCard
      title="Strict (No refund after start date)"
      selected={refundModel === "strict"}
      onSelect={() => onSelectModel("strict")}
    />
    <PolicyRadioCard
      title="Partial refund (based on timeline)"
      selected={refundModel === "partial"}
      onSelect={() => onSelectModel("partial")}
    />
    <PolicyRadioCard
      title="Full refund (before deadline)"
      selected={refundModel === "full"}
      onSelect={() => onSelectModel("full")}
    />

    {/* Key Deadlines Box */}
    <View style={styles.deadlineBox}>
      <Text style={styles.deadlineTitle}>Key Deadlines</Text>

      <View style={styles.deadlineRow}>
        <Text style={styles.dlIcon}>📅</Text>
        <Text style={styles.dlText}>90% refund until</Text>
        <TextInput style={styles.dlInput} placeholder="e.g. 25 Oct" placeholderTextColor="#ADB5BD" />
      </View>

      <View style={styles.deadlineRow}>
        <Text style={styles.dlIcon}>⭕</Text>
        <Text style={styles.dlText}>50% refund until</Text>
        <TextInput style={styles.dlInput} placeholder="e.g. 05 Nov" placeholderTextColor="#ADB5BD" />
      </View>

      <View style={styles.deadlineRow}>
        <Text style={styles.dlIcon}>📍</Text>
        <Text style={styles.dlText}>After the second deadline</Text>
        <Text style={styles.noRefundText}>No refund</Text>
      </View>
    </View>

    <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Refund Conditions</Text>
    <PolicyCheckRow label="Deduct bank or payment gateway charges" checked={checks["refund.deductGatewayCharges"]} onToggle={() => onToggleCheck("refund.deductGatewayCharges")} />
    <PolicyCheckRow label="Exceptional requests require organizer approval" checked={checks["refund.exceptionalApprovalRequired"]} onToggle={() => onToggleCheck("refund.exceptionalApprovalRequired")} />

    <PolicyInfoBox text="Approved refunds will be processed within 15 working days." />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 14 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 8 },
  deadlineBox: {
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    padding: 14,
    marginTop: 6,
  },
  deadlineTitle: { fontSize: 13, fontWeight: "700", color: "#212529", marginBottom: 12 },
  deadlineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  dlIcon: { marginRight: 8 },
  dlText: { flex: 1, fontSize: 12, color: "#495057" },
  dlInput: {
    width: 100,
    height: 34,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    paddingHorizontal: 8,
    fontSize: 12,
  },
  noRefundText: { fontSize: 12, fontWeight: "600", color: "#868E96" },
});