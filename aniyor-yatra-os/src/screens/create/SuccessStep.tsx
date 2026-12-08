import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";

interface Props {
  yatraName: string;
  yatraId: string;
  destination: string;
  datesText: string;
  onGoHome: () => void;
}

export const SuccessStep: React.FC<Props> = ({
  yatraName,
  yatraId,
  destination,
  datesText,
  onGoHome,
}) => {
  const {push}=useNav();
  return (
    <View style={styles.container}>
      {/* Top Banner Box */}
      <View style={styles.cardHeader}>
        <Text style={styles.titleTop}>YOUR YATRA IS CREATED</Text>
        <Text style={styles.subtitleTop}>The Basics Are In Place,</Text>

        <View style={styles.greenBadge}>
          <Text style={styles.greenCheck}>✓</Text>
        </View>

        <Text style={styles.yatraName}>{yatraName || "Vrindavan Yatra"}</Text>
        <Text style={styles.dates}>{datesText}</Text>
        <Text style={styles.location}>📍 {destination}</Text>

        {/* Progress bar */}
        <View style={styles.progressRow}>
          <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
          </View>
          <Text style={styles.percentText}>25%</Text>
        </View>
        <Text style={styles.completeHint}>
          Complete the next steps to get your Yatra ready
        </Text>
      </View>

      <Text style={styles.nextHeading}>What would you like to do next?</Text>
      <Text style={styles.nextSub}>
        Choose a step to continue setting up your Yatra
      </Text>

      {/* Action 1 */}
      <TouchableOpacity style={styles.actionBtnPrimary} activeOpacity={0.85}
      onPress={() => push("ExperienceSelection", { yatraId, yatraTitle: yatraName })}>
        <Text style={styles.actionIcon}>📖</Text>
        <View style={styles.actionTextCol}>
          <Text style={styles.actionBtnTitle}>Start Building Itineraries</Text>
          <Text style={styles.actionBtnSub}>
            Add places, activities and the day-wise schedule.
          </Text>
        </View>
      </TouchableOpacity>

      {/* Action 2 */}
      <TouchableOpacity style={styles.actionBtnSecondary} activeOpacity={0.85} 
      onPress={() => push("PolicyBuilder", { yatraId, yatraTitle: yatraName })}>
        <Text style={styles.actionIconSecondary}>📋</Text>
        <View style={styles.actionTextCol}>
          <Text style={styles.actionBtnTitleSecondary}>Set Yatra Policies</Text>
          <Text style={styles.actionBtnSubSecondary}>
            Define cancellation, refunds and participant guidelines.
          </Text>
        </View>
      </TouchableOpacity>

      {/* Action 3 */}
      <TouchableOpacity style={styles.actionBtnSecondary} activeOpacity={0.85}>
        <Text style={styles.actionIconSecondary}>🍴</Text>
        <View style={styles.actionTextCol}>
          <Text style={styles.actionBtnTitleSecondary}>Book Services</Text>
          <Text style={styles.actionBtnSubSecondary}>
            Book travel, food, accommodation, transport etc.
          </Text>
        </View>
      </TouchableOpacity>

      {/* Go To Home Button */}
      <TouchableOpacity style={styles.homeBtn} onPress={onGoHome}>
        <Text style={styles.homeBtnText}>Go To Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  cardHeader: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  titleTop: {
    fontSize: 16,
    fontWeight: "800",
    color: "#087F5B",
    letterSpacing: 0.5,
  },
  subtitleTop: {
    fontSize: 11,
    color: "#868E96",
    marginTop: 4,
  },
  greenBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#20C997",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 14,
  },
  greenCheck: {
    fontSize: 24,
    color: "#FFFFFF",
    fontWeight: "800",
  },
  yatraName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#212529",
  },
  dates: {
    fontSize: 12,
    color: "#495057",
    marginTop: 4,
  },
  location: {
    fontSize: 12,
    color: "#6C757D",
    marginTop: 4,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "80%",
    marginTop: 16,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: "#E9ECEF",
    borderRadius: 3,
    overflow: "hidden",
    marginRight: 8,
  },
  progressBarFill: {
    width: "25%",
    height: "100%",
    backgroundColor: "#E60050",
  },
  percentText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#495057",
  },
  completeHint: {
    fontSize: 10,
    color: "#868E96",
    marginTop: 6,
  },
  nextHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#212529",
  },
  nextSub: {
    fontSize: 12,
    color: "#6C757D",
    marginTop: 2,
    marginBottom: 12,
  },
  actionBtnPrimary: {
    backgroundColor: "#E60050",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  actionTextCol: {
    flex: 1,
  },
  actionBtnTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  actionBtnSub: {
    color: "#FFE3EC",
    fontSize: 11,
    marginTop: 2,
  },
  actionBtnSecondary: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CED4DA",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  actionIconSecondary: {
    fontSize: 18,
    marginRight: 10,
  },
  actionBtnTitleSecondary: {
    color: "#212529",
    fontSize: 14,
    fontWeight: "700",
  },
  actionBtnSubSecondary: {
    color: "#6C757D",
    fontSize: 11,
    marginTop: 2,
  },
  homeBtn: {
    marginTop: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  homeBtnText: {
    color: "#E60050",
    fontSize: 16,
    fontWeight: "700",
  },
});