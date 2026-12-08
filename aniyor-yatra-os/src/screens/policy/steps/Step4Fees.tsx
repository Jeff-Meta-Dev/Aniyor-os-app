import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyDateField } from "../PolicyComponents";

export const Step4Fees: React.FC<{
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Fees & Payment Policy</Text>
    <Text style={styles.subtitle}>
      Set the payment structure, methods and deadlines.
    </Text>

    {/* Fee Card */}
    <View style={styles.feeCard}>
      <View style={styles.rupeeCircle}>
        <Text style={styles.rupeeSymbol}>₹</Text>
      </View>
      <View>
        <Text style={styles.feeLabel}>Yatra Fee (per person)</Text>
        <Text style={styles.feeValue}>₹18000</Text>
      </View>
    </View>

    <Text style={styles.sectionHeading}>Payment Options</Text>
    <PolicyCheckRow label="UPI (Preferred)" checked={checks["fees.payment.upi"]} onToggle={() => onToggleCheck("fees.payment.upi")} />
    <PolicyCheckRow label="Bank Transfer" checked={checks["fees.payment.bankTransfer"]} onToggle={() => onToggleCheck("fees.payment.bankTransfer")} />
    <PolicyCheckRow label="Credit / Debit Card" checked={checks["fees.payment.card"]} onToggle={() => onToggleCheck("fees.payment.card")} />

    <Text style={[styles.sectionHeading, { marginTop: 12 }]}>Payment Deadlines</Text>
    <PolicyDateField label="Initial Payment" value="20 Oct 2026" />
    <PolicyDateField label="Full Payment" value="05 Nov 2026" />

    <Text style={[styles.sectionHeading, { marginTop: 12 }]}>Package Inclusions</Text>
    <PolicyCheckRow label="Accommodation" checked={checks["fees.inclusion.accommodation"]} onToggle={() => onToggleCheck("fees.inclusion.accommodation")} />
    <PolicyCheckRow label="Meals and prasadam" checked={checks["fees.inclusion.meals"]} onToggle={() => onToggleCheck("fees.inclusion.meals")} />
    <PolicyCheckRow label="Travel to and from Vrindavan" checked={checks["fees.inclusion.mainTravel"]} onToggle={() => onToggleCheck("fees.inclusion.mainTravel")} />
    <PolicyCheckRow label="Local transportation" checked={checks["fees.inclusion.localTransport"]} onToggle={() => onToggleCheck("fees.inclusion.localTransport")} />
    <PolicyCheckRow label="Yatra kit" checked={checks["fees.inclusion.yatraKit"]} onToggle={() => onToggleCheck("fees.inclusion.yatraKit")} />
    <PolicyCheckRow label="Activities and sthal darshan" checked={checks["fees.inclusion.activities"]} onToggle={() => onToggleCheck("fees.inclusion.activities")} />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  feeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  rupeeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  rupeeSymbol: { fontSize: 22, fontWeight: "700", color: "#E60050" },
  feeLabel: { fontSize: 12, color: "#6C757D" },
  feeValue: { fontSize: 24, fontWeight: "800", color: "#E60050", marginTop: 2 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});