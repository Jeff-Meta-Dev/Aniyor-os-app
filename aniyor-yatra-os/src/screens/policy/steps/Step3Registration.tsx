import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyDateField } from "../PolicyComponents";

type RegistrationRule = "waitlist" | "lateReg" | "transfer";

export const Step3Registration: React.FC<{
  regType: "online" | "offline";
  rules: { waitlist: boolean; lateReg: boolean; transfer: boolean };
  onToggleRule: (k: RegistrationRule) => void;
  onChangeRegType: (t: "online" | "offline") => void;
}> = ({ regType, rules, onToggleRule, onChangeRegType }) => (
  <View>
    <Text style={styles.title}>Registration Policy</Text>
    <Text style={styles.subtitle}>
      Set the registration period, capacity and registration method.
    </Text>

    <PolicyDateField label="Registration Start Date" value="15 Oct 2026" />
    <PolicyDateField label="Registration End Date" value="05 Nov 2026" />

    {/* Capacity Card */}
    <View style={styles.capacityCard}>
      <View style={styles.capIconCircle}>
        <Text>👥</Text>
      </View>
      <View>
        <Text style={styles.capLabel}>Total Capacity</Text>
        <Text style={styles.capValue}>50</Text>
      </View>
    </View>
    <Text style={styles.hintText}>You can update this later if needed.</Text>

    <Text style={styles.sectionHeading}>Registration Type</Text>
    <View style={styles.typeToggleRow}>
      <TouchableOpacity
        style={[styles.typeBtn, regType === "online" && styles.typeBtnActive]}
        onPress={() => onChangeRegType("online")}
      >
        <Text style={{ marginRight: 6 }}>📄</Text>
        <Text style={[styles.typeText, regType === "online" && styles.typeTextActive]}>
          Online
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.typeBtn, regType === "offline" && styles.typeBtnActive]}
        onPress={() => onChangeRegType("offline")}
      >
        <Text style={{ marginRight: 6 }}>📍</Text>
        <Text style={[styles.typeText, regType === "offline" && styles.typeTextActive]}>
          Offline
        </Text>
      </TouchableOpacity>
    </View>

    <Text style={styles.sectionHeading}>Registration Rules</Text>
    <PolicyCheckRow
      label="Enable waiting list when capacity is reached"
      checked={rules.waitlist}
      onToggle={() => onToggleRule("waitlist")}
    />
    <PolicyCheckRow
      label="Allow late registration until 15 Oct 2026"
      checked={rules.lateReg}
      onToggle={() => onToggleRule("lateReg")}
    />
    <PolicyCheckRow
      label="Allow registration transfer with approval"
      checked={rules.transfer}
      onToggle={() => onToggleRule("transfer")}
    />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  capacityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
  },
  capIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#FFF4E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  capLabel: { fontSize: 11, color: "#868E96" },
  capValue: { fontSize: 16, fontWeight: "700", color: "#212529", marginTop: 2 },
  hintText: { fontSize: 11, color: "#868E96", marginTop: 4, marginBottom: 16 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
  typeToggleRow: {
    flexDirection: "row",
    backgroundColor: "#F1F3F5",
    borderRadius: 24,
    padding: 3,
    marginBottom: 20,
  },
  typeBtn: {
    flex: 1,
    height: 42,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  typeBtnActive: {
    backgroundColor: "#E60050",
  },
  typeText: { fontSize: 13, fontWeight: "600", color: "#495057" },
  typeTextActive: { color: "#FFFFFF" },
});