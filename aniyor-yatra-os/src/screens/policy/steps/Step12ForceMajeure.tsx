import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyInfoBox } from "../PolicyComponents";

export const Step12ForceMajeure: React.FC<{
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Force Majeure & Programme Changes</Text>
    <Text style={styles.subtitle}>
      Plan for events outside the organizing team's control.
    </Text>

    <Text style={styles.sectionHeading}>Covered Events</Text>
    <PolicyCheckRow label="Natural disasters" checked={checks["forceMajeure.naturalDisasters"]} onToggle={() => onToggleCheck("forceMajeure.naturalDisasters")} />
    <PolicyCheckRow label="Political unrest" checked={checks["forceMajeure.politicalUnrest"]} onToggle={() => onToggleCheck("forceMajeure.politicalUnrest")} />
    <PolicyCheckRow label="Weather conditions" checked={checks["forceMajeure.weatherConditions"]} onToggle={() => onToggleCheck("forceMajeure.weatherConditions")} />
    <PolicyCheckRow label="Government regulations" checked={checks["forceMajeure.governmentRegulations"]} onToggle={() => onToggleCheck("forceMajeure.governmentRegulations")} />

    <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Official Communication</Text>
    <PolicyCheckRow label="Yatra app" checked={checks["communication.yatraApp"]} onToggle={() => onToggleCheck("communication.yatraApp")} />
    <PolicyCheckRow label="Email" checked={checks["communication.email"]} onToggle={() => onToggleCheck("communication.email")} />
    <PolicyCheckRow label="SMS" checked={checks["communication.sms"]} onToggle={() => onToggleCheck("communication.sms")} />
    <PolicyCheckRow label="WhatsApp" checked={checks["communication.whatsapp"]} onToggle={() => onToggleCheck("communication.whatsapp")} />

    <PolicyInfoBox text="In such cases, the organizer may reschedule, modify or cancel the yatra with prior notice." />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});