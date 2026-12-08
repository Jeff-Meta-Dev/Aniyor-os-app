import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyInfoBox } from "../PolicyComponents";

export const Step10Conduct: React.FC<{
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Conduct & Spiritual Guidelines</Text>
    <Text style={styles.subtitle}>
      Set expected behaviour and spiritual guidelines.
    </Text>

    <PolicyCheckRow label="Follow Vaishnava etiquette" checked={checks["conduct.vaishnavaEtiquette"]} onToggle={() => onToggleCheck("conduct.vaishnavaEtiquette")} />
    <PolicyCheckRow label="Avoid non-vegetarian food" checked={checks["conduct.avoidNonVeg"]} onToggle={() => onToggleCheck("conduct.avoidNonVeg")} />
    <PolicyCheckRow label="No intoxication (alcohol / drugs)" checked={checks["conduct.noIntoxication"]} onToggle={() => onToggleCheck("conduct.noIntoxication")} />
    <PolicyCheckRow label="Maintain cleanliness" checked={checks["conduct.maintainCleanliness"]} onToggle={() => onToggleCheck("conduct.maintainCleanliness")} />
    <PolicyCheckRow label="Respect temple and local traditions" checked={checks["conduct.respectTempleTraditions"]} onToggle={() => onToggleCheck("conduct.respectTempleTraditions")} />

    <PolicyInfoBox text="Scheduled activities and sthal darshan are organized as part of the Yatra. Participants must follow announced timings, group movement and temple instructions." />

    <Text style={styles.sectionHeading}>Disciplinary Action</Text>
    <PolicyCheckRow label="Verbal or written warning" checked={checks["disciplinary.warning"]} onToggle={() => onToggleCheck("disciplinary.warning")} />
    <PolicyCheckRow label="Restriction from specific activities" checked={checks["disciplinary.restrictionFromActivities"]} onToggle={() => onToggleCheck("disciplinary.restrictionFromActivities")} />
    <PolicyCheckRow label="Removal from the yatra in serious cases" checked={checks["disciplinary.removalFromYatra"]} onToggle={() => onToggleCheck("disciplinary.removalFromYatra")} />

    {/* Quote Callout */}
    <View style={styles.quoteBox}>
      <Text style={styles.quoteIcon}>🌸</Text>
      <Text style={styles.quoteText}>
        “A yatra is not just a journey, it is a spiritual opportunity.”
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 14 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
  quoteBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    padding: 16,
    marginVertical: 14,
  },
  quoteIcon: { fontSize: 24, marginRight: 12 },
  quoteText: {
    flex: 1,
    fontSize: 13,
    fontStyle: "italic",
    color: "#495057",
    fontWeight: "600",
    lineHeight: 18,
  },
});