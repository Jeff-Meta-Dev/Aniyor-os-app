import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyDateField, PolicySwitchRow } from "../PolicyComponents";

type InclusionKey =
  | "accommodation"
  | "mainTravel"
  | "localTransport"
  | "yatraKit"
  | "activities"
  | "food";

export const Step1General: React.FC<{
  yatraName: string;
  inclusions: Record<InclusionKey, boolean>;
  onToggleInclusion: (k: InclusionKey) => void;
}> = ({ yatraName, inclusions, onToggleInclusion }) => (
  <View>
    <Text style={styles.title}>General Configuration</Text>
    <Text style={styles.subtitle}>
      Confirm the event facts and policy support contact.
    </Text>

    {/* Pre-filled info card */}
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <Text style={{ fontSize: 18 }}>📄</Text>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.miniLabel}>Yatra information</Text>
          <Text style={styles.boldTitle}>{yatraName || "Vrindavan Dham Yatra"}</Text>
          <Text style={styles.dimSub}>12–18 Nov 2026 · 50 participants</Text>
        </View>
        <View style={styles.badgePre}>
          <Text style={styles.badgePreText}>Pre-filled</Text>
        </View>
      </View>
    </View>

    {/* Inclusions Card */}
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.boldTitle}>Reconfirm package inclusions</Text>
          <Text style={styles.dimSub}>Carried forward from Yatra setup</Text>
        </View>
        <View style={styles.badgePre}>
          <Text style={styles.badgePreText}>Pre-filled</Text>
        </View>
      </View>
      <Text style={styles.descText}>
        Please check what the organizer will provide. These choices will be stated in the final policy.
      </Text>

      <PolicySwitchRow
        icon="🏨"
        title="Accommodation"
        subtitle={inclusions.accommodation ? "Included" : "Excluded"}
        value={!!inclusions.accommodation}
        onValueChange={() => onToggleInclusion("accommodation")}
      />
      <PolicySwitchRow
        icon="🚆"
        title="Travel to & from Vrindavan"
        subtitle={inclusions.mainTravel ? "Included" : "Excluded"}
        value={!!inclusions.mainTravel}
        onValueChange={() => onToggleInclusion("mainTravel")}
      />
      <PolicySwitchRow
        icon="🚌"
        title="Local transport"
        subtitle={inclusions.localTransport ? "Included" : "Excluded"}
        value={!!inclusions.localTransport}
        onValueChange={() => onToggleInclusion("localTransport")}
      />
      <PolicySwitchRow
        icon="🎒"
        title="Yatra kit"
        subtitle={inclusions.yatraKit ? "Included" : "Excluded"}
        value={!!inclusions.yatraKit}
        onValueChange={() => onToggleInclusion("yatraKit")}
      />
      <PolicySwitchRow
        icon="🏛️"
        title="Activities & sthal darshan"
        subtitle={inclusions.activities ? "Included" : "Excluded"}
        value={!!inclusions.activities}
        onValueChange={() => onToggleInclusion("activities")}
      />
      <PolicySwitchRow
        icon="🍱"
        title="Food & prasadam"
        subtitle={inclusions.food ? "Included" : "Excluded"}
        value={!!inclusions.food}
        onValueChange={() => onToggleInclusion("food")}
      />
    </View>

    <Text style={[styles.title, { fontSize: 16, marginTop: 14 }]}>Policy details</Text>
    <PolicyDateField label="Effective Date" value="10 Oct 2026" />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 14,
    marginBottom: 14,
  },
  cardHeaderRow: { flexDirection: "row", alignItems: "center" },
  miniLabel: { fontSize: 11, color: "#868E96" },
  boldTitle: { fontSize: 15, fontWeight: "700", color: "#212529" },
  dimSub: { fontSize: 12, color: "#6C757D", marginTop: 2 },
  badgePre: {
    backgroundColor: "#E6FCF5",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgePreText: { color: "#0CA678", fontSize: 10, fontWeight: "700" },
  descText: { fontSize: 11, color: "#6C757D", marginVertical: 10, lineHeight: 16 },
});