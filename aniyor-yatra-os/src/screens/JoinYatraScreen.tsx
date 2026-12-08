import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Bus,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Screen } from "../components/Layout";
import { T } from "../components/Text";
import { useNav } from "../navigation/NavContext";
import {
  joinYatraByInvite,
  previewYatraInvite,
  type YatraInvitePreview,
} from "../services/yatras";
import { useTheme } from "../theme/ThemeProvider";

const MAX_CONTENT_WIDTH = 920;
const GAP = 12;

type TransportForm = {
  mode: string;
  provider: string;
  reference: string;
  from: string;
  to: string;
  departureDate: string;
  arrivalDate: string;
};

type AccommodationForm = {
  propertyName: string;
  reference: string;
  address: string;
  checkInDate: string;
  checkOutDate: string;
};

function formatDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

function titleCase(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function useContainerWidth() {
  const [width, setWidth] = useState(0);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    setWidth((prev) => (prev === next ? prev : next));
  }, []);
  return { width, onLayout };
}

export default function JoinYatraScreen() {
  const { c } = useTheme();
  const { pop, push, replace } = useNav();
  const { width, onLayout } = useContainerWidth();

  const isWide = width >= 640;
  const isPairable = width >= 500;
  const halfWidth = isWide ? Math.floor((width - GAP) / 2) : undefined;

  const [inviteCode, setInviteCode] = useState("");
  const [preview, setPreview] = useState<YatraInvitePreview | null>(null);
  const [transportEnabled, setTransportEnabled] = useState(false);
  const [accommodationEnabled, setAccommodationEnabled] = useState(false);
  const [transport, setTransport] = useState<TransportForm>({
    mode: "",
    provider: "",
    reference: "",
    from: "",
    to: "",
    departureDate: "",
    arrivalDate: "",
  });
  const [accommodation, setAccommodation] = useState<AccommodationForm>({
    propertyName: "",
    reference: "",
    address: "",
    checkInDate: "",
    checkOutDate: "",
  });
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const findYatra = async () => {
    const code = inviteCode.trim();
    if (!code) {
      setError("Enter the invite code to find a Yatra.");
      return;
    }

    setLoadingPreview(true);
    setError(null);
    setPreview(null);
    try {
      setPreview(await previewYatraInvite(code));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to find a Yatra with that code."
      );
    } finally {
      setLoadingPreview(false);
    }
  };

  const submitJoin = async () => {
    if (!preview) return;
    if (
      transportEnabled &&
      (!transport.mode.trim() || !transport.from.trim() || !transport.to.trim())
    ) {
      setError(
        "Add your transport mode, origin, and destination, or turn off the transport option."
      );
      return;
    }
    if (
      accommodationEnabled &&
      (!accommodation.propertyName.trim() ||
        !accommodation.checkInDate.trim() ||
        !accommodation.checkOutDate.trim())
    ) {
      setError(
        "Add the stay name and check-in/check-out dates, or turn off the accommodation option."
      );
      return;
    }

    setJoining(true);
    setError(null);
    try {
      const result = await joinYatraByInvite(inviteCode.trim(), {
        ...(transportEnabled ? { transportDetails: transport } : {}),
        ...(accommodationEnabled ? { accommodationDetails: accommodation } : {}),
      });
      replace("Workspace", { yatraId: result.yatra.id });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to join this Yatra."
      );
    } finally {
      setJoining(false);
    }
  };

  const openWorkspace = () => {
    if (preview) push("Workspace", { yatraId: preview.id });
  };

  const updateTransport = (key: keyof TransportForm, value: string) => {
    setTransport((current) => ({ ...current, [key]: value }));
  };
  const updateAccommodation = (key: keyof AccommodationForm, value: string) => {
    setAccommodation((current) => ({ ...current, [key]: value }));
  };

  const activeStep = preview ? 2 : 1;
  const fillRatio = preview
    ? Math.min(
        100,
        Math.round(
          (preview.current_people_count / Math.max(preview.max_people || 1, 1)) *
            100
        )
      )
    : 0;

  return (
    <Screen>
      <View
        style={{
          width: "100%",
          maxWidth: MAX_CONTENT_WIDTH,
          alignSelf: "center",
        }}
      >
        <View onLayout={onLayout}>
          {/* Sacred Hero Banner */}
          <View
            style={[
              styles.heroBanner,
              {
                backgroundColor: c.primarySoft,
                borderColor: `${c.gold}77`,
              },
            ]}
          >
            {/* Subtle decorative golden rings */}
            <View
              pointerEvents="none"
              style={[styles.decorRingLarge, { borderColor: `${c.gold}28` }]}
            />
            <View
              pointerEvents="none"
              style={[styles.decorRingSmall, { borderColor: `${c.primary}22` }]}
            />

            <Pressable
              onPress={pop}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.backPill,
                {
                  backgroundColor: c.surface,
                  borderColor: `${c.gold}55`,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ArrowLeft size={15} color={c.primaryDeep} />
              <T
                v="caption"
                style={{
                  color: c.primaryDeep,
                  fontWeight: "700",
                  fontSize: 12.5,
                }}
              >
                Back
              </T>
            </Pressable>

            <View style={styles.heroTitleBlock}>
              <View style={styles.eyebrowRow}>
                <Sparkles size={13} color={c.primaryDeep} />
                <T
                  v="caption"
                  style={{
                    color: c.primaryDeep,
                    fontWeight: "700",
                    letterSpacing: 0.9,
                    fontSize: 11,
                    textTransform: "uppercase",
                  }}
                >
                  Sacred Sangha Invitation
                </T>
              </View>

              <T v="h1" style={{ marginTop: 4 }}>
                Join a Yatra
              </T>
              <T
                v="small"
                color="mute"
                style={{ marginTop: 4, lineHeight: 20, maxWidth: 520 }}
              >
                Enter the organizer’s invite code to preview the sacred
                itinerary and join your fellow yatris.
              </T>
            </View>

            {/* 3-Step Journey Tracker */}
            <View style={styles.stepsRow}>
              {[
                { num: 1, label: "Invite Code" },
                { num: 2, label: "Review Yatra" },
                { num: 3, label: "Join Sangha" },
              ].map((step) => {
                const isDone = activeStep > step.num;
                const isCurrent = activeStep === step.num;
                return (
                  <View
                    key={step.num}
                    style={[
                      styles.stepChip,
                      {
                        backgroundColor: isCurrent
                          ? c.primary
                          : isDone
                            ? c.surface
                            : "rgba(255,255,255,0.55)",
                        borderColor: isCurrent
                          ? c.primary
                          : isDone
                            ? c.gold
                            : `${c.gold}44`,
                      },
                    ]}
                  >
                    <T
                      v="caption"
                      style={{
                        fontSize: 11,
                        fontWeight: "700",
                        color: isCurrent ? "#FFFFFF" : c.primaryDeep,
                      }}
                    >
                      {isDone ? "✓" : `${step.num}.`} {step.label}
                    </T>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Elevated Invite Code Box */}
          <View
            style={[
              styles.surfaceCard,
              styles.floatingCodeCard,
              {
                backgroundColor: c.surface,
                borderColor: `${c.gold}66`,
              },
            ]}
          >
            <View style={styles.codeHeaderRow}>
              <View
                style={[styles.iconBox, { backgroundColor: c.primarySoft }]}
              >
                <Ticket size={17} color={c.primaryDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" style={{ fontSize: 15, fontWeight: "700" }}>
                  Enter Invite Code
                </T>
                <T v="caption" color="mute">
                  Paste or type the code shared on WhatsApp or SMS
                </T>
              </View>
            </View>

            <View style={[styles.codeInputRow, isWide && styles.codeInputWide]}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Yatra invite code"
                  value={inviteCode}
                  onChangeText={(value) => {
                    setInviteCode(value);
                    setPreview(null);
                    setError(null);
                  }}
                  placeholder="e.g. VRINDAVAN-2026"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                  onSubmitEditing={() => void findYatra()}
                />
              </View>
              <Button
                label={loadingPreview ? "Finding…" : "Find Yatra"}
                icon={<ArrowRight size={17} color={c.onPrimary} />}
                onPress={() => void findYatra()}
                disabled={loadingPreview || inviteCode.trim().length === 0}
                style={isWide ? styles.findBtnWide : { marginTop: 12 }}
              />
            </View>
          </View>

          {/* Error Banner */}
          {error ? (
            <View style={styles.errorBanner}>
              <AlertCircle size={17} color="#B91C1C" style={{ marginTop: 1 }} />
              <T
                v="small"
                style={{ color: "#B91C1C", flex: 1, lineHeight: 20 }}
              >
                {error}
              </T>
            </View>
          ) : null}

          {/* Empty / Guidance State before Preview */}
          {!preview && !error ? (
            <View
              style={[
                styles.guidanceCard,
                {
                  backgroundColor: c.surfaceAlt,
                  borderColor: `${c.gold}38`,
                },
              ]}
            >
              <View
                style={[styles.iconBox, { backgroundColor: c.primarySoft }]}
              >
                <Compass size={18} color={c.primaryDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" style={{ fontSize: 13.5, fontWeight: "700" }}>
                  What happens next?
                </T>
                <T
                  v="caption"
                  color="mute"
                  style={{ marginTop: 3, lineHeight: 18 }}
                >
                  You will see the destination, dates, group stays, and
                  transport before confirming your spot.
                </T>
              </View>
            </View>
          ) : null}

          {/* Preview Content */}
          {preview ? (
            <View style={styles.content}>
              {/* Hero Preview Card */}
              <View
                style={[
                  styles.surfaceCard,
                  {
                    padding: 0,
                    overflow: "hidden",
                    backgroundColor: c.surface,
                    borderColor: `${c.gold}80`,
                  },
                ]}
              >
                <View style={styles.accentBar}>
                  <View style={{ flex: 2, backgroundColor: c.primary }} />
                  <View style={{ flex: 1, backgroundColor: c.gold }} />
                </View>

                <View style={{ padding: 16 }}>
                  <View style={styles.previewBadgesRow}>
                    <View
                      style={[styles.pill, { backgroundColor: c.primarySoft }]}
                    >
                      <T
                        v="caption"
                        style={{
                          color: c.primaryDeep,
                          fontWeight: "700",
                          fontSize: 11,
                        }}
                      >
                        {preview.duration_days} Days
                      </T>
                    </View>
                    <View
                      style={[
                        styles.pill,
                        {
                          backgroundColor: c.surfaceAlt,
                          borderWidth: 1,
                          borderColor: c.line,
                        },
                      ]}
                    >
                      <T
                        v="caption"
                        style={{
                          color: c.text,
                          fontWeight: "600",
                          fontSize: 11,
                        }}
                      >
                        {titleCase(preview.status)}
                      </T>
                    </View>
                  </View>

                  <T
                    v="h2"
                    style={{
                      marginTop: 10,
                      fontSize: 21,
                      lineHeight: 27,
                      fontWeight: "700",
                    }}
                  >
                    {preview.title}
                  </T>

                  <View style={styles.metaRow}>
                    <MapPin size={15} color={c.gold} />
                    <T
                      v="small"
                      style={{ flex: 1, fontWeight: "600", lineHeight: 20 }}
                    >
                      {preview.destination}
                    </T>
                  </View>

                  <View style={styles.metaRow}>
                    <CalendarDays size={15} color={c.primary} />
                    <T v="small" color="mute" style={{ flex: 1 }}>
                      {formatDateRange(preview.start_date, preview.end_date)}
                    </T>
                  </View>

                  <View
                    style={[
                      styles.occupancyBox,
                      {
                        backgroundColor: c.surfaceAlt,
                        borderColor: c.line,
                      },
                    ]}
                  >
                    <View style={styles.occupancyLabels}>
                      <View style={styles.inlineRow}>
                        <Users size={14} color={c.primaryDeep} />
                        <T v="caption" style={{ fontWeight: "600" }}>
                          Sangha Capacity
                        </T>
                      </View>
                      <T v="caption" style={{ fontWeight: "700" }}>
                        {preview.current_people_count} / {preview.max_people}{" "}
                        yatris
                      </T>
                    </View>
                    <View
                      style={[
                        styles.progressTrack,
                        { backgroundColor: c.primarySoft },
                      ]}
                    >
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${fillRatio}%`,
                            backgroundColor: c.gold,
                          },
                        ]}
                      />
                    </View>
                  </View>

                  {preview.alreadyMember ? (
                    <View
                      style={[
                        styles.memberBanner,
                        { backgroundColor: c.primarySoft },
                      ]}
                    >
                      <CheckCircle2 size={15} color={c.primaryDeep} />
                      <T
                        v="caption"
                        style={{
                          color: c.primaryDeep,
                          fontWeight: "700",
                          flex: 1,
                        }}
                      >
                        You are already a member of this Yatra.
                      </T>
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Organizer-prebooked arrangements */}
              <View style={styles.section}>
                <View>
                  <T v="h3">Organizer-prebooked arrangements</T>
                  <T v="caption" color="mute" style={{ marginTop: 3 }}>
                    These details are already saved for the group.
                  </T>
                </View>

                <View
                  style={[
                    styles.arrangementGrid,
                    isWide && styles.arrangementGridWide,
                  ]}
                >
                  {/* Group Transport */}
                  <View style={{ width: halfWidth ?? "100%", gap: 10 }}>
                    {preview.groupTransport.length ? (
                      preview.groupTransport.map((item, index) => (
                        <View
                          key={`transport-${index}`}
                          style={[
                            styles.surfaceCard,
                            {
                              backgroundColor: c.surface,
                              borderColor: `${c.gold}44`,
                              gap: 8,
                            },
                          ]}
                        >
                          <View style={styles.arrangementHeading}>
                            <View
                              style={[
                                styles.iconBox,
                                { backgroundColor: c.primarySoft },
                              ]}
                            >
                              <Bus size={16} color={c.primaryDeep} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <T v="title" style={{ fontSize: 14.5 }}>
                                {item.title}
                              </T>
                              <T v="caption" color="mute">
                                {titleCase(item.mode)}
                                {item.route_name ? ` · ${item.route_name}` : ""}
                              </T>
                            </View>
                          </View>

                          {item.pickup_point || item.dropoff_point ? (
                            <View style={styles.detailLine}>
                              <MapPin size={13} color={c.gold} />
                              <T
                                v="caption"
                                color="mute"
                                style={styles.arrangementText}
                              >
                                {item.pickup_point || "Pickup TBD"} →{" "}
                                {item.dropoff_point || "Drop-off TBD"}
                              </T>
                            </View>
                          ) : null}

                          {item.departure_time || item.arrival_time ? (
                            <View style={styles.detailLine}>
                              <Clock size={13} color={c.mute} />
                              <T
                                v="caption"
                                color="mute"
                                style={styles.arrangementText}
                              >
                                {item.departure_time || "Time TBD"} –{" "}
                                {item.arrival_time || "Time TBD"}
                              </T>
                            </View>
                          ) : null}
                        </View>
                      ))
                    ) : (
                      <View
                        style={[
                          styles.surfaceCard,
                          {
                            backgroundColor: c.surfaceAlt,
                            borderColor: c.line,
                          },
                        ]}
                      >
                        <View style={styles.inlineRow}>
                          <Bus size={15} color={c.mute} />
                          <T v="caption" color="mute">
                            No group transport has been added yet.
                          </T>
                        </View>
                      </View>
                    )}
                  </View>

                  {/* Group Accommodations */}
                  <View style={{ width: halfWidth ?? "100%", gap: 10 }}>
                    {preview.groupAccommodations.length ? (
                      preview.groupAccommodations.map((item, index) => (
                        <View
                          key={`stay-${index}`}
                          style={[
                            styles.surfaceCard,
                            {
                              backgroundColor: c.surface,
                              borderColor: `${c.gold}44`,
                              gap: 8,
                            },
                          ]}
                        >
                          <View style={styles.arrangementHeading}>
                            <View
                              style={[
                                styles.iconBox,
                                { backgroundColor: c.primarySoft },
                              ]}
                            >
                              <BedDouble size={16} color={c.primaryDeep} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <T v="title" style={{ fontSize: 14.5 }}>
                                {item.property_name}
                              </T>
                              <T v="caption" color="mute">
                                {formatDate(item.check_in_date)} –{" "}
                                {formatDate(item.check_out_date)}
                              </T>
                            </View>
                          </View>

                          {item.location_address ? (
                            <View style={styles.detailLine}>
                              <MapPin size={13} color={c.gold} />
                              <T
                                v="caption"
                                color="mute"
                                style={styles.arrangementText}
                              >
                                {item.location_address}
                              </T>
                            </View>
                          ) : null}

                          {item.amenities?.length ? (
                            <View style={styles.amenitiesWrap}>
                              {item.amenities.map((amenity) => (
                                <View
                                  key={amenity}
                                  style={[
                                    styles.amenityChip,
                                    {
                                      backgroundColor: c.surfaceAlt,
                                      borderColor: c.line,
                                    },
                                  ]}
                                >
                                  <T v="caption" style={{ fontSize: 11 }}>
                                    {amenity}
                                  </T>
                                </View>
                              ))}
                            </View>
                          ) : null}
                        </View>
                      ))
                    ) : (
                      <View
                        style={[
                          styles.surfaceCard,
                          {
                            backgroundColor: c.surfaceAlt,
                            borderColor: c.line,
                          },
                        ]}
                      >
                        <View style={styles.inlineRow}>
                          <BedDouble size={15} color={c.mute} />
                          <T v="caption" color="mute">
                            No group accommodation has been added yet.
                          </T>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </View>

              {/* Personal Prebooked Details */}
              {!preview.alreadyMember && (
                <View style={styles.section}>
                  <View>
                    <T v="h3">Your prebooked details</T>
                    <T v="caption" color="mute" style={{ marginTop: 3 }}>
                      Optional. Add arrangements you booked yourself, or join
                      without them.
                    </T>
                  </View>

                  <BookingToggle
                    title="I have prebooked my transport"
                    subtitle="Train, flight, bus, or private vehicle"
                    icon="transport"
                    selected={transportEnabled}
                    onPress={() => setTransportEnabled((value) => !value)}
                  />

                  {transportEnabled ? (
                    <View
                      style={[
                        styles.surfaceCard,
                        {
                          backgroundColor: c.surface,
                          borderColor: `${c.gold}66`,
                          gap: 12,
                        },
                      ]}
                    >
                      <Field
                        label="Mode (train, flight, bus…)"
                        value={transport.mode}
                        onChangeText={(value) => updateTransport("mode", value)}
                      />

                      <View
                        style={[
                          styles.fieldPair,
                          isPairable && styles.fieldPairRow,
                        ]}
                      >
                        <View style={styles.fieldFlex}>
                          <Field
                            label="From"
                            value={transport.from}
                            onChangeText={(value) =>
                              updateTransport("from", value)
                            }
                          />
                        </View>
                        <View style={styles.fieldFlex}>
                          <Field
                            label="To"
                            value={transport.to}
                            onChangeText={(value) =>
                              updateTransport("to", value)
                            }
                          />
                        </View>
                      </View>

                      <View
                        style={[
                          styles.fieldPair,
                          isPairable && styles.fieldPairRow,
                        ]}
                      >
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Provider or operator (optional)"
                            value={transport.provider}
                            onChangeText={(value) =>
                              updateTransport("provider", value)
                            }
                          />
                        </View>
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Booking reference (optional)"
                            value={transport.reference}
                            onChangeText={(value) =>
                              updateTransport("reference", value)
                            }
                          />
                        </View>
                      </View>

                      <View
                        style={[
                          styles.fieldPair,
                          isPairable && styles.fieldPairRow,
                        ]}
                      >
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Departure (YYYY-MM-DD)"
                            value={transport.departureDate}
                            onChangeText={(value) =>
                              updateTransport("departureDate", value)
                            }
                          />
                        </View>
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Arrival (YYYY-MM-DD)"
                            value={transport.arrivalDate}
                            onChangeText={(value) =>
                              updateTransport("arrivalDate", value)
                            }
                          />
                        </View>
                      </View>
                    </View>
                  ) : null}

                  <BookingToggle
                    title="I have prebooked my accommodation"
                    subtitle="Dharamshala, ashram, or hotel stay"
                    icon="stay"
                    selected={accommodationEnabled}
                    onPress={() => setAccommodationEnabled((value) => !value)}
                  />

                  {accommodationEnabled ? (
                    <View
                      style={[
                        styles.surfaceCard,
                        {
                          backgroundColor: c.surface,
                          borderColor: `${c.gold}66`,
                          gap: 12,
                        },
                      ]}
                    >
                      <Field
                        label="Property name"
                        value={accommodation.propertyName}
                        onChangeText={(value) =>
                          updateAccommodation("propertyName", value)
                        }
                      />

                      <View
                        style={[
                          styles.fieldPair,
                          isPairable && styles.fieldPairRow,
                        ]}
                      >
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Address (optional)"
                            value={accommodation.address}
                            onChangeText={(value) =>
                              updateAccommodation("address", value)
                            }
                          />
                        </View>
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Booking reference (optional)"
                            value={accommodation.reference}
                            onChangeText={(value) =>
                              updateAccommodation("reference", value)
                            }
                          />
                        </View>
                      </View>

                      <View
                        style={[
                          styles.fieldPair,
                          isPairable && styles.fieldPairRow,
                        ]}
                      >
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Check-in (YYYY-MM-DD)"
                            value={accommodation.checkInDate}
                            onChangeText={(value) =>
                              updateAccommodation("checkInDate", value)
                            }
                          />
                        </View>
                        <View style={styles.fieldFlex}>
                          <Field
                            label="Check-out (YYYY-MM-DD)"
                            value={accommodation.checkOutDate}
                            onChangeText={(value) =>
                              updateAccommodation("checkOutDate", value)
                            }
                          />
                        </View>
                      </View>
                    </View>
                  ) : null}

                  <T v="caption" color="mute" style={{ lineHeight: 19 }}>
                    Your booking information is stored with your Yatra
                    membership. You can leave both options off to skip.
                  </T>
                </View>
              )}

              {/* Primary CTA */}
              <Button
                label={
                  preview.alreadyMember
                    ? "Open Yatra workspace"
                    : joining
                      ? "Joining…"
                      : preview.current_people_count >= preview.max_people
                        ? "Yatra is full"
                        : "Join Yatra"
                }
                icon={<ArrowRight size={17} color={c.onPrimary} />}
                onPress={
                  preview.alreadyMember ? openWorkspace : () => void submitJoin()
                }
                disabled={
                  joining ||
                  loadingPreview ||
                  (!preview.alreadyMember &&
                    preview.current_people_count >= preview.max_people)
                }
                style={{ marginTop: 6, marginBottom: 32 }}
              />
            </View>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

function BookingToggle({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: "transport" | "stay";
  selected: boolean;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const CheckIcon = selected ? Check : Circle;
  const FeatureIcon = icon === "transport" ? Bus : BedDouble;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bookingToggle,
        {
          borderColor: selected ? c.gold : c.line,
          backgroundColor: selected ? c.primarySoft : c.surface,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          { backgroundColor: selected ? c.surface : c.surfaceAlt },
        ]}
      >
        <FeatureIcon size={16} color={selected ? c.primaryDeep : c.mute} />
      </View>
      <View style={{ flex: 1 }}>
        <T v="small" style={{ fontWeight: "700" }}>
          {title}
        </T>
        <T v="caption" color="mute">
          {subtitle}
        </T>
      </View>
      <View
        style={[styles.checkCircle, selected && { backgroundColor: c.primary }]}
      >
        <CheckIcon
          size={selected ? 14 : 19}
          color={selected ? "#FFFFFF" : c.mute}
        />
      </View>
    </Pressable>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: "#8C5A1B",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
  },
  android: {
    elevation: 3,
  },
  default: {},
});

const styles = StyleSheet.create({
  heroBanner: {
    marginTop: 12,
    padding: 18,
    paddingBottom: 34,
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  decorRingLarge: {
    position: "absolute",
    right: -40,
    top: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 18,
  },
  decorRingSmall: {
    position: "absolute",
    right: 26,
    bottom: -36,
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 10,
  },
  backPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  heroTitleBlock: {
    marginTop: 16,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  stepsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
  },
  stepChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  surfaceCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    ...cardShadow,
  },
  floatingCodeCard: {
    marginTop: -20,
    marginHorizontal: 6,
  },
  codeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  codeInputRow: {
    gap: 4,
  },
  codeInputWide: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  findBtnWide: {
    minWidth: 160,
    marginBottom: 2,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 14,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  guidanceCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 16,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  content: {
    gap: 18,
    marginTop: 18,
  },
  accentBar: {
    flexDirection: "row",
    height: 4,
    width: "100%",
  },
  previewBadgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  occupancyBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 7,
  },
  occupancyLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  memberBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  section: {
    gap: 10,
  },
  arrangementGrid: {
    gap: 10,
  },
  arrangementGridWide: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  arrangementHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  arrangementText: {
    flex: 1,
    lineHeight: 18,
  },
  amenitiesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  amenityChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bookingToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderRadius: 16,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldPair: {
    gap: 12,
  },
  fieldPairRow: {
    flexDirection: "row",
    gap: 12,
  },
  fieldFlex: {
    flex: 1,
    minWidth: 0,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});