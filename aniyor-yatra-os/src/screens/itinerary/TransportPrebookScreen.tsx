import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import {
  getYatraLogistics,
  saveTransportBooking,
  type LogisticsStatus,
  type TransportBooking,
  type TransportMode,
} from "../../services/logistics";

interface Props {
  yatraId?: string;
  dayNumber?: number;
}

type TransportDraft = {
  id?: string;
  title: string;
  subtitle: string;
  mode: TransportMode;
  vehicleModel: string;
  vehicleVariant: string;
  travelsAgency: string;
  status: LogisticsStatus;
  departureTime: string;
  arrivalTime: string;
  durationLabel: string;
  routeName: string;
  pickupPoint: string;
  dropoffPoint: string;
  stoppages: string;
  groupSize: string;
  luggageSpaceBags: string;
  estimatedFare: string;
  fareAutoSplitPerYatri: string;
  fareStatus: string;
  driverName: string;
  driverAgency: string;
  driverPhone: string;
  driverInstructions: string;
};

const EMPTY_DRAFT: TransportDraft = {
  title: "Mathura to Vrindavan Transit",
  subtitle: "Station arrival & transit to hotel · 14 km",
  mode: "minibus",
  vehicleModel: "Force Traveller Mini Bus",
  vehicleVariant: "20+1 Luxury AC",
  travelsAgency: "Shreeji Travels",
  status: "confirmed",
  departureTime: "08:00 AM",
  arrivalTime: "08:45 AM",
  durationLabel: "45 mins",
  routeName: "MTJ -> Raman Reti (14 km)",
  pickupPoint: "Mathura Junction (MTJ), Gate 2 Car Porch",
  dropoffPoint: "Shrijan Heritage Ashram, Raman Reti Road",
  stoppages: "",
  groupSize: "12",
  luggageSpaceBags: "14",
  estimatedFare: "2500",
  fareAutoSplitPerYatri: "208",
  fareStatus: "TO BE BOOKED",
  driverName: "Govind Sharma",
  driverAgency: "Braj Darshan Travels",
  driverPhone: "+91 98765 43210",
  driverInstructions:
    "Pickup sharp at 8:00 AM from Mathura Junction Exit Gate 2. AC mini bus with boot space for 14 pilgrim bags.",
};

const TRANSPORT_MODES: Array<{ value: TransportMode; label: string; sub: string; icon: string }> = [
  { value: "minibus", label: "Mini Bus", sub: "20 Seater", icon: "🚌" },
  { value: "car_taxi", label: "Car / Taxi", sub: "4-6 Seater", icon: "🚗" },
  { value: "auto_rickshaw", label: "Auto Rickshaw", sub: "Local trips", icon: "🛺" },
];

const FARE_STATUSES = ["TO BE BOOKED", "ADVANCE PAID", "PAID IN FULL", "PAY DRIVER DIRECTLY"];

function toDraft(booking?: TransportBooking): TransportDraft {
  if (!booking) return { ...EMPTY_DRAFT };
  return {
    id: booking.id,
    title: booking.title ?? "Mathura to Vrindavan Transit",
    subtitle: booking.subtitle ?? "Station arrival & transit to hotel · 14 km",
    mode: booking.mode ?? "minibus",
    vehicleModel: booking.vehicleModel ?? "Force Traveller Mini Bus",
    vehicleVariant: booking.vehicleVariant ?? "20+1 Luxury AC",
    travelsAgency: booking.travelsAgency ?? "Shreeji Travels",
    status: booking.status ?? "confirmed",
    departureTime: booking.departureTime ?? "08:00 AM",
    arrivalTime: booking.arrivalTime ?? "08:45 AM",
    durationLabel: booking.durationLabel ?? "45 mins",
    routeName: booking.routeName ?? "MTJ -> Raman Reti (14 km)",
    pickupPoint: booking.pickupPoint ?? "Mathura Junction (MTJ), Gate 2 Car Porch",
    dropoffPoint: booking.dropoffPoint ?? "Shrijan Heritage Ashram, Raman Reti Road",
    stoppages: (booking.stoppages ?? []).join("\n"),
    groupSize: String(booking.groupSize ?? 12),
    luggageSpaceBags: String(booking.luggageSpaceBags ?? 14),
    estimatedFare: String(booking.estimatedFare ?? 2500),
    fareAutoSplitPerYatri: String(booking.fareAutoSplitPerYatri ?? 208),
    fareStatus: booking.fareStatus ?? "TO BE BOOKED",
    driverName: booking.driverName ?? "Govind Sharma",
    driverAgency: booking.driverAgency ?? "Braj Darshan Travels",
    driverPhone: booking.driverPhone ?? "+91 98765 43210",
    driverInstructions:
      booking.driverInstructions ??
      "Pickup sharp at 8:00 AM from Mathura Junction Exit Gate 2. AC mini bus with boot space.",
  };
}

function FormInput({
  label,
  value,
  onChangeText,
  keyboardType,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: "default" | "number-pad" | "decimal-pad" | "phone-pad";
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        placeholder={placeholder ?? label}
        placeholderTextColor="#ADB5BD"
        style={[styles.input, multiline && styles.multilineInput]}
      />
    </View>
  );
}

export const TransportPrebookScreen: React.FC<Props> = ({ yatraId, dayNumber = 1 }) => {
  const { pop } = useNav();
  const [draft, setDraft] = useState<TransportDraft>({ ...EMPTY_DRAFT });
  const [autoSplit, setAutoSplit] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBooking = useCallback(async () => {
    if (!yatraId) {
      setError("Please navigate from an active Yatra itinerary day.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const logistics = await getYatraLogistics(yatraId);
      const booking =
        dayNumber === undefined
          ? logistics.transports?.[0]
          : logistics.transports?.find((item) => item.dayNumber === dayNumber);
      setDraft(toDraft(booking));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load transport details.";
      setError(message);
      Alert.alert("Failed to load vehicle", message);
    } finally {
      setLoading(false);
    }
  }, [dayNumber, yatraId]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const update = <K extends keyof TransportDraft>(key: K, value: TransportDraft[K]) => {
    setDraft((prev) => {
      const updated = { ...prev, [key]: value };
      if (autoSplit && (key === "estimatedFare" || key === "groupSize")) {
        const fare = Number(key === "estimatedFare" ? value : updated.estimatedFare) || 0;
        const size = Number(key === "groupSize" ? value : updated.groupSize) || 1;
        if (size > 0) {
          updated.fareAutoSplitPerYatri = String(Math.round(fare / size));
        }
      }
      return updated;
    });
  };

  const handleCallDriver = () => {
    if (!draft.driverPhone.trim()) {
      Alert.alert("Missing Phone", "Please enter the driver's phone number first.");
      return;
    }
    void Linking.openURL(`tel:${draft.driverPhone.replace(/[^\d+]/g, "")}`);
  };

  const handleWhatsAppDriver = () => {
    if (!draft.driverPhone.trim()) {
      Alert.alert("Missing Phone", "Please enter the driver's phone number first.");
      return;
    }
    const cleanPhone = draft.driverPhone.replace(/[^\d]/g, "");
    const formatted = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
    const text = encodeURIComponent(
      `Radhe Radhe Ji, regarding our Aniyor Yatra booking (${draft.routeName || draft.title}):`
    );
    void Linking.openURL(`whatsapp://send?phone=${formatted}&text=${text}`);
  };

  const save = async () => {
    if (!yatraId) {
      Alert.alert("Yatra missing", "Select a yatra to record transport logistics.");
      return;
    }
    if (!draft.title.trim()) {
      Alert.alert("Required", "Enter a title for this journey (e.g. Mathura to Govardhan).");
      return;
    }

    setSaving(true);
    try {
      const saved = await saveTransportBooking(yatraId, {
        ...draft,
        id: draft.id,
        title: draft.title.trim(),
        dayNumber,
        groupSize: Number(draft.groupSize),
        luggageSpaceBags: Number(draft.luggageSpaceBags),
        estimatedFare: Number(draft.estimatedFare),
        fareAutoSplitPerYatri: Number(draft.fareAutoSplitPerYatri),
        stoppages: draft.stoppages.split(/\r?\n/).map((i) => i.trim()).filter(Boolean),
      });

      setDraft(toDraft(saved));
      Alert.alert("Vehicle Saved", "Transport logistics updated in Yatra records.");
    } catch (err) {
      Alert.alert("Error Saving", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#E60050" />
        <Text style={styles.loadingLabel}>Loading Transport Logistics...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screenContainer}
    >
      {/* Top Navbar */}
      <View style={styles.topNav}>
        <TouchableOpacity onPress={pop} style={styles.backBtn} accessibilityRole="button">
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitles}>
          <Text style={styles.headerPrimary}>Transport Details</Text>
          <Text style={styles.headerSecondary}>Day {dayNumber} · Wed, 8 Nov 2026</Text>
        </View>
        <TouchableOpacity
          disabled={saving}
          style={[styles.saveBtn, saving && styles.disabledBtn]}
          onPress={() => void save()}
        >
          <Text style={styles.saveBtnText}>{saving ? "Saving..." : "✓ Save"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        {error && <Text style={styles.errorNotice}>{error}</Text>}

        {/* Transit Tag Badge */}
        <View style={styles.tagBadge}>
          <Text style={styles.tagBadgeText}>🚌 YATRA TRANSIT · DAY {dayNumber}</Text>
        </View>

        <Text style={styles.title}>{draft.title}</Text>
        <Text style={styles.subtitle}>{draft.subtitle}</Text>

        {/* Select Mode */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.fieldLabel}>SELECT MODE</Text>
            <View style={styles.passengersPill}>
              <Text style={styles.passengersPillText}>✉ 12 passengers assigned</Text>
            </View>
          </View>

          <View style={styles.modeRow}>
            {TRANSPORT_MODES.map((m) => {
              const isSelected = draft.mode === m.value;
              return (
                <TouchableOpacity
                  key={m.value}
                  style={[styles.modeCard, isSelected && styles.modeCardActive]}
                  onPress={() => update("mode", m.value)}
                >
                  <Text style={styles.modeIcon}>{m.icon}</Text>
                  <Text style={[styles.modeText, isSelected && styles.textWhite]}>{m.label}</Text>
                  <Text style={[styles.modeSub, isSelected && styles.textWhiteSub]}>{m.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Assigned Vehicle */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.assignedBadgeLabel}>• Assigned Vehicle</Text>
            <View style={styles.variantTag}>
              <Text style={styles.variantTagText}>{draft.vehicleVariant || "20+1 Luxury AC"}</Text>
            </View>
          </View>

          <View style={styles.vehicleHeaderRow}>
            <Text style={styles.vehicleTitle}>{draft.vehicleModel || "Force Traveller Mini Bus"}</Text>
            <View style={styles.confirmedBadge}>
              <Text style={styles.confirmedText}>✓ Confirmed</Text>
            </View>
          </View>
          <Text style={styles.vehicleSub}>
            {draft.travelsAgency || "Shreeji Travels"} · High-Roof Luxury
          </Text>

          <View style={{ marginTop: 12 }}>
            <FormInput
              label="Vehicle Model / Plate Number"
              value={draft.vehicleModel}
              onChangeText={(val) => update("vehicleModel", val)}
              placeholder="e.g. Force Traveller (UP 85 BT 2410)"
            />
            <FormInput
              label="Travels Agency"
              value={draft.travelsAgency}
              onChangeText={(val) => update("travelsAgency", val)}
              placeholder="e.g. Shreeji Travels"
            />
          </View>
        </View>

        {/* Schedule & Timings */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardBoxTitle}>⏰ Schedule & Timings</Text>
            <View style={styles.departurePill}>
              <Text style={styles.departurePillText}>Morning departure</Text>
            </View>
          </View>

          <View style={styles.dualRow}>
            <FormInput
              label="DEPARTURE TIME"
              value={draft.departureTime}
              onChangeText={(val) => update("departureTime", val)}
              placeholder="08:00 AM"
            />
            <FormInput
              label="ARRIVAL TIME"
              value={draft.arrivalTime}
              onChangeText={(val) => update("arrivalTime", val)}
              placeholder="08:45 AM"
            />
          </View>

          <View style={styles.durationCallout}>
            <Text style={styles.durationCalloutText}>
              ⏱ Duration: {draft.durationLabel || "45 mins"} · Distance 14 km via Raman Reti Road
            </Text>
          </View>
        </View>

        {/* Route & Stoppages */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardBoxTitle}>🛣 Route & Stoppages</Text>
            <View style={styles.fastestRoutePill}>
              <Text style={styles.fastestRouteText}>Fastest Route</Text>
            </View>
          </View>

          {/* Map Preview Mock */}
          <View style={styles.mapCard}>
            <Text style={styles.mapRouteLabel}>📍 {draft.routeName || "MTJ -> Raman Reti (14 km)"}</Text>
            <TouchableOpacity
              style={styles.openMapsBtn}
              onPress={() =>
                void Linking.openURL(
                  "https://maps.google.com/?q=Mathura+Junction+to+Vrindavan"
                )
              }
            >
              <Text style={styles.openMapsText}>↗ Open in Google Maps</Text>
            </TouchableOpacity>
          </View>

          <FormInput
            label="PICKUP POINT"
            value={draft.pickupPoint}
            onChangeText={(val) => update("pickupPoint", val)}
            placeholder="Mathura Junction (MTJ), Gate 2 Car Porch"
          />
          <FormInput
            label="DROPOFF POINT"
            value={draft.dropoffPoint}
            onChangeText={(val) => update("dropoffPoint", val)}
            placeholder="Shrijan Heritage Ashram, Raman Reti Road"
          />
          <FormInput
            label="Intermediate Stoppages"
            value={draft.stoppages}
            onChangeText={(val) => update("stoppages", val)}
            multiline
            placeholder={"Mansi Ganga\nKusum Sarovar"}
          />
        </View>

        {/* Capacity & Fleet Allowance */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardBoxTitle}>Capacity & Fleet Allowance</Text>
            <View style={styles.fleetTag}>
              <Text style={styles.fleetTagText}>20-Seater AC Bus</Text>
            </View>
          </View>

          <View style={styles.dualRow}>
            <FormInput
              label="GROUP SIZE (YATRIS)"
              value={draft.groupSize}
              onChangeText={(val) => update("groupSize", val)}
              keyboardType="number-pad"
            />
            <FormInput
              label="LUGGAGE SPACE (BAGS)"
              value={draft.luggageSpaceBags}
              onChangeText={(val) => update("luggageSpaceBags", val)}
              keyboardType="number-pad"
            />
          </View>
        </View>

        {/* Fare & Arrangement */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardBoxTitle}>Fare & Arrangement</Text>
            <View style={styles.toBeBookedBadge}>
              <Text style={styles.toBeBookedText}>{draft.fareStatus}</Text>
            </View>
          </View>

          <View style={styles.fareRow}>
            <View style={styles.fareBox}>
              <Text style={styles.gridLabel}>ESTIMATED FARE</Text>
              <Text style={styles.fareBig}>
                ₹ {Number(draft.estimatedFare || 0).toLocaleString("en-IN")}{" "}
                <Text style={styles.totalLabel}>total</Text>
              </Text>
            </View>
            <View style={styles.fareBox}>
              <View style={styles.splitHeaderRow}>
                <Text style={styles.gridLabel}>AUTO-SPLIT</Text>
                <TouchableOpacity onPress={() => setAutoSplit((p) => !p)}>
                  <Text style={styles.splitToggleText}>{autoSplit ? "ON" : "OFF"}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.fareBig}>
                ₹ {Number(draft.fareAutoSplitPerYatri || 0).toLocaleString("en-IN")}{" "}
                <Text style={styles.totalLabel}>/person</Text>
              </Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Payment Arrangement</Text>
          <View style={styles.pillGroup}>
            {FARE_STATUSES.map((preset) => (
              <TouchableOpacity
                key={preset}
                onPress={() => update("fareStatus", preset)}
                style={[styles.pill, draft.fareStatus === preset && styles.pillActive]}
              >
                <Text
                  style={[styles.pillText, draft.fareStatus === preset && styles.pillTextActive]}
                >
                  {preset}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Driver & Dispatcher */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardBoxTitle}>Driver & Dispatcher</Text>
            <View style={styles.assignedPill}>
              <Text style={styles.assignedPillText}>Assigned</Text>
            </View>
          </View>

          <View style={styles.driverInfoRow}>
            <View style={styles.driverAvatar}>
              <Text style={{ fontSize: 16 }}>👤</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.driverName}>{draft.driverName || "Govind Sharma"}</Text>
              <Text style={styles.driverSub}>
                {draft.driverAgency || "Braj Darshan Travels"} · UP 81
              </Text>
            </View>
            <TouchableOpacity onPress={handleCallDriver} style={styles.roundActionBtn}>
              <Text style={styles.roundActionIcon}>📞</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleWhatsAppDriver}
              style={[styles.roundActionBtn, styles.whatsappRoundBtn]}
            >
              <Text style={styles.roundActionIcon}>💬</Text>
            </TouchableOpacity>
          </View>

          <FormInput
            label="Driver Name"
            value={draft.driverName}
            onChangeText={(val) => update("driverName", val)}
            placeholder="Govind Sharma"
          />
          <FormInput
            label="Phone Number"
            value={draft.driverPhone}
            onChangeText={(val) => update("driverPhone", val)}
            keyboardType="phone-pad"
            placeholder="+91 98765 43210"
          />
          <FormInput
            label="Driver Instructions"
            value={draft.driverInstructions}
            onChangeText={(val) => update("driverInstructions", val)}
            multiline
            placeholder="Pickup sharp at 8:00 AM from Mathura Junction Exit Gate 2. AC mini bus with boot space."
          />
        </View>

        {/* Primary Save Action */}
        <TouchableOpacity
          disabled={saving}
          style={[styles.primaryActionBtn, saving && styles.disabledBtn]}
          onPress={() => void save()}
        >
          <Text style={styles.primaryActionText}>{saving ? "Saving..." : "✓ Save Transport Details"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={pop} style={styles.discardBtn}>
          <Text style={styles.discardBtnText}>✕ Discard Changes</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: "#FFFFFF" },
  centerContainer: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  loadingLabel: { marginTop: 10, color: "#6C757D", fontSize: 13, fontWeight: "600" },
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    paddingTop: 14,
    borderBottomWidth: 1,
    borderColor: "#F1F3F5",
    backgroundColor: "#FFFFFF",
  },
  backBtn: { padding: 4, marginRight: 8 },
  backIcon: { fontSize: 22, color: "#212529" },
  headerTitles: { flex: 1 },
  headerPrimary: { fontSize: 15, fontWeight: "700", color: "#212529" },
  headerSecondary: { fontSize: 10, color: "#868E96" },
  saveBtn: {
    backgroundColor: "#E60050",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 18,
  },
  saveBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  disabledBtn: { opacity: 0.5 },
  scrollContent: { padding: 16, paddingBottom: 64 },

  tagBadge: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  tagBadgeText: { fontSize: 10, color: "#E60050", fontWeight: "700" },
  title: { fontSize: 18, fontWeight: "800", color: "#212529" },
  subtitle: { fontSize: 11, color: "#6C757D", marginTop: 2, marginBottom: 14 },

  cardSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 16,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardBoxTitle: { fontSize: 13, fontWeight: "700", color: "#212529" },
  field: { marginBottom: 12 },
  fieldLabel: { fontSize: 11, fontWeight: "700", color: "#6C757D", marginBottom: 6, letterSpacing: 0.5 },
  input: {
    height: 44,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CED4DA",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#212529",
  },
  multilineInput: { minHeight: 70, paddingTop: 10, textAlignVertical: "top" },
  dualRow: { flexDirection: "row", gap: 10 },

  passengersPill: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  passengersPillText: { fontSize: 10, color: "#E60050", fontWeight: "600" },

  modeRow: { flexDirection: "row", gap: 8 },
  modeCard: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 10,
    alignItems: "center",
  },
  modeCardActive: { backgroundColor: "#212529", borderColor: "#212529" },
  modeIcon: { fontSize: 20 },
  modeText: { fontSize: 12, fontWeight: "700", color: "#212529", marginTop: 4 },
  modeSub: { fontSize: 9.5, color: "#868E96" },
  textWhite: { color: "#FFFFFF" },
  textWhiteSub: { color: "#CED4DA" },

  assignedBadgeLabel: { fontSize: 11, fontWeight: "700", color: "#E60050" },
  variantTag: {
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  variantTagText: { fontSize: 10, color: "#6C757D", fontWeight: "600" },
  vehicleHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  vehicleTitle: { fontSize: 14, fontWeight: "800", color: "#212529" },
  confirmedBadge: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  confirmedText: { color: "#E60050", fontSize: 10, fontWeight: "700" },
  vehicleSub: { fontSize: 11, color: "#6C757D", marginTop: 2 },

  departurePill: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  departurePillText: { fontSize: 10, color: "#E60050", fontWeight: "600" },
  durationCallout: {
    backgroundColor: "#FFF0F4",
    padding: 10,
    borderRadius: 10,
    marginTop: 4,
  },
  durationCalloutText: { fontSize: 11, color: "#E60050", fontWeight: "600" },

  fastestRoutePill: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  fastestRouteText: { fontSize: 10, color: "#E60050", fontWeight: "600" },
  mapCard: {
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mapRouteLabel: { fontSize: 11.5, fontWeight: "700", color: "#212529" },
  openMapsBtn: {
    backgroundColor: "#212529",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  openMapsText: { color: "#FFFFFF", fontSize: 10, fontWeight: "600" },

  fleetTag: {
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  fleetTagText: { fontSize: 10, color: "#6C757D", fontWeight: "600" },

  toBeBookedBadge: {
    backgroundColor: "#FFF3BF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  toBeBookedText: { fontSize: 10, color: "#865604", fontWeight: "700" },
  fareRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  fareBox: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
  },
  gridLabel: { fontSize: 9.5, color: "#868E96", fontWeight: "700" },
  fareBig: { fontSize: 16, fontWeight: "800", color: "#E60050", marginTop: 2 },
  totalLabel: { fontSize: 10.5, fontWeight: "400", color: "#6C757D" },
  splitHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  splitToggleText: { fontSize: 9.5, fontWeight: "800", color: "#E60050" },

  pillGroup: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    backgroundColor: "#FFFFFF",
  },
  pillActive: { borderColor: "#E60050", backgroundColor: "#FFF0F4" },
  pillText: { fontSize: 11, fontWeight: "600", color: "#495057" },
  pillTextActive: { color: "#E60050", fontWeight: "700" },

  assignedPill: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  assignedPillText: { fontSize: 10, color: "#E60050", fontWeight: "600" },
  driverInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  driverAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E9ECEF",
    alignItems: "center",
    justifyContent: "center",
  },
  driverName: { fontSize: 13, fontWeight: "700", color: "#212529" },
  driverSub: { fontSize: 10.5, color: "#6C757D", marginTop: 1 },
  roundActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E9ECEF",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  whatsappRoundBtn: { backgroundColor: "#D3F9D8" },
  roundActionIcon: { fontSize: 14 },

  primaryActionBtn: {
    backgroundColor: "#E60050",
    borderRadius: 12,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  primaryActionText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  discardBtn: {
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 6,
  },
  discardBtnText: { color: "#868E96", fontSize: 12, fontWeight: "600" },
  errorNotice: {
    padding: 10,
    backgroundColor: "#FFF5F5",
    borderRadius: 8,
    color: "#C92A2A",
    fontSize: 11,
    marginBottom: 12,
  },
});