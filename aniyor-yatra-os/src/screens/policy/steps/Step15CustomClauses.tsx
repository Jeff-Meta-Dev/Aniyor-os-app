import React, { useState } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyInfoBox, PolicySwitchRow } from "../PolicyComponents";

export const Step15CustomClauses: React.FC<{
  clauses: { id: string; label: string; enabled: boolean }[];
  onToggleClause: (id: string) => void;
  onAddClause: (text: string) => void;
}> = ({ clauses, onToggleClause, onAddClause }) => {
  const [newClause, setNewClause] = useState("");

  const handleAdd = () => {
    if (!newClause.trim()) return;
    onAddClause(newClause.trim());
    setNewClause("");
  };

  return (
    <View>
      <Text style={styles.title}>Miscellaneous & Custom Clauses</Text>
      <Text style={styles.subtitle}>
        Add any additional terms and conditions.
      </Text>

      <PolicyInfoBox text="One standard Yatra kit will be provided per registered participant. Contents are fixed, subject to availability and not replaceable if lost." />

      <Text style={styles.sectionHeading}>Additional Clauses</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.textInput}
          placeholder="Write a custom policy clause"
          placeholderTextColor="#ADB5BD"
          value={newClause}
          onChangeText={setNewClause}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnIcon}>＋</Text>
          <Text style={styles.addBtnText}>Add clause</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 12 }}>
        {clauses.map((item, index) => (
          <View key={item.id} style={styles.clauseItemRow}>
            <Text style={styles.clauseIndex}>{index + 1}.</Text>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <PolicySwitchRow
                title={item.label}
                value={item.enabled}
                onValueChange={() => onToggleClause(item.id)}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 12 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  textInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    fontSize: 13,
  },
  addBtn: {
    height: 44,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
  },
  addBtnIcon: { fontSize: 14, color: "#E60050", marginRight: 4, fontWeight: "800" },
  addBtnText: { fontSize: 12, fontWeight: "700", color: "#E60050" },
  clauseItemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  clauseIndex: {
    fontSize: 12,
    color: "#6C757D",
    width: 20,
  },
});