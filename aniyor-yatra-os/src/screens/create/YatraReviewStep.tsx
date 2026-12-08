import React from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "../../components/Text";

interface Props {
  yatraName: string;
  description: string;
  destination: string;
  datesText: string;
  accessType: string;
  servicesSummary: string;
  paymentSummary: string;
}

export const YatraReviewStep: React.FC<Props> = ({
  yatraName,
  description,
  destination,
  datesText,
  accessType,
  servicesSummary,
  paymentSummary,
}) => {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      <View style={styles.warnBanner}>
        <Text style={styles.warnIcon}>⚠️</Text>
        <Text style={styles.warnText}>
          Review your settings and create a draft. You can add providers, costs
          and policies before publishing.
        </Text>
      </View>

      {/* Banner Card */}
      <View style={styles.bannerWrapper}>
        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1545126178-862d225a1b85?w=800&q=80",
          }}
          style={styles.bannerImage}
        />
        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle}>{yatraName || "Vrindavan Yatra 2026"}</Text>
          <Text style={styles.bannerDates}>{datesText}</Text>
        </View>
      </View>

      {/* Review Fields */}
      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>YATRA NAME</Text>
        <Text style={styles.reviewValue}>{yatraName || "Vrindavan Yatra 2026"}</Text>
        <Text style={styles.reviewSub}>{description || "Sacred pilgrimage journey."}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>DESTINATION</Text>
        <Text style={styles.reviewValue}>{destination}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>DATES</Text>
        <Text style={styles.reviewValue}>{datesText}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>ACCESS TYPE</Text>
        <Text style={styles.reviewValue}>{accessType || "Open Registration"}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>SERVICES</Text>
        <Text style={styles.reviewValue}>{servicesSummary || "Travel, Stay, Prasadam"}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>

      <View style={styles.reviewCard}>
        <Text style={styles.reviewLabel}>PAYMENT</Text>
        <Text style={styles.reviewValue}>{paymentSummary || "Configured via UPI"}</Text>
        <View style={styles.badgeCheck}>
          <Text style={styles.checkText}>✓</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  warnBanner: {
    flexDirection: "row",
    backgroundColor: "#FFF9DB",
    borderWidth: 1,
    borderColor: "#FFE066",
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  warnIcon: {
    marginRight: 6,
  },
  warnText: {
    flex: 1,
    fontSize: 11,
    color: "#865604",
    lineHeight: 16,
  },
  bannerWrapper: {
    height: 140,
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 16,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    padding: 14,
    justifyContent: "flex-end",
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  bannerDates: {
    color: "#E9ECEF",
    fontSize: 12,
    marginTop: 2,
  },
  reviewCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    position: "relative",
  },
  reviewLabel: {
    fontSize: 10,
    color: "#868E96",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  reviewValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#212529",
    marginTop: 2,
  },
  reviewSub: {
    fontSize: 11,
    color: "#6C757D",
    marginTop: 2,
  },
  badgeCheck: {
    position: "absolute",
    right: 12,
    top: 14,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E6FCF5",
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: {
    color: "#0CA678",
    fontSize: 11,
    fontWeight: "700",
  },
});