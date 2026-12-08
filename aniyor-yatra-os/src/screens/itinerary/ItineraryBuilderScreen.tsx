import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { OlaDayMap } from "../../components/OlaDayMap";
import { useNav } from "../../navigation/NavContext";
import {
  generateItinerary,
  getStopDurationBreakdownLabel,
  getItinerarySnapshot,
  type ItineraryDay,
  type ItineraryStop,
  type ResearchReview,
  type SelectedExperience,
} from "../../services/itinerary";

interface Props {
  yatraId?: string;
  yatraTitle?: string;
  selectedExperiences?: SelectedExperience[];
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

export const ItineraryBuilderScreen: React.FC<Props> = ({
  yatraId,
  yatraTitle,
  selectedExperiences,
}) => {
  const { pop, push, stack } = useNav();
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [researchReview, setResearchReview] = useState<ResearchReview | null>(null);
  const [overallSummary, setOverallSummary] = useState("");
  const [mapVisible, setMapVisible] = useState(false);
  const previousStackLength = useRef(stack.length);
  const generationInFlight = useRef(false);

  const loadItinerary = useCallback(async () => {
    if (!yatraId) {
      const message = "A Yatra is required before viewing its itinerary.";
      setError(message);
      setLoading(false);
      Alert.alert("Yatra required", message);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const snapshot = await getItinerarySnapshot(yatraId);
      setDays(snapshot.itineraryDays);
      setResearchReview(snapshot.researchReview ?? null);
      setOverallSummary(snapshot.overallSummary ?? "");
      setSelectedDayNumber((current) =>
        snapshot.itineraryDays.some((day) => day.dayNumber === current)
          ? current
          : snapshot.itineraryDays[0]?.dayNumber ?? 1
      );
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : "Unable to load itinerary.";
      setError(message);
      Alert.alert("Itinerary could not be loaded", message);
    } finally {
      setLoading(false);
    }
  }, [yatraId]);

  const runGeneration = useCallback(async () => {
    if (generationInFlight.current) return;
    if (!yatraId) {
      const message = "A Yatra is required before generating an itinerary.";
      setError(message);
      setLoading(false);
      Alert.alert("Yatra required", message);
      return;
    }

    generationInFlight.current = true;
    setGenerating(true);
    setLoading(true);
    setError(null);
    try {
      const response = await generateItinerary(yatraId, selectedExperiences ?? []);
      setDays(response.itineraryDays);
      setResearchReview(response.researchReview ?? null);
      setOverallSummary(response.overallSummary ?? "");
      setSelectedDayNumber(response.itineraryDays[0]?.dayNumber ?? 1);
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : "Unable to generate itinerary.";
      setError(message);
      Alert.alert("Itinerary could not be generated", message);
    } finally {
      generationInFlight.current = false;
      setGenerating(false);
      setLoading(false);
    }
  }, [selectedExperiences, yatraId]);

  useEffect(() => {
    if (selectedExperiences !== undefined) {
      void runGeneration();
    } else {
      void loadItinerary();
    }
  }, [loadItinerary, runGeneration, selectedExperiences]);

  const currentStackLength = stack.length;
  const currentRoute = stack[currentStackLength - 1]?.name;
  useEffect(() => {
    const returnedToBuilder =
      currentStackLength < previousStackLength.current &&
      currentRoute === "ItineraryBuilder";
    previousStackLength.current = currentStackLength;
    if (returnedToBuilder) {
      void loadItinerary();
    }
  }, [currentRoute, currentStackLength, loadItinerary]);

  const selectedDay = days.find((day) => day.dayNumber === selectedDayNumber);

  const renderActivityCard = (stop: ItineraryStop, index: number, isLast: boolean) => {
    const styleMeta =
      CATEGORY_STYLES[stop.category] || CATEGORY_STYLES.Darshan;

    return (
      <View key={stop.id ?? `${selectedDay?.dayNumber}-${index}`} style={styles.timelineItemRow}>
        {/* Left Column: Timeline Node & Connecting Line */}
        <View style={styles.nodeColumn}>
          <View style={[styles.nodeCircle, { backgroundColor: styleMeta.dot }]} />
          {!isLast && <View style={styles.timelineConnectorLine} />}
        </View>

        {/* Right Column: Interactive Activity Card */}
        <View style={styles.activityCard}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() =>
              push("AddActivity", {
                yatraId,
                dayNumber: selectedDay?.dayNumber,
              })
            }
          >
          {/* Card Top: Time, Category Badge & Duration */}
          <View style={styles.cardHeader}>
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
                  <Text style={styles.durationPillText}>⏱ {stop.duration}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Card Content: Title, Icon & Description */}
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

          {/* Secondary Sub-Tag or Transit Tag if specified */}
          {stop.category === "Travel" && (
            <View style={styles.transitCallout}>
              <Text style={styles.transitCalloutText}>
                🚌 Scheduled transfer · Keep baggage ready
              </Text>
            </View>
          )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Navigation Bar */}
      <View style={styles.topNav}>
        <TouchableOpacity onPress={pop} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => void runGeneration()}
          disabled={loading || generating}
          style={styles.regenBtn}
        >
          <Text style={styles.regenText}>
            {generating ? "Generating..." : "🔄 Regenerate"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <Text style={styles.title}>{yatraTitle || "Your Yatra Itinerary"}</Text>
        <View style={styles.aiBadge}>
          <Text style={styles.aiBadgeText}>✦ AI Generated</Text>
        </View>
        <Text style={styles.metaLine}>
          {days.length} {days.length === 1 ? "day" : "days"} · Curated for devotion
        </Text>

        {!loading && days.length > 0 && (
          <>
            <View
              style={[
                styles.researchNotice,
                researchReview?.status === "complete" &&
                  researchReview.unresolvedQuestions.length === 0 &&
                  researchReview.unverifiedFacts.length === 0 &&
                  styles.researchNoticeComplete,
              ]}
            >
              <Text style={styles.researchNoticeTitle}>
                {researchReview?.status === "complete" &&
                researchReview.unresolvedQuestions.length === 0 &&
                researchReview.unverifiedFacts.length === 0
                  ? "AI itinerary ready"
                  : "Review required"}
              </Text>
              <Text style={styles.researchNoticeText}>
                {researchReview
                  ? [
                      ...researchReview.unverifiedFacts,
                      ...researchReview.unresolvedQuestions,
                    ].join(" ") ||
                    "Check current timings, access rules, last-mile logistics, and seasonal changes before publishing."
                  : "The itinerary response did not include verification metadata. Confirm timings, access rules, last-mile logistics, and seasonal changes before publishing."}
              </Text>
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewTitle}>Overall itinerary</Text>
              {!!overallSummary && (
                <Text style={styles.overviewSummary}>{overallSummary}</Text>
              )}
              {days.map((day) => (
                <View key={day.id ?? `overview-${day.dayNumber}`} style={styles.overviewDay}>
                  <Text style={styles.overviewDayTitle}>
                    Day {day.dayNumber} · {day.title}
                  </Text>
                  {!!day.daySummary && (
                    <Text style={styles.overviewDaySummary}>{day.daySummary}</Text>
                  )}
                  {!!day.anchorEvents?.length && (
                    <Text style={styles.overviewAnchors}>
                      Anchors: {day.anchorEvents.join(" · ")}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#E60050" style={styles.loader} />
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() =>
                selectedExperiences !== undefined
                  ? void runGeneration()
                  : void loadItinerary()
              }
            >
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : days.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No itinerary has been created for this Yatra yet.
            </Text>
          </View>
        ) : (
          <>
            {/* Horizontal Day Switcher */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daysScroll}
            >
              {days.map((day) => (
                <TouchableOpacity
                  key={day.id ?? day.dayNumber}
                  style={[
                    styles.dayPill,
                    selectedDayNumber === day.dayNumber && styles.dayPillActive,
                  ]}
                  onPress={() => setSelectedDayNumber(day.dayNumber)}
                >
                  <Text
                    style={[
                      styles.dayPillTitle,
                      selectedDayNumber === day.dayNumber && styles.textWhite,
                    ]}
                  >
                    Day {day.dayNumber}
                  </Text>
                  <Text
                    style={[
                      styles.dayPillSub,
                      selectedDayNumber === day.dayNumber && styles.textWhiteSub,
                    ]}
                    numberOfLines={1}
                  >
                    {day.title || `Leg ${day.dayNumber}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Selected Day View Card Container */}
            {selectedDay && (
              <View style={styles.dayContainer}>
                {/* Day Header Banner */}
                <View style={styles.dayHeader}>
                  <View style={styles.dayHeaderInfo}>
                    <Text style={styles.dayBannerTitle}>
                      Day {selectedDay.dayNumber}
                      {selectedDay.calendarDate ? ` · ${selectedDay.calendarDate}` : ""}
                      {" · "}{selectedDay.title}
                    </Text>
                    {!!selectedDay.subtitle && (
                      <Text style={styles.dayBannerSubtitle}>
                        {selectedDay.subtitle}
                      </Text>
                    )}
                    {!!selectedDay.distance && (
                      <Text style={styles.dayBannerDistance}>
                        📍 {selectedDay.distance}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={styles.editDayBtn}
                    onPress={() =>
                      push("DayEditor", {
                        yatraId,
                        dayNumber: selectedDay.dayNumber,
                      })
                    }
                  >
                    <Text style={styles.editDayText}>✏️ Edit</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.mapSection}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityState={{ expanded: mapVisible }}
                    style={styles.mapToggle}
                    onPress={() => setMapVisible((visible) => !visible)}
                  >
                    <Text style={styles.mapToggleText}>
                      {mapVisible ? "Hide" : "Show"} day on OLA Maps
                    </Text>
                  </TouchableOpacity>
                  {mapVisible && (
                    <OlaDayMap
                      key={selectedDay.dayNumber}
                      dayTitle={`Day ${selectedDay.dayNumber} · ${selectedDay.title}`}
                      area={selectedDay.subtitle}
                      stops={selectedDay.stops}
                    />
                  )}
                </View>

                {/* Structured Activity Cards List */}
                <View style={styles.cardsList}>
                  {selectedDay.stops.length ? (
                    selectedDay.stops.map((stop, index) =>
                      renderActivityCard(
                        stop,
                        index,
                        index === selectedDay.stops.length - 1
                      )
                    )
                  ) : (
                    <Text style={styles.emptyDayText}>
                      No activities scheduled for this day yet.
                    </Text>
                  )}
                </View>

                {/* Add Activity Button */}
                <TouchableOpacity
                  style={styles.addActBtn}
                  onPress={() =>
                    push("AddActivity", {
                      yatraId,
                      dayNumber: selectedDay.dayNumber,
                    })
                  }
                >
                  <Text style={styles.addActText}>＋ Add activity</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* View Full Itinerary / Summary Link */}
            <TouchableOpacity
              style={styles.fullItineraryBtn}
              onPress={() => push("FinalItinerary", { yatraId, yatraTitle })}
            >
              <Text style={styles.fullItineraryText}>View full itinerary →</Text>
            </TouchableOpacity>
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
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    alignItems: "center",
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: "#212529" },
  regenBtn: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  regenText: { color: "#E60050", fontSize: 13, fontWeight: "700" },
  scroll: { paddingHorizontal: 16, paddingBottom: 50 },
  title: { fontSize: 22, fontWeight: "800", color: "#212529", marginTop: 8 },
  aiBadge: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginVertical: 4,
  },
  aiBadgeText: { color: "#E60050", fontSize: 11, fontWeight: "700" },
  metaLine: { fontSize: 12, color: "#6C757D", marginTop: 2, marginBottom: 14 },
  researchNotice: {
    backgroundColor: "#FFF4E6",
    borderColor: "#FFD8A8",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  researchNoticeComplete: {
    backgroundColor: "#EBFBEE",
    borderColor: "#B2F2BB",
  },
  researchNoticeTitle: { color: "#A04B00", fontSize: 12, fontWeight: "800" },
  researchNoticeText: { color: "#495057", fontSize: 11, lineHeight: 16, marginTop: 4 },
  overviewCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 14,
    marginBottom: 16,
  },
  overviewTitle: { fontSize: 14, fontWeight: "800", color: "#212529" },
  overviewSummary: { color: "#6C757D", fontSize: 12, lineHeight: 17, marginTop: 5 },
  overviewDay: { borderTopWidth: 1, borderTopColor: "#F1F3F5", paddingTop: 9, marginTop: 9 },
  overviewDayTitle: { color: "#212529", fontSize: 12, fontWeight: "700" },
  overviewDaySummary: { color: "#6C757D", fontSize: 11, lineHeight: 16, marginTop: 3 },
  overviewAnchors: { color: "#E60050", fontSize: 10, lineHeight: 15, marginTop: 4 },
  loader: { marginTop: 40 },
  emptyState: { alignItems: "center", paddingVertical: 32, gap: 12 },
  emptyText: { color: "#6C757D", fontSize: 13, lineHeight: 19 },
  retryBtn: {
    backgroundColor: "#E60050",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  retryText: { color: "#FFFFFF", fontWeight: "700" },

  /* Day Tabs */
  daysScroll: { flexDirection: "row", marginBottom: 16 },
  dayPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    marginRight: 8,
    minWidth: 84,
  },
  dayPillActive: { backgroundColor: "#212529", borderColor: "#212529" },
  dayPillTitle: { fontSize: 12, fontWeight: "700", color: "#212529" },
  dayPillSub: { fontSize: 10, color: "#868E96", marginTop: 2 },
  textWhite: { color: "#FFFFFF" },
  textWhiteSub: { color: "#CED4DA" },

  /* Day Section Container */
  dayContainer: { marginBottom: 16 },
  dayHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  dayHeaderInfo: { flex: 1, paddingRight: 8 },
  dayBannerTitle: { fontSize: 15, fontWeight: "800", color: "#212529" },
  dayBannerSubtitle: { fontSize: 12, color: "#6C757D", marginTop: 2 },
  dayBannerDistance: { fontSize: 11, color: "#E60050", fontWeight: "600", marginTop: 4 },
  mapSection: { gap: 8, marginBottom: 14 },
  mapToggle: {
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#E7F5FF",
  },
  mapToggleText: { color: "#1864AB", fontSize: 11, fontWeight: "700" },
  editDayBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#F8F9FA",
  },
  editDayText: { fontSize: 12, color: "#495057", fontWeight: "600" },

  /* Timeline & Cards */
  cardsList: { marginBottom: 10 },
  timelineItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  nodeColumn: {
    width: 28,
    alignItems: "center",
    alignSelf: "stretch",
  },
  nodeCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 18,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    zIndex: 1,
  },
  timelineConnectorLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E9ECEF",
    marginVertical: 4,
  },
  activityCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  timeTag: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeIcon: { fontSize: 12, marginRight: 4 },
  timeText: { fontSize: 12, fontWeight: "700", color: "#212529" },
  headerRightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryBadgeText: { fontSize: 10.5, fontWeight: "700" },
  durationPill: {
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationPillText: { fontSize: 10, color: "#6C757D", fontWeight: "600" },

  /* Card Details */
  cardBody: { marginBottom: 4 },
  cardTitle: { fontSize: 14, fontWeight: "800", color: "#212529" },
  cardNotes: { fontSize: 12, color: "#6C757D", marginTop: 3, lineHeight: 17 },
  cardMetadata: { fontSize: 10.5, color: "#495057", marginTop: 5, lineHeight: 15 },
  transitCallout: {
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 6,
  },
  transitCalloutText: { fontSize: 10.5, color: "#495057", fontWeight: "600" },
  emptyDayText: { textAlign: "center", color: "#868E96", marginVertical: 14, fontSize: 12 },

  /* Bottom Actions */
  addActBtn: {
    backgroundColor: "#FFF0F4",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  addActText: { color: "#E60050", fontSize: 13, fontWeight: "700" },
  fullItineraryBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    marginTop: 6,
  },
  fullItineraryText: { fontSize: 13, color: "#212529", fontWeight: "700" },
});