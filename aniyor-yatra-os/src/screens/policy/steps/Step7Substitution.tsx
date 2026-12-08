import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyInfoBox, PolicySwitchRow } from "../PolicyComponents";

export const Step7Substitution: React.FC<{
  allowSub: boolean;
  onToggleSub: (val: boolean) => void;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ allowSub, onToggleSub, checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Substitution Policy</Text>
    <Text style={styles.subtitle}>
      Decide whether a registered participant can be replaced.
    </Text>

    <PolicySwitchRow
      title="Allow Substitution"
      value={allowSub}
      onValueChange={onToggleSub}
    />

    <Text style={[styles.sectionHeading, { marginTop: 16 }]}>Conditions</Text>
    <PolicyCheckRow label="Only to immediate family" checked={checks["substitution.immediateFamilyOnly"]} onToggle={() => onToggleCheck("substitution.immediateFamilyOnly")} />
    <PolicyCheckRow label="With prior approval" checked={checks["substitution.priorApprovalRequired"]} onToggle={() => onToggleCheck("substitution.priorApprovalRequired")} />
    <PolicyCheckRow label="No additional fee" checked={checks["substitution.noAdditionalFee"]} onToggle={() => onToggleCheck("substitution.noAdditionalFee")} />
    <PolicyCheckRow label="Replacement must pass eligibility verification" checked={checks["substitution.eligibilityVerification"]} onToggle={() => onToggleCheck("substitution.eligibilityVerification")} />

    <PolicyInfoBox text="Substitution requests must be made at least 7 days before the yatra start date." />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 14 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});