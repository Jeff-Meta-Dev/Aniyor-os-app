import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";

interface Props {
  visible: boolean;
  onClose: () => void;
  onPublish: () => void;
  state: any;
}

export const FullPolicyPreviewModal: React.FC<Props> = ({
  visible,
  onClose,
  onPublish,
  state,
}) => {
  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.modalContainer}>
        {/* Top App Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Full Policy Preview</Text>
          <View style={styles.draftBadge}>
            <Text style={styles.draftText}>Draft</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          {/* Dark Header Hero Card */}
          <View style={styles.heroCard}>
            <Text style={styles.heroPreTitle}>VRINDAVAN DHAM YATRA</Text>
            <Text style={styles.heroMainTitle}>Policies & Guidelines</Text>
            <Text style={styles.heroDatePlace}>
              12–18 November 2026 · Vrindavan, Uttar Pradesh
            </Text>

            <View style={styles.divider} />

            <View style={styles.heroGrid}>
              <View style={styles.heroCol}>
                <Text style={styles.heroLabel}>PACKAGE FEE</Text>
                <Text style={styles.heroValue}>₹18,000 per person</Text>
              </View>
              <View style={styles.heroCol}>
                <Text style={styles.heroLabel}>CAPACITY</Text>
                <Text style={styles.heroValue}>50 participants</Text>
              </View>
            </View>

            <View style={[styles.heroGrid, { marginTop: 12 }]}>
              <View style={styles.heroCol}>
                <Text style={styles.heroLabel}>VERSION</Text>
                <Text style={styles.heroValue}>1.0 · Effective 1 Oct 2026</Text>
              </View>
              <View style={styles.heroCol}>
                <Text style={styles.heroLabel}>POLICY CONTACT</Text>
                <Text style={styles.heroValue}>Yatra Organizer</Text>
              </View>
            </View>
          </View>

          {/* Section 01: Eligibility */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>01</Text>
              </View>
              <Text style={styles.sectionTitle}>Eligibility Policy</Text>
            </View>
            <Text style={styles.sectionIntro}>
              Participation in this Yatra is subject to the eligibility requirements established by the organizing team. All participants must meet the applicable spiritual, behavioural, age-related and administrative requirements.
            </Text>
            <Text style={styles.bulletItem}>• Eligibility: {state.eligibility === "open" ? "Open to All" : "Restricted"}.</Text>
            <Text style={styles.bulletItem}>• Participants must be between {state.minAge} and {state.maxAge} years of age unless an exception is approved.</Text>
            <Text style={styles.bulletItem}>• Participants must respect Vaishnava etiquette, the four regulative principles and the published programme.</Text>
            <Text style={styles.bulletItem}>• A parent or guardian must consent for every participant under 18 years of age.</Text>
          </View>

          {/* Section 02: Registration */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>02</Text>
              </View>
              <Text style={styles.sectionTitle}>Registration Policy</Text>
            </View>
            <Text style={styles.sectionIntro}>
              Participants must complete registration through the designated {state.regType} process within the prescribed period. Registration is confirmed only after all mandatory information and applicable payments have been received and confirmation has been issued by the organizing team.
            </Text>
            <Text style={styles.bulletItem}>• Waiting list will be enabled once capacity of 50 is reached.</Text>
            <Text style={styles.bulletItem}>• Registration transfers are permitted with prior organizer approval.</Text>
          </View>

          {/* Section 03: Fees & Payment */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>03</Text>
              </View>
              <Text style={styles.sectionTitle}>Fees & Payment Policy</Text>
            </View>
            <Text style={styles.sectionIntro}>
              The total cost is ₹18,000 per yatri. All accepted payment gateways (UPI, Bank Transfer, Cards) require prompt compliance with stated deadlines.
            </Text>
          </View>

          {/* Section 04: Cancellation & Refund */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>04</Text>
              </View>
              <Text style={styles.sectionTitle}>Cancellation & Refund</Text>
            </View>
            <Text style={styles.bulletItem}>• Model: Strict. No refunds permitted after Yatra departure.</Text>
            <Text style={styles.bulletItem}>• 90% refund available before deadline 1.</Text>
            <Text style={styles.bulletItem}>• Deduct applicable gateway & transaction processing fees.</Text>
          </View>

          {/* Section 05: Conduct & Spiritual Guidelines */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.numBadge}>
                <Text style={styles.numBadgeText}>05</Text>
              </View>
              <Text style={styles.sectionTitle}>Conduct & Guidelines</Text>
            </View>
            <Text style={styles.sectionIntro}>
              “A yatra is not just a journey, it is a spiritual opportunity.” Cleanliness, pure vegetarian diets, temple traditions, and devotional decorum are mandatory across all destinations.
            </Text>
          </View>
        </ScrollView>

        {/* Modal Bottom Bar */}
        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.footerBackBtn} onPress={onClose}>
            <Text style={styles.footerBackText}>← Back to review</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerPublishBtn} onPress={onPublish}>
            <Text style={styles.sendIcon}>🚀</Text>
            <Text style={styles.footerPublishText}>Publish Policy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderColor: "#E9ECEF",
  },
  backBtn: { padding: 4 },
  backArrow: { fontSize: 20, color: "#212529" },
  navTitle: { fontSize: 16, fontWeight: "700", color: "#212529" },
  draftBadge: {
    backgroundColor: "#FFF4E6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  draftText: { color: "#D9480F", fontSize: 11, fontWeight: "700" },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: "#495057",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  heroPreTitle: {
    fontSize: 10,
    letterSpacing: 1,
    color: "#FF8787",
    fontWeight: "800",
  },
  heroMainTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 4,
  },
  heroDatePlace: {
    fontSize: 12,
    color: "#CED4DA",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    marginVertical: 14,
  },
  heroGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  heroCol: { flex: 1 },
  heroLabel: { fontSize: 9, color: "#ADB5BD", fontWeight: "700", letterSpacing: 0.5 },
  heroValue: { fontSize: 12, color: "#FFFFFF", fontWeight: "600", marginTop: 2 },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 18,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  numBadgeText: { fontSize: 12, fontWeight: "800", color: "#E60050" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#212529" },
  sectionIntro: { fontSize: 12, color: "#6C757D", lineHeight: 18, marginBottom: 8 },
  bulletItem: { fontSize: 12, color: "#495057", lineHeight: 18, marginVertical: 2 },
  modalFooter: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#E9ECEF",
    backgroundColor: "#FFFFFF",
    gap: 12,
  },
  footerBackBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  footerBackText: { fontSize: 13, fontWeight: "600", color: "#212529" },
  footerPublishBtn: {
    flex: 2,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E60050",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sendIcon: { marginRight: 6, fontSize: 14 },
  footerPublishText: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
});