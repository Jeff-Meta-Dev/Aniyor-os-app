import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { OlaDayMap } from "../../components/OlaDayMap";
import { useNav } from "../../navigation/NavContext";
import {
  getItinerarySnapshot,
  getStopDurationBreakdownLabel,
  removeItineraryStop,
  type ItineraryDay,
  type ItineraryStop,
  type ResearchReview,
} from "../../services/itinerary";

interface Props {
  yatraId?: string;
  yatraTitle?: string;
}

const CATEGORY_STYLES: Record<
  string,
  { bg: string; text: string; dot: string; icon: string }
> = {
  Darshan: { bg: "#FFF0F4", text: "#E60050", dot: "#E60050", icon: "🛕" },
  Travel: { bg: "#E7F5FF", text: "#1864AB", dot: "#1864AB", icon: "🚌" },
  Food: { bg: "#FFF9DB", text: "#D9480F", dot: "#F59F00", icon: "🍱" },
  Stay: { bg: "#F3F0FF", text: "#5F3DC4", dot: "#7950F2", icon: "🏨" },
  Rest: { bg: "#F8F9FA", text: "#495057", dot: "#868E96", icon: "☕" },
  Activity: { bg: "#EBFBEE", text: "#2B8A3E", dot: "#2B8A3E", icon: "🙏" },
};

export const FinalItineraryScreen: React.FC<Props> = ({ yatraId, yatraTitle }) => {
  const { pop, push, stack } = useNav();
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [researchReview, setResearchReview] = useState<ResearchReview | null>(null);
  const [overallSummary, setOverallSummary] = useState("");
  const [removingStopId, setRemovingStopId] = useState<string | null>(null);
  const [mapVisibleDayNumber, setMapVisibleDayNumber] = useState<number | null>(null);
  const previousStackLength = useRef(stack.length);

  const loadItinerary = useCallback(async () => {
    if (!yatraId) {
      setError("Open this itinerary from a Yatra to view its schedule.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const snapshot = await getItinerarySnapshot(yatraId);
      setDays(snapshot.itineraryDays);
      setResearchReview(snapshot.researchReview ?? null);
      setOverallSummary(snapshot.overallSummary ?? "");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Unable to load the itinerary.";
      setError(message);
      Alert.alert("Itinerary could not be loaded", message);
    } finally {
      setLoading(false);
    }
  }, [yatraId]);

  useEffect(() => {
    void loadItinerary();
  }, [loadItinerary]);

  const currentStackLength = stack.length;
  const currentRoute = stack[currentStackLength - 1]?.name;
  useEffect(() => {
    const returnedToItinerary =
      currentStackLength < previousStackLength.current &&
      currentRoute === "FinalItinerary";
    previousStackLength.current = currentStackLength;
    if (returnedToItinerary) {
      void loadItinerary();
    }
  }, [currentRoute, currentStackLength, loadItinerary]);

  const activityCount = days.reduce((total, day) => total + day.stops.length, 0);

  const removeStop = async (dayNumber: number, stop: ItineraryStop) => {
    if (!yatraId || !stop.id || removingStopId) return;

    setRemovingStopId(stop.id);
    try {
      await removeItineraryStop(yatraId, dayNumber, stop.id);
      setDays((currentDays) =>
        currentDays.map((day) =>
          day.dayNumber === dayNumber
            ? {
                ...day,
                stops: day.stops
                  .filter((item) => item.id !== stop.id)
                  .map((item, index) => ({ ...item, stopOrder: index + 1 })),
              }
            : day
        )
      );
    } catch (requestError) {
      Alert.alert(
        "Activity could not be removed",
        requestError instanceof Error ? requestError.message : "Please try again."
      );
    } finally {
      setRemovingStopId(null);
    }
  };

  const confirmRemoveStop = (dayNumber: number, stop: ItineraryStop) => {
    if (Platform.OS === "web") {
      if (globalThis.confirm(`Remove "${stop.title}" from Day ${dayNumber}?`)) {
        void removeStop(dayNumber, stop);
      }
      return;
    }

    Alert.alert("Remove activity?", `Remove "${stop.title}" from Day ${dayNumber}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => void removeStop(dayNumber, stop),
      },
    ]);
  };

  const renderStopCard = (stop: ItineraryStop, index: number, isLast: boolean, dayNumber: number) => {
    const styleMeta = CATEGORY_STYLES[stop.category] || CATEGORY_STYLES.Darshan;

    return (
      <View key={stop.id ?? `${dayNumber}-${index}`} style={styles.timelineRow}>
        {/* Left Column: Colored Node & Vertical Connecting Line */}
        <View style={styles.nodeColumn}>
          <View style={[styles.nodeCircle, { backgroundColor: styleMeta.dot }]} />
          {!isLast && <View style={styles.connectorLine} />}
        </View>

        {/* Right Column: Structured Activity Card */}
        <View style={styles.activityCard}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => push("AddActivity", { yatraId, dayNumber })}
          >
            {/* Card Top: Time Tag & Badges */}
            <View style={styles.cardHeaderRow}>
              <View style={styles.timeTag}>
                <Text style={styles.timeIcon}>⏰</Text>
                <Text style={styles.timeText}>{stop.time}</Text>
              </View>

              <View style={styles.headerRightGroup}>
                <View style={[styles.categoryBadge, { backgroundColor: styleMeta.bg }]}>
                  <Text style={[styles.categoryBadgeText, { color: styleMeta.text }]}>
                    {styleMeta.icon} {stop.category}
                  </Text>
                </View>
                {!!stop.duration && (
                  <View style={styles.durationPill}>
                    <Text style={styles.durationText}>⏱ {stop.duration}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Body Content */}
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{stop.title}</Text>
              {!!stop.notes && <Text style={styles.cardNotes}>{stop.notes}</Text>}
              {!!stop.durationBreakdown && (
                <Text style={styles.cardMetadata}>
                  {getStopDurationBreakdownLabel(stop.durationBreakdown) ??
                    "Time breakdown incomplete — confirm with the Yatra leader."}
                </Text>
              )}
              {!!stop.routeLogistics?.practicalDropOff && (
                <Text style={styles.cardMetadata}>
                  Drop-off: {stop.routeLogistics.practicalDropOff}
                  {stop.routeLogistics.lastMileMode &&
                  stop.routeLogistics.lastMileMode !== "unknown"
                    ? ` · Last mile: ${stop.routeLogistics.lastMileMode.replace("_", " ")}`
                    : ""}
                  {stop.routeLogistics.lastMileMinutes
                    ? ` · ${stop.routeLogistics.lastMileMinutes} min`
                    : ""}
                </Text>
              )}
              {stop.routeLogistics?.vehicleAccess === "restricted" && (
                <Text style={styles.cardMetadata}>
                  Large-vehicle access restricted; verify the drop-off plan.
                </Text>
              )}
            </View>

            {/* Special Transit Pill */}
            {stop.category === "Travel" && (
              <View style={styles.transitCallout}>
                <Text style={styles.transitCalloutText}>
                  🚌 Scheduled transfer · Keep baggage ready
                </Text>
              </View>
            )}
          </TouchableOpacity>
            {stop.id && (
              <View style={styles.activityActions}>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${stop.title}`}
                  style={[
                    styles.editActivityButton,
                    removingStopId !== null && styles.removeActivityButtonDisabled,
                  ]}
                  disabled={removingStopId !== null}
                  onPress={() => push("AddActivity", { yatraId, dayNumber, stop })}
                >
                  <Text style={styles.editActivityText}>Edit activity</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${stop.title} from Day ${dayNumber}`}
                  style={[
                    styles.removeActivityButton,
                    removingStopId !== null && styles.removeActivityButtonDisabled,
                  ]}
                  disabled={removingStopId !== null}
                  onPress={() => confirmRemoveStop(dayNumber, stop)}
                >
                  <Text style={styles.removeActivityText}>
                    {removingStopId === stop.id ? "Removing…" : "Remove activity"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation */}
      <View style={styles.topNav}>
        <TouchableOpacity onPress={pop} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your itinerary</Text>
        <TouchableOpacity
          style={styles.topAction}
          onPress={() => push("ItineraryBuilder", { yatraId, yatraTitle })}
          disabled={!yatraId}
        >
          <Text style={styles.topActionText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Dark Hero Summary Header */}
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>YATRA PLAN</Text>
          <Text style={styles.title}>{yatraTitle || "Your pilgrimage"}</Text>
          <Text style={styles.heroSubtitle}>
            A day-by-day view of your saved itinerary.
          </Text>
          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{days.length}</Text>
              <Text style={styles.metricLabel}>DAYS</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metric}>
              <Text style={styles.metricValue}>{activityCount}</Text>
              <Text style={styles.metricLabel}>ACTIVITIES</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metric}>
              <Text style={styles.metricValue}>
                {days.filter((day) => day.stops.some((stop) => stop.category === "Travel")).length}
              </Text>
              <Text style={styles.metricLabel}>TRAVEL DAYS</Text>
            </View>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#E60050" style={styles.loader} />
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity style={styles.primaryButton} onPress={() => void loadItinerary()}>
              <Text style={styles.primaryButtonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : days.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No itinerary yet</Text>
            <Text style={styles.emptyText}>
              Generate a day-wise plan to see its schedule here.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => push("ExperienceSelection", { yatraId, yatraTitle })}
              disabled={!yatraId}
            >
              <Text style={styles.primaryButtonText}>Choose experiences</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View
              style={[
                styles.reviewNotice,
                researchReview?.status === "complete" &&
                  researchReview.unresolvedQuestions.length === 0 &&
                  researchReview.unverifiedFacts.length === 0 &&
                  styles.reviewNoticeComplete,
              ]}
            >
              <Text style={styles.reviewNoticeTitle}>
                {researchReview?.status === "complete" &&
                researchReview.unresolvedQuestions.length === 0 &&
                researchReview.unverifiedFacts.length === 0
                  ? "AI itinerary ready"
                  : "Review required"}
              </Text>
              <Text style={styles.reviewNoticeText}>
                {researchReview
                  ? [
                      ...researchReview.unverifiedFacts,
                      ...researchReview.unresolvedQuestions,
                    ].join(" ") ||
                    "Confirm current timings, access rules, and group logistics before publishing."
                  : "No verification metadata was returned. Confirm timings, access rules, last-mile logistics, and seasonal changes with the Yatra leader."}
              </Text>
            </View>
            {!!overallSummary && (
              <View style={styles.overallSummaryCard}>
                <Text style={styles.overallSummaryTitle}>Overall itinerary</Text>
                <Text style={styles.overallSummaryText}>{overallSummary}</Text>
              </View>
            )}
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>The journey</Text>
              <Text style={styles.sectionHint}>Tap an activity to view details</Text>
            </View>

            {/* Day Sections */}
            {days.map((day) => (
              <View key={day.id ?? day.dayNumber} style={styles.dayWrapper}>
                {/* Day Header Banner */}
                <View style={styles.dayHeader}>
                  <View style={styles.dayNumberBadge}>
                    <Text style={styles.dayNumberText}>D{day.dayNumber}</Text>
                  </View>
                  <View style={styles.dayHeading}>
                    <Text style={styles.dayTitle}>
                      Day {day.dayNumber}
                      {day.calendarDate ? ` · ${day.calendarDate}` : ""}
                      {" · "}{day.title}
                    </Text>
                    {!!day.subtitle && (
                      <Text style={styles.daySubtitle}>{day.subtitle}</Text>
                    )}
                  </View>
                  <Text style={styles.dayCount}>{day.stops.length} stops</Text>
                </View>

                {/* Day Meta Info */}
                <View style={styles.dayMetaRow}>
                  {!!day.distance && (
                    <Text style={styles.distance}>📍 {day.distance}</Text>
                  )}
                  {!!day.paceTag && (
                    <View style={styles.paceBadge}>
                      <Text style={styles.paceText}>⏱ {day.paceTag}</Text>
                    </View>
                  )}
                </View>

                {!!day.daySummary && (
                  <Text style={styles.summary}>{day.daySummary}</Text>
                )}

                {/* Structured Cards Timeline */}
                <View style={styles.timelineList}>
                  {day.stops.length ? (
                    day.stops.map((stop, index) =>
                      renderStopCard(
                        stop,
                        index,
                        index === day.stops.length - 1,
                        day.dayNumber
                      )
                    )
                  ) : (
                    <Text style={styles.noActivities}>
                      No activities scheduled for this day yet.
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ expanded: mapVisibleDayNumber === day.dayNumber }}
                  style={styles.mapButton}
                  onPress={() =>
                    setMapVisibleDayNumber((current) =>
                      current === day.dayNumber ? null : day.dayNumber
                    )
                  }
                >
                  <Text style={styles.mapButtonText}>
                    {mapVisibleDayNumber === day.dayNumber ? "Hide" : "Show"} day on OLA Maps
                  </Text>
                </TouchableOpacity>
                {mapVisibleDayNumber === day.dayNumber && (
                  <OlaDayMap
                    key={day.id ?? day.dayNumber}
                    dayTitle={`Day ${day.dayNumber}${day.calendarDate ? ` · ${day.calendarDate}` : ""} · ${day.title}`}
                    area={day.subtitle}
                    stops={day.stops}
                  />
                )}

                {/* Day Bottom Actions */}
                <View style={styles.dayActions}>
                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => push("DayEditor", { yatraId, dayNumber: day.dayNumber })}
                  >
                    <Text style={styles.secondaryButtonText}>Review day</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => push("AddActivity", { yatraId, dayNumber: day.dayNumber })}
                  >
                    <Text style={styles.addButtonText}>＋ Activity</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA", paddingTop: 14 },
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderColor: "#F1F3F5",
  },
  backBtn: { width: 34, padding: 4 },
  backIcon: { fontSize: 22, color: "#212529" },
  headerTitle: { color: "#212529", fontSize: 16, fontWeight: "700" },
  topAction: { width: 44, alignItems: "flex-end", padding: 4 },
  topActionText: { color: "#E60050", fontSize: 13, fontWeight: "700" },
  scroll: { padding: 16, paddingBottom: 50 },

  /* Hero Section */
  hero: { backgroundColor: "#212529", borderRadius: 20, padding: 18, marginBottom: 20 },
  eyebrow: { color: "#FF8EAC", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  title: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginTop: 6 },
  heroSubtitle: { color: "#CED4DA", fontSize: 11, marginTop: 4 },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#343A40",
  },
  metric: { alignItems: "center", flex: 1 },
  metricValue: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  metricLabel: { color: "#ADB5BD", fontSize: 8.5, fontWeight: "700", marginTop: 3 },
  metricDivider: { width: 1, height: 26, backgroundColor: "#495057" },
  loader: { marginTop: 40 },
  reviewNotice: {
    backgroundColor: "#FFF4E6",
    borderColor: "#FFD8A8",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  reviewNoticeComplete: { backgroundColor: "#EBFBEE", borderColor: "#B2F2BB" },
  reviewNoticeTitle: { color: "#A04B00", fontSize: 12, fontWeight: "800" },
  reviewNoticeText: { color: "#495057", fontSize: 11, lineHeight: 16, marginTop: 4 },
  overallSummaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 14,
    marginBottom: 16,
  },
  overallSummaryTitle: { color: "#212529", fontSize: 13, fontWeight: "800" },
  overallSummaryText: { color: "#6C757D", fontSize: 12, lineHeight: 17, marginTop: 4 },

  /* Section Title */
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  sectionTitle: { color: "#212529", fontSize: 17, fontWeight: "800" },
  sectionHint: { color: "#868E96", fontSize: 11 },

  /* Day Section Card */
  dayWrapper: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 16,
    marginBottom: 16,
  },
  dayHeader: { flexDirection: "row", alignItems: "center" },
  dayNumberBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  dayNumberText: { color: "#E60050", fontSize: 13, fontWeight: "800" },
  dayHeading: { flex: 1 },
  dayTitle: { color: "#212529", fontSize: 15, fontWeight: "800" },
  daySubtitle: { color: "#6C757D", fontSize: 11, marginTop: 2 },
  dayCount: {
    color: "#868E96",
    fontSize: 10,
    fontWeight: "700",
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  dayMetaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  distance: { color: "#6C757D", fontSize: 11 },
  summary: { color: "#495057", fontSize: 11.5, lineHeight: 17, marginTop: 8 },
  paceBadge: {
    backgroundColor: "#E7F5FF",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  paceText: { color: "#1864AB", fontSize: 9.5, fontWeight: "700" },

  /* Timeline & Activity Card Styles */
  timelineList: { marginTop: 14, marginBottom: 8 },
  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  nodeColumn: {
    width: 24,
    alignItems: "center",
    alignSelf: "stretch",
  },
  nodeCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 18,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    zIndex: 1,
  },
  connectorLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E9ECEF",
    marginVertical: 2,
  },
  activityCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 12,
    marginBottom: 12,
    marginLeft: 4,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  removeActivityButton: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFF0F4",
  },
  activityActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 8,
  },
  editActivityButton: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#E7F5FF",
  },
  editActivityText: { color: "#1864AB", fontSize: 10, fontWeight: "700" },
  removeActivityButtonDisabled: { opacity: 0.5 },
  removeActivityText: { color: "#C90046", fontSize: 10, fontWeight: "700" },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  timeTag: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeIcon: { fontSize: 11, marginRight: 4 },
  timeText: { fontSize: 11, fontWeight: "700", color: "#212529" },
  headerRightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  categoryBadgeText: { fontSize: 9.5, fontWeight: "700" },
  durationPill: {
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  durationPillText: { fontSize: 9.5, color: "#6C757D", fontWeight: "600" },
  cardBody: { marginBottom: 2 },
  cardTitle: { fontSize: 13, fontWeight: "800", color: "#212529" },
  cardNotes: { fontSize: 11, color: "#6C757D", marginTop: 2, lineHeight: 16 },
  cardMetadata: { fontSize: 10, color: "#495057", marginTop: 4, lineHeight: 14 },
  transitCallout: {
    backgroundColor: "#F8F9FA",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 6,
  },
  transitCalloutText: { fontSize: 9.5, color: "#495057", fontWeight: "600" },
  noActivities: { color: "#868E96", fontSize: 11, textAlign: "center", marginVertical: 12 },
  mapButton: {
    alignItems: "center",
    paddingVertical: 9,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: "#E7F5FF",
  },
  mapButtonText: { color: "#1864AB", fontSize: 11, fontWeight: "700" },

  /* Day Actions */
  dayActions: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F3F5",
    paddingTop: 12,
    marginTop: 4,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  secondaryButtonText: { color: "#495057", fontSize: 11, fontWeight: "700" },
  addButton: {
    flex: 1,
    backgroundColor: "#FFF0F4",
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  addButtonText: { color: "#E60050", fontSize: 11, fontWeight: "700" },

  /* Empty State */
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9ECEF",
  },
  emptyTitle: { color: "#212529", fontSize: 15, fontWeight: "800", marginBottom: 5 },
  emptyText: { color: "#6C757D", fontSize: 12, lineHeight: 18, textAlign: "center" },
  primaryButton: {
    backgroundColor: "#E60050",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 14,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  durationText: {
    fontSize: 10,
    color: "#6C757D",
    fontWeight: "600",
  },
});