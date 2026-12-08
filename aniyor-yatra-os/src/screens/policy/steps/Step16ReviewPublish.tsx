import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/Text";

export const Step16ReviewPublish: React.FC<{
  yatraName: string;
  datesText: string;
  capacity: number;
  totalFee: string;
  onOpenPreview: () => void;
}> = ({ yatraName, datesText, capacity, totalFee, onOpenPreview }) => (
  <View>
    <Text style={styles.title}>Review & Publish</Text>
    <Text style={styles.subtitle}>
      Resolve checks, review the summary and publish.
    </Text>

    {/* All sections completed Card */}
    <View style={styles.doneBanner}>
      <View style={styles.greenCheckBadge}>
        <Text style={styles.whiteCheck}>✓</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.doneTitle}>All sections completed</Text>
        <Text style={styles.doneSub}>Your policy is ready to be published</Text>
      </View>
    </View>

    <Text style={styles.sectionHeading}>Policy Summary</Text>
    <View style={styles.table}>
      <View style={styles.tableRow}>
        <Text style={styles.th}>Yatra Name</Text>
        <Text style={styles.td}>{yatraName || "Vrindavan Dham Yatra"}</Text>
      </View>
      <View style={styles.tableRow}>
        <Text style={styles.th}>Dates</Text>
        <Text style={styles.td}>{datesText || "12 – 18 Nov 2026"}</Text>
      </View>
      <View style={styles.tableRow}>
        <Text style={styles.th}>Capacity</Text>
        <Text style={styles.td}>{capacity || 50}</Text>
      </View>
      <View style={styles.tableRow}>
        <Text style={styles.th}>Total Fee</Text>
        <Text style={[styles.td, { fontWeight: "700" }]}>{totalFee || "₹ 18,000"}</Text>
      </View>
    </View>

    {/* Open Full Preview Modal Button */}
    <TouchableOpacity
      style={styles.openPreviewBtn}
      activeOpacity={0.8}
      onPress={onOpenPreview}
    >
      <Text style={styles.eyeIcon}>👁️</Text>
      <Text style={styles.openPreviewText}>Open Full Policy Preview</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 16 },
  doneBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4FDF9",
    borderWidth: 1,
    borderColor: "#D3F9D8",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  greenCheckBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2B8A3E",
    alignItems: "center",
    justifyContent: "center",
  },
  whiteCheck: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  doneTitle: { fontSize: 13, fontWeight: "700", color: "#2B8A3E" },
  doneSub: { fontSize: 11, color: "#6C757D", marginTop: 2 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 8 },
  table: {
    borderTopWidth: 1,
    borderColor: "#F1F3F5",
    marginBottom: 24,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#F1F3F5",
  },
  th: { fontSize: 12, color: "#868E96" },
  td: { fontSize: 12, fontWeight: "600", color: "#212529" },
  openPreviewBtn: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E60050",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  eyeIcon: { fontSize: 16, marginRight: 8 },
  openPreviewText: { fontSize: 13, fontWeight: "700", color: "#E60050" },
});