import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyDateField } from "../PolicyComponents";

export const Step8Travel: React.FC<{
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Travel & Transportation Policy</Text>
    <Text style={styles.subtitle}>
      Set travel responsibility, transport and reporting rules.
    </Text>

    {/* Self Arranged Box */}
    <View style={styles.bannerBox}>
      <Text style={styles.iconPink}>✈️</Text>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.bannerTitle}>Main travel is self-arranged</Text>
        <Text style={styles.bannerSub}>
          Each yatri must arrange and pay for their own travel to Vrindavan and return journey.
        </Text>
      </View>
    </View>

    {/* Warning Box */}
    <View style={styles.warnBox}>
      <Text style={{ fontSize: 16, marginRight: 8 }}>⚠️</Text>
      <Text style={styles.warnText}>
        The organizer is not responsible for delays, cancellations, missed connections, fare changes, baggage loss or any resulting missed Yatra activity.
      </Text>
    </View>

    <Text style={styles.sectionHeading}>Local Transport</Text>
    <PolicyCheckRow label="Airport or station pickup and drop" checked={checks["travel.pickupDrop"]} onToggle={() => onToggleCheck("travel.pickupDrop")} />
    <PolicyCheckRow label="Transport for scheduled Yatra movements" checked={checks["travel.scheduledMovements"]} onToggle={() => onToggleCheck("travel.scheduledMovements")} />

    <PolicyDateField label="Reporting Deadline" value="12 Nov 2026, 08:00 AM" />

    <PolicyCheckRow label="Missed group transport is self-arranged at participant's cost" checked={checks["travel.missedTransportSelfArranged"]} onToggle={() => onToggleCheck("travel.missedTransportSelfArranged")} />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 14 },
  bannerBox: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  iconPink: { fontSize: 20 },
  bannerTitle: { fontSize: 13, fontWeight: "700", color: "#92400E" },
  bannerSub: { fontSize: 11, color: "#6C757D", marginTop: 2, lineHeight: 16 },
  warnBox: {
    flexDirection: "row",
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  warnText: { flex: 1, fontSize: 11, color: "#B45309", lineHeight: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});