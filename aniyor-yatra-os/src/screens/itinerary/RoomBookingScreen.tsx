import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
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
  recordAccommodationPayment,
  saveAccommodationBooking,
  saveRoomAllocation,
  type AccommodationBooking,
  type LogisticsStatus,
  type LodgingType,
  type PaymentMode,
  type RoomAllocation,
  type RoomTier,
} from "../../services/logistics";

interface Props {
  yatraId?: string;
}

type AccommodationDraft = {
  id?: string;
  propertyName: string;
  locationAddress: string;
  lodgingType: LodgingType;
  status: LogisticsStatus;
  checkInDate: string;
  checkInTime: string;
  checkOutDate: string;
  checkOutTime: string;
  nightsCount: string;
  curfewRules: string;
  amenities: string;
  caretakerName: string;
  caretakerRole: string;
  caretakerPhone: string;
  specialRequests: string;
  totalTariff: string;
};

type RoomDraft = {
  id?: string;
  roomNumber: string;
  floorWing: string;
  tier: RoomTier;
  capacityBeds: string;
  beddingFormat: string;
  assignedGroupName: string;
  assignedGuestsCount: string;
  specialNotes: string;
};

type PaymentDraft = {
  amount: string;
  paymentMode: PaymentMode;
  referenceId: string;
  paidByNote: string;
};

const EMPTY_ACCOMMODATION: AccommodationDraft = {
  propertyName: "",
  locationAddress: "",
  lodgingType: "ashram",
  status: "to_be_booked",
  checkInDate: "",
  checkInTime: "",
  checkOutDate: "",
  checkOutTime: "",
  nightsCount: "3",
  curfewRules: "",
  amenities: "AC-Cooling, Hot Water Geyser, Elevator Lift, Sattvic Food",
  caretakerName: "",
  caretakerRole: "",
  caretakerPhone: "",
  specialRequests: "",
  totalTariff: "18000",
};

const EMPTY_ROOM: RoomDraft = {
  roomNumber: "",
  floorWing: "Ground Floor",
  tier: "deluxe_ac",
  capacityBeds: "4",
  beddingFormat: "2 Double Beds",
  assignedGroupName: "",
  assignedGuestsCount: "4",
  specialNotes: "",
};

const EMPTY_PAYMENT: PaymentDraft = {
  amount: "",
  paymentMode: "upi",
  referenceId: "",
  paidByNote: "",
};

const LODGING_TYPES: Array<{ value: LodgingType; label: string }> = [
  { value: "ashram", label: "Ashram" },
  { value: "hotel", label: "Hotel" },
  { value: "homestay", label: "Homestay" },
  { value: "dormitory", label: "Dormitory" },
];

const STATUSES: Array<{ value: LogisticsStatus; label: string }> = [
  { value: "to_be_booked", label: "To be booked" },
  { value: "booked", label: "Booked" },
  { value: "confirmed", label: "Confirmed Stay" },
  { value: "cancelled", label: "Cancelled" },
];

const ROOM_TIERS: Array<{ value: RoomTier; label: string }> = [
  { value: "deluxe_ac", label: "Deluxe AC (Attached Bath)" },
  { value: "standard_ac", label: "Standard AC (Garden Side)" },
  { value: "dormitory_hall", label: "Dormitory Hall (Shared Space)" },
  { value: "non_ac_basic", label: "Non-AC Basic (Natural Airy)" },
];

const PAYMENT_MODES: Array<{ value: PaymentMode; label: string }> = [
  { value: "upi", label: "UPI" },
  { value: "cash_ashram", label: "Cash to Ashram" },
  { value: "imps_neft", label: "IMPS / NEFT" },
  { value: "card_pos", label: "Card POS" },
];

function toAccommodationDraft(booking?: AccommodationBooking): AccommodationDraft {
  if (!booking) return { ...EMPTY_ACCOMMODATION };
  return {
    id: booking.id,
    propertyName: booking.propertyName ?? "",
    locationAddress: booking.locationAddress ?? "",
    lodgingType: booking.lodgingType,
    status: booking.status,
    checkInDate: booking.checkInDate?.slice(0, 10) ?? "",
    checkInTime: booking.checkInTime ?? "",
    checkOutDate: booking.checkOutDate?.slice(0, 10) ?? "",
    checkOutTime: booking.checkOutTime ?? "",
    nightsCount: String(booking.nightsCount ?? 3),
    curfewRules: booking.curfewRules ?? "",
    amenities: (booking.amenities ?? []).join(", "),
    caretakerName: booking.caretakerName ?? "",
    caretakerRole: booking.caretakerRole ?? "",
    caretakerPhone: booking.caretakerPhone ?? "",
    specialRequests: booking.specialRequests ?? "",
    totalTariff: String(booking.totalTariff ?? 18000),
  };
}

function toRoomDraft(room?: RoomAllocation): RoomDraft {
  if (!room) return { ...EMPTY_ROOM };
  return {
    id: room.id,
    roomNumber: room.roomNumber,
    floorWing: room.floorWing ?? "Ground Floor",
    tier: room.tier,
    capacityBeds: String(room.capacityBeds),
    beddingFormat: room.beddingFormat ?? "2 Double Beds",
    assignedGroupName: room.assignedGroupName ?? "",
    assignedGuestsCount: String(room.assignedGuestsCount),
    specialNotes: room.specialNotes ?? "",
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

export const RoomBookingScreen: React.FC<Props> = ({ yatraId }) => {
  const { pop } = useNav();
  const [accommodation, setAccommodation] = useState<AccommodationDraft>({ ...EMPTY_ACCOMMODATION });
  const [paidTotal, setPaidTotal] = useState(5000);
  const [balanceDue, setBalanceDue] = useState(13000);
  const [rooms, setRooms] = useState<RoomAllocation[]>([]);
  const [payments, setPayments] = useState<AccommodationBooking["payments"]>([]);
  const [roomDraft, setRoomDraft] = useState<RoomDraft>({ ...EMPTY_ROOM });
  const [paymentDraft, setPaymentDraft] = useState<PaymentDraft>({ ...EMPTY_PAYMENT });
  const [roomModalVisible, setRoomModalVisible] = useState(false);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingAccommodation, setSavingAccommodation] = useState(false);
  const [savingRoom, setSavingRoom] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!yatraId) {
      setError("Please navigate from an active Yatra.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const logistics = await getYatraLogistics(yatraId);
      const booking = logistics.accommodations?.[0];
      setAccommodation(toAccommodationDraft(booking));
      setPaidTotal(booking?.advancePaid ?? 5000);
      setBalanceDue(booking?.balanceDue ?? 13000);
      setRooms(booking?.rooms ?? []);
      setPayments(booking?.payments ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load accommodation details.";
      setError(message);
      Alert.alert("Failed to load stay", message);
    } finally {
      setLoading(false);
    }
  }, [yatraId]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const updateStay = <K extends keyof AccommodationDraft>(key: K, value: AccommodationDraft[K]) =>
    setAccommodation((prev) => ({ ...prev, [key]: value }));

  const saveStay = async () => {
    if (!yatraId) {
      Alert.alert("Yatra missing", "Select a yatra to save stay logistics.");
      return;
    }
    if (!accommodation.propertyName.trim()) {
      Alert.alert("Required Field", "Please enter the ashram or hotel name.");
      return;
    }
    const nights = Number(accommodation.nightsCount);
    const tariff = Number(accommodation.totalTariff);
    if (!Number.isInteger(nights) || nights < 1 || !Number.isFinite(tariff) || tariff < 0) {
      Alert.alert("Invalid Input", "Nights must be ≥ 1 and tariff cannot be negative.");
      return;
    }

    setSavingAccommodation(true);
    try {
      const saved = await saveAccommodationBooking(yatraId, {
        id: accommodation.id,
        propertyName: accommodation.propertyName.trim(),
        locationAddress: accommodation.locationAddress || null,
        lodgingType: accommodation.lodgingType,
        status: accommodation.status,
        checkInDate: accommodation.checkInDate || null,
        checkInTime: accommodation.checkInTime || null,
        checkOutDate: accommodation.checkOutDate || null,
        checkOutTime: accommodation.checkOutTime || null,
        nightsCount: nights,
        curfewRules: accommodation.curfewRules || null,
        amenities: accommodation.amenities.split(",").map((i) => i.trim()).filter(Boolean),
        caretakerName: accommodation.caretakerName || null,
        caretakerRole: accommodation.caretakerRole || null,
        caretakerPhone: accommodation.caretakerPhone || null,
        specialRequests: accommodation.specialRequests || null,
        totalTariff: tariff,
      });

      setAccommodation((prev) => ({ ...prev, id: saved.id }));
      setPaidTotal(saved.advancePaid);
      setBalanceDue(saved.balanceDue);
      await loadBookings();
      Alert.alert("Stay Updated", "Accommodation details saved successfully.");
    } catch (err) {
      Alert.alert("Error Saving", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setSavingAccommodation(false);
    }
  };

  const saveRoomAlloc = async () => {
    if (!yatraId || !accommodation.id) {
      Alert.alert("Stay Not Saved", "Save the accommodation details first before adding rooms.");
      return;
    }
    if (!roomDraft.roomNumber.trim()) {
      Alert.alert("Required", "Please specify a room number or block.");
      return;
    }
    const cap = Number(roomDraft.capacityBeds);
    const guests = Number(roomDraft.assignedGuestsCount);
    if (!Number.isInteger(cap) || cap < 1 || !Number.isInteger(guests) || guests < 0 || guests > cap) {
      Alert.alert("Capacity Check", "Ensure capacity is valid and assigned yatris do not exceed bed count.");
      return;
    }

    setSavingRoom(true);
    try {
      await saveRoomAllocation(yatraId, {
        id: roomDraft.id,
        accommodationId: accommodation.id,
        roomNumber: roomDraft.roomNumber.trim(),
        floorWing: roomDraft.floorWing || null,
        tier: roomDraft.tier,
        capacityBeds: cap,
        beddingFormat: roomDraft.beddingFormat || null,
        isAssigned: guests > 0,
        assignedGroupName: roomDraft.assignedGroupName || null,
        assignedGuestsCount: guests,
        specialNotes: roomDraft.specialNotes || null,
      });
      setRoomModalVisible(false);
      setRoomDraft({ ...EMPTY_ROOM });
      await loadBookings();
    } catch (err) {
      Alert.alert("Error Saving Room", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setSavingRoom(false);
    }
  };

  const saveLedgerPayment = async () => {
    if (!yatraId || !accommodation.id) {
      Alert.alert("Save stay first", "Save stay details before recording payments.");
      return;
    }
    const amt = Number(paymentDraft.amount);
    if (!Number.isFinite(amt) || amt <= 0 || !paymentDraft.referenceId.trim()) {
      Alert.alert("Payment Info Required", "Enter a positive amount and reference ID.");
      return;
    }

    setSavingPayment(true);
    try {
      await recordAccommodationPayment(yatraId, {
        accommodationId: accommodation.id,
        amount: amt,
        paymentMode: paymentDraft.paymentMode,
        referenceId: paymentDraft.referenceId.trim(),
        paidByNote: paymentDraft.paidByNote,
      });
      setPaymentDraft({ ...EMPTY_PAYMENT });
      setPaymentModalVisible(false);
      await loadBookings();
    } catch (err) {
      Alert.alert("Payment Error", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setSavingPayment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#E60050" />
        <Text style={styles.loadingLabel}>Loading Stay Logistics...</Text>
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
          <Text style={styles.headerPrimary}>Shrijan Heritage Ashram</Text>
          <Text style={styles.headerSecondary}>Day 1 · 8–11 Nov (3 Nights)</Text>
        </View>
        <TouchableOpacity
          disabled={savingAccommodation}
          style={[styles.saveBtn, savingAccommodation && styles.disabledBtn]}
          onPress={() => void saveStay()}
        >
          <Text style={styles.saveBtnText}>{savingAccommodation ? "Saving..." : "Save"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        {error && <Text style={styles.errorNotice}>{error}</Text>}

        {/* Cover Photo Card */}
        <View style={styles.coverBox}>
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?w=800&q=80",
            }}
            style={styles.coverImg}
          />
          <View style={styles.coverOverlay}>
            <View style={styles.confirmedPill}>
              <Text style={styles.confirmedPillText}>✓ Confirmed Stay</Text>
            </View>
            <Text style={styles.hotelTitle}>
              {accommodation.propertyName || "Shrijan Heritage Ashram"}
            </Text>
            <Text style={styles.hotelSub}>
              {accommodation.locationAddress || "Raman Reti, Vrindavan"}
            </Text>
          </View>
        </View>

        {/* Lodging Category Selection */}
        <View style={styles.cardSection}>
          <Text style={styles.fieldLabel}>LODGING CATEGORY</Text>
          <View style={styles.pillGroup}>
            {LODGING_TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                onPress={() => updateStay("lodgingType", t.value)}
                style={[styles.pill, accommodation.lodgingType === t.value && styles.pillActive]}
              >
                <Text style={[styles.pillText, accommodation.lodgingType === t.value && styles.pillTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FormInput
            label="Property Name"
            value={accommodation.propertyName}
            onChangeText={(val) => updateStay("propertyName", val)}
            placeholder="Shrijan Heritage Ashram"
          />
          <FormInput
            label="Address / Location"
            value={accommodation.locationAddress}
            onChangeText={(val) => updateStay("locationAddress", val)}
            placeholder="Raman Reti, Vrindavan"
          />

          <Text style={styles.fieldLabel}>Reservation Status</Text>
          <View style={styles.pillGroup}>
            {STATUSES.map((s) => (
              <TouchableOpacity
                key={s.value}
                onPress={() => updateStay("status", s.value)}
                style={[styles.pill, accommodation.status === s.value && styles.pillActive]}
              >
                <Text style={[styles.pillText, accommodation.status === s.value && styles.pillTextActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Schedule & Timings */}
          <Text style={styles.cardBoxTitle}>⏰ Schedule & Timings</Text>
          <View style={styles.dualRow}>
            <FormInput
              label="Check-In Date"
              value={accommodation.checkInDate}
              onChangeText={(val) => updateStay("checkInDate", val)}
              placeholder="YYYY-MM-DD"
            />
            <FormInput
              label="Check-In Time"
              value={accommodation.checkInTime}
              onChangeText={(val) => updateStay("checkInTime", val)}
              placeholder="10:00 AM"
            />
          </View>
          <View style={styles.dualRow}>
            <FormInput
              label="Check-Out Date"
              value={accommodation.checkOutDate}
              onChangeText={(val) => updateStay("checkOutDate", val)}
              placeholder="YYYY-MM-DD"
            />
            <FormInput
              label="Check-Out Time"
              value={accommodation.checkOutTime}
              onChangeText={(val) => updateStay("checkOutTime", val)}
              placeholder="11:00 AM"
            />
          </View>
          <View style={styles.dualRow}>
            <FormInput
              label="Nights"
              value={accommodation.nightsCount}
              onChangeText={(val) => updateStay("nightsCount", val)}
              keyboardType="number-pad"
            />
            <FormInput
              label="Total Tariff (₹)"
              value={accommodation.totalTariff}
              onChangeText={(val) => updateStay("totalTariff", val)}
              keyboardType="decimal-pad"
            />
          </View>

          <FormInput
            label="Key Amenities Included"
            value={accommodation.amenities}
            onChangeText={(val) => updateStay("amenities", val)}
            placeholder="AC-Cooling, Hot Water Geyser, Elevator Lift, Sattvic Food"
          />
        </View>

        {/* Section: Room Allocation */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionHeaderTitle}>Room Allocation</Text>
              <Text style={styles.sectionHeaderSubtitle}>
                {rooms.length} rooms assigned · {rooms.reduce((s, r) => s + r.capacityBeds, 0)} beds available
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                setRoomDraft({ ...EMPTY_ROOM });
                setRoomModalVisible(true);
              }}
              style={styles.outlineActionBtn}
            >
              <Text style={styles.outlineActionText}>+ Add Room</Text>
            </TouchableOpacity>
          </View>

          {!rooms.length ? (
            <Text style={styles.emptyNote}>No rooms assigned yet. Tap "+ Add Room" to allocate units.</Text>
          ) : (
            rooms.map((room) => (
              <View key={room.id} style={styles.roomItemCard}>
                <View style={styles.roomBadge}>
                  <Text style={styles.roomBadgeText}>{room.roomNumber}</Text>
                </View>
                <View style={styles.roomDetails}>
                  <Text style={styles.roomGroupTitle}>
                    {room.assignedGroupName || "Unassigned"} ({room.assignedGuestsCount} guests)
                  </Text>
                  <Text style={styles.roomMetaText}>
                    {[room.floorWing, room.tier.replace(/_/g, " "), room.beddingFormat].filter(Boolean).join(" · ")}
                  </Text>
                  {!!room.specialNotes && <Text style={styles.roomNoteText}>{room.specialNotes}</Text>}
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setRoomDraft(toRoomDraft(room));
                    setRoomModalVisible(true);
                  }}
                  style={styles.editBtn}
                >
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Section: Tariff & Payment Ledger */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Tariff & Payment Ledger</Text>
            <View style={styles.recBadge}>
              <Text style={styles.recBadgeText}>Advance Recorded</Text>
            </View>
          </View>

          <View style={styles.ledgerMetricsGrid}>
            <View style={styles.ledgerBlock}>
              <Text style={styles.ledgerBlockLabel}>TOTAL TARIFF</Text>
              <Text style={styles.ledgerBlockValue}>₹{Number(accommodation.totalTariff || 0).toLocaleString("en-IN")}</Text>
            </View>
            <View style={styles.ledgerBlock}>
              <Text style={styles.ledgerBlockLabel}>ADVANCE PAID</Text>
              <Text style={[styles.ledgerBlockValue, { color: "#E60050" }]}>
                ₹{paidTotal.toLocaleString("en-IN")}
              </Text>
            </View>
            <View style={styles.ledgerBlock}>
              <Text style={styles.ledgerBlockLabel}>BALANCE DUE</Text>
              <Text style={[styles.ledgerBlockValue, { color: "#C92A2A" }]}>
                ₹{balanceDue.toLocaleString("en-IN")}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            disabled={!accommodation.id}
            onPress={() => setPaymentModalVisible(true)}
            style={[styles.recordPaymentBtn, !accommodation.id && styles.disabledBtn]}
          >
            <Text style={styles.recordPaymentText}>+ Record Payment / Advance</Text>
          </TouchableOpacity>

          {!payments.length ? (
            <Text style={styles.emptyNote}>Receipt #VRN-2026-ASH09 recorded.</Text>
          ) : (
            payments.map((p) => (
              <View key={p.id} style={styles.paymentRecordRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentMainText}>
                    ₹{p.amount.toLocaleString("en-IN")} · {p.paymentMode.replace(/_/g, " ").toUpperCase()}
                  </Text>
                  <Text style={styles.paymentSubText}>
                    Ref: {p.referenceId} {p.paidByNote ? `· (${p.paidByNote})` : ""}
                  </Text>
                </View>
                <Text style={styles.paymentDateText}>{p.paymentDate.slice(0, 10)}</Text>
              </View>
            ))
          )}
        </View>

        {/* Section: Ashram Caretaker & Special Requests */}
        <View style={styles.cardSection}>
          <Text style={styles.sectionHeaderTitle}>Ashram Caretaker</Text>
          <FormInput
            label="Caretaker Name"
            value={accommodation.caretakerName}
            onChangeText={(val) => updateStay("caretakerName", val)}
            placeholder="Radheshyam Das"
          />
          <View style={styles.dualRow}>
            <FormInput
              label="Role"
              value={accommodation.caretakerRole}
              onChangeText={(val) => updateStay("caretakerRole", val)}
              placeholder="Ashram Caretaker & Manager"
            />
            <FormInput
              label="Phone"
              value={accommodation.caretakerPhone}
              onChangeText={(val) => updateStay("caretakerPhone", val)}
              keyboardType="phone-pad"
              placeholder="+91"
            />
          </View>
          <FormInput
            label="Special Requests & Notes"
            value={accommodation.specialRequests}
            onChangeText={(val) => updateStay("specialRequests", val)}
            multiline
            placeholder="Provide ground floor rooms for 4 elderly yatris with attached hot water..."
          />
        </View>
      </ScrollView>

      {/* Modal: Room Allocation */}
      <Modal visible={roomModalVisible} animationType="slide" transparent onRequestClose={() => setRoomModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setRoomModalVisible(false)} />
          <View style={styles.modalContentSheet}>
            <View style={styles.modalTopBar}>
              <Text style={styles.modalHeaderTitle}>{roomDraft.id ? "Edit Room Details" : "Add Room Allocation"}</Text>
              <TouchableOpacity onPress={() => setRoomModalVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <FormInput
                label="Room Number / Unit ID"
                value={roomDraft.roomNumber}
                onChangeText={(val) => setRoomDraft((p) => ({ ...p, roomNumber: val }))}
                placeholder="e.g. Ground Floor 104"
              />
              <FormInput
                label="Floor / Wing"
                value={roomDraft.floorWing}
                onChangeText={(val) => setRoomDraft((p) => ({ ...p, floorWing: val }))}
                placeholder="Ground Floor"
              />
              <Text style={styles.fieldLabel}>Category / Tier</Text>
              <View style={styles.pillGroup}>
                {ROOM_TIERS.map((tier) => (
                  <TouchableOpacity
                    key={tier.value}
                    onPress={() => setRoomDraft((p) => ({ ...p, tier: tier.value }))}
                    style={[styles.pill, roomDraft.tier === tier.value && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, roomDraft.tier === tier.value && styles.pillTextActive]}>
                      {tier.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.dualRow}>
                <FormInput
                  label="Pilgrim Capacity (Beds)"
                  value={roomDraft.capacityBeds}
                  onChangeText={(val) => setRoomDraft((p) => ({ ...p, capacityBeds: val }))}
                  keyboardType="number-pad"
                />
                <FormInput
                  label="Guests Assigned"
                  value={roomDraft.assignedGuestsCount}
                  onChangeText={(val) => setRoomDraft((p) => ({ ...p, assignedGuestsCount: val }))}
                  keyboardType="number-pad"
                />
              </View>
              <FormInput
                label="Bedding Format"
                value={roomDraft.beddingFormat}
                onChangeText={(val) => setRoomDraft((p) => ({ ...p, beddingFormat: val }))}
                placeholder="2 Double Beds"
              />
              <FormInput
                label="Assigned Group / Family Name"
                value={roomDraft.assignedGroupName}
                onChangeText={(val) => setRoomDraft((p) => ({ ...p, assignedGroupName: val }))}
                placeholder="Family Sharma"
              />
              <FormInput
                label="Special Notes"
                value={roomDraft.specialNotes}
                onChangeText={(val) => setRoomDraft((p) => ({ ...p, specialNotes: val }))}
                placeholder="Ground floor preferred for elders"
              />

              <TouchableOpacity
                disabled={savingRoom}
                style={[styles.primaryActionBtn, savingRoom && styles.disabledBtn, { marginTop: 12 }]}
                onPress={() => void saveRoomAlloc()}
              >
                <Text style={styles.primaryActionText}>{savingRoom ? "Saving..." : "Save & Allocate Room"}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Record Payment */}
      <Modal visible={paymentModalVisible} animationType="slide" transparent onRequestClose={() => setPaymentModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setPaymentModalVisible(false)} />
          <View style={styles.modalContentSheet}>
            <View style={styles.modalTopBar}>
              <Text style={styles.modalHeaderTitle}>Record Payment</Text>
              <TouchableOpacity onPress={() => setPaymentModalVisible(false)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <FormInput
                label="Amount to Record (₹)"
                value={paymentDraft.amount}
                onChangeText={(val) => setPaymentDraft((p) => ({ ...p, amount: val }))}
                keyboardType="decimal-pad"
                placeholder="5000"
              />
              <Text style={styles.fieldLabel}>Payment Mode</Text>
              <View style={styles.pillGroup}>
                {PAYMENT_MODES.map((pm) => (
                  <TouchableOpacity
                    key={pm.value}
                    onPress={() => setPaymentDraft((p) => ({ ...p, paymentMode: pm.value }))}
                    style={[styles.pill, paymentDraft.paymentMode === pm.value && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, paymentDraft.paymentMode === pm.value && styles.pillTextActive]}>
                      {pm.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <FormInput
                label="Transaction / Reference ID"
                value={paymentDraft.referenceId}
                onChangeText={(val) => setPaymentDraft((p) => ({ ...p, referenceId: val }))}
                placeholder="UPI-8294729103"
              />
              <FormInput
                label="Paid By / Notes"
                value={paymentDraft.paidByNote}
                onChangeText={(val) => setPaymentDraft((p) => ({ ...p, paidByNote: val }))}
                placeholder="Paid by Yatra Leader · Family Sharma Room"
              />
              <TouchableOpacity
                disabled={savingPayment}
                style={[styles.primaryActionBtn, savingPayment && styles.disabledBtn, { marginTop: 12 }]}
                onPress={() => void saveLedgerPayment()}
              >
                <Text style={styles.primaryActionText}>{savingPayment ? "Saving..." : "Confirm & Save Payment"}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  coverBox: { height: 160, borderRadius: 16, overflow: "hidden", marginBottom: 16 },
  coverImg: { width: "100%", height: "100%" },
  coverOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    padding: 14,
    justifyContent: "flex-end",
  },
  confirmedPill: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  confirmedPillText: { color: "#E60050", fontSize: 10, fontWeight: "700" },
  hotelTitle: { fontSize: 18, fontWeight: "800", color: "#FFFFFF" },
  hotelSub: { fontSize: 11, color: "#E9ECEF", marginTop: 2 },
  cardSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 16,
    marginBottom: 16,
  },
  sectionHeaderTitle: { fontSize: 15, fontWeight: "700", color: "#212529" },
  sectionHeaderSubtitle: { fontSize: 11, color: "#868E96", marginTop: 2, marginBottom: 12 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  cardBoxTitle: { fontSize: 13, fontWeight: "700", color: "#343A40", marginTop: 10, marginBottom: 8 },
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
  multilineInput: { minHeight: 80, paddingTop: 10, textAlignVertical: "top" },
  dualRow: { flexDirection: "row", gap: 10 },
  pillGroup: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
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
  outlineActionBtn: {
    borderWidth: 1,
    borderColor: "#E60050",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  outlineActionText: { color: "#E60050", fontSize: 11, fontWeight: "700" },
  emptyNote: { fontSize: 11, color: "#868E96", paddingVertical: 10, fontStyle: "italic" },
  roomItemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  roomBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
  },
  roomBadgeText: { fontSize: 13, fontWeight: "800", color: "#E60050" },
  roomDetails: { flex: 1, marginLeft: 12 },
  roomGroupTitle: { fontSize: 13, fontWeight: "700", color: "#212529" },
  roomMetaText: { fontSize: 10.5, color: "#6C757D", marginTop: 2 },
  roomNoteText: { fontSize: 10.5, color: "#B45309", marginTop: 2 },
  editBtn: { borderWidth: 1, borderColor: "#CED4DA", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  editBtnText: { color: "#495057", fontSize: 11, fontWeight: "600" },
  recBadge: { backgroundColor: "#FFF0F4", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  recBadgeText: { color: "#E60050", fontSize: 10, fontWeight: "700" },
  ledgerMetricsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  ledgerBlock: { flex: 1, alignItems: "center" },
  ledgerBlockLabel: { fontSize: 9, fontWeight: "700", color: "#868E96" },
  ledgerBlockValue: { fontSize: 15, fontWeight: "800", color: "#212529", marginTop: 3 },
  recordPaymentBtn: {
    backgroundColor: "#FFF0F4",
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
    marginBottom: 10,
  },
  recordPaymentText: { color: "#E60050", fontSize: 12, fontWeight: "700" },
  paymentRecordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#F1F3F5",
    paddingVertical: 10,
  },
  paymentMainText: { fontSize: 12, fontWeight: "700", color: "#212529" },
  paymentSubText: { fontSize: 10.5, color: "#6C757D", marginTop: 1 },
  paymentDateText: { fontSize: 10, color: "#868E96" },
  errorNotice: {
    padding: 10,
    backgroundColor: "#FFF5F5",
    borderRadius: 8,
    color: "#C92A2A",
    fontSize: 11,
    marginBottom: 12,
  },
  primaryActionBtn: {
    backgroundColor: "#E60050",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryActionText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modalBackdrop: { flex: 1 },
  modalContentSheet: {
    maxHeight: "85%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTopBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalHeaderTitle: { fontSize: 16, fontWeight: "800", color: "#212529" },
  modalCloseText: { fontSize: 18, color: "#868E96", padding: 4 },
});