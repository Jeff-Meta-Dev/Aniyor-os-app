import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicySwitchRow } from "../PolicyComponents";

export const Step13Privacy: React.FC<{
  allowPromo: boolean;
  shareContact: boolean;
  keepConfidential: boolean;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  onTogglePromo: (v: boolean) => void;
  onToggleContact: (v: boolean) => void;
  onToggleConfidential: (v: boolean) => void;
}> = ({
  allowPromo,
  shareContact,
  keepConfidential,
  checks,
  onToggleCheck,
  onTogglePromo,
  onToggleContact,
  onToggleConfidential,
}) => (
  <View>
    <Text style={styles.title}>Photography, Privacy & Communication</Text>
    <Text style={styles.subtitle}>
      Set media consent, communication and data handling.
    </Text>

    <Text style={styles.sectionHeading}>Media Consent</Text>
    <PolicySwitchRow
      icon="👁️"
      title="Allow photos and videos for promotion"
      value={allowPromo}
      onValueChange={onTogglePromo}
    />
    <View style={{ marginTop: 8 }}>
      <PolicyCheckRow label="Obtain separate promotional image consent" checked={checks["privacy.separatePromoConsent"]} onToggle={() => onToggleCheck("privacy.separatePromoConsent")} />
      <PolicyCheckRow label="No photography inside sanctums or during restricted aarti" checked={checks["privacy.noPhotographyInSanctum"]} onToggle={() => onToggleCheck("privacy.noPhotographyInSanctum")} />
    </View>

    <Text style={[styles.sectionHeading, { marginTop: 18 }]}>Privacy</Text>
    <PolicySwitchRow
      icon="👥"
      title="Share contact details with group"
      value={shareContact}
      onValueChange={onToggleContact}
    />
    <PolicySwitchRow
      icon="🔒"
      title="Keep participant data confidential"
      value={keepConfidential}
      onValueChange={onToggleConfidential}
    />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});