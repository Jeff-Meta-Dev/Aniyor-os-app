import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import {
  getItinerary,
  moveItineraryStop,
  removeItineraryStop,
  type ItineraryDay,
} from "../../services/itinerary";

interface Props {
  yatraId?: string;
  dayNumber?: number;
}

export const DayEditorScreen: React.FC<Props> = ({
  yatraId,
  dayNumber = 1,
}) => {
  const { pop, push, stack } = useNav();
  const [day, setDay] = useState<ItineraryDay | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingStopId, setUpdatingStopId] = useState<string | null>(null);
  const previousStackLength = useRef(stack.length);

  const loadDay = useCallback(
    async (mode: "initial" | "silent" | "pull" = "initial") => {
      if (!yatraId) {
        setError("Open a day from a Yatra itinerary to view its schedule.");
        setLoading(false);
        return;
      }

      if (mode === "initial") setLoading(true);
      if (mode === "pull") setRefreshing(true);
      setError(null);

      try {
        const days = await getItinerary(yatraId);
        const selectedDay = days.find((item) => item.dayNumber === dayNumber);
        if (!selectedDay) {
          setDay(null);
          setError(`Day ${dayNumber} is not available in this itinerary.`);
          return;
        }
        setDay(selectedDay);
      } catch (requestError) {
        const message =
          requestError instanceof Error ? requestError.message : "Unable to load this day.";
        setError(message);
        if (mode !== "silent") {
          Alert.alert("Day could not be loaded", message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dayNumber, yatraId]
  );

  useEffect(() => {
    void loadDay("initial");
  }, [loadDay]);

  const currentStackLength = stack.length;
  const currentRoute = stack[currentStackLength - 1]?.name;
  useEffect(() => {
    const returnedToEditor =
      currentStackLength < previousStackLength.current &&
      currentRoute === "DayEditor";
    previousStackLength.current = currentStackLength;
    if (returnedToEditor) void loadDay("silent");
  }, [currentRoute, currentStackLength, loadDay]);

  const travelStops = day?.stops.filter((stop) => stop.category === "Travel") ?? [];

  const moveStop = async (stopId: string, direction: "up" | "down") => {
    if (!yatraId || !day || updatingStopId) return;

    const stopIndex = day.stops.findIndex((stop) => stop.id === stopId);
    const nextIndex = stopIndex + (direction === "up" ? -1 : 1);
    if (stopIndex < 0 || nextIndex < 0 || nextIndex >= day.stops.length) return;

    setUpdatingStopId(stopId);
    try {
      await moveItineraryStop(yatraId, dayNumber, stopId, direction);
      await loadDay("silent");
    } catch (requestError) {
      Alert.alert(
        "Activity could not be moved",
        requestError instanceof Error ? requestError.message : "Please try again."
      );
    } finally {
      setUpdatingStopId(null);
    }
  };

  const removeStop = async (stopId: string) => {
    if (!yatraId || updatingStopId) return;

    setUpdatingStopId(stopId);
    try {
      await removeItineraryStop(yatraId, dayNumber, stopId);
      await loadDay("silent");
    } catch (requestError) {
      Alert.alert(
        "Activity could not be removed",
        requestError instanceof Error ? requestError.message : "Please try again."
      );
    } finally {
      setUpdatingStopId(null);
    }
  };

  const confirmRemoveStop = (stopId: string, title: string) => {
    if (Platform.OS === "web") {
      if (globalThis.confirm(`Remove "${title}" from Day ${dayNumber}?`)) {
        void removeStop(stopId);
      }
      return;
    }

    Alert.alert("Remove activity?", `Remove "${title}" from Day ${dayNumber}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => void removeStop(stopId),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top App Bar */}
        <View style={styles.topNav}>
          <TouchableOpacity
            onPress={pop}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.navHeading}>
            <Text style={styles.navTitle} numberOfLines={1}>
              {day ? `Day ${day.dayNumber}` : `Day ${dayNumber}`}
            </Text>
            <Text style={styles.navSub} numberOfLines={1}>
              {day?.title ?? "Itinerary details"}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => void loadDay("initial")}
            style={styles.refreshBtn}
            disabled={loading || refreshing}
          >
            <Text style={styles.refreshText}>Sync</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadDay("pull")}
              tintColor="#E60050"
              colors={["#E60050"]}
            />
          }
        >
          {loading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#E60050" />
              <Text style={styles.loadingText}>Loading itinerary details...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>⚠️</Text>
              <Text style={styles.emptyTitle}>Could not load day</Text>
              <Text style={styles.emptyText}>{error}</Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => void loadDay("initial")}
              >
                <Text style={styles.retryText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : day ? (
            <>
              {/* Day Overview Hero Card */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryTopRow}>
                  <Text style={styles.eyebrow}>DAY {day.dayNumber} OVERVIEW</Text>
                  {!!day.distance && (
                    <View style={styles.distanceBadge}>
                      <Text style={styles.distanceBadgeText}>📍 {day.distance}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.dayTitle}>{day.title}</Text>
                {!!day.subtitle && <Text style={styles.daySubtitle}>{day.subtitle}</Text>}

                {!!day.daySummary && (
                  <Text style={styles.summaryBody}>{day.daySummary}</Text>
                )}

                <View style={styles.summaryPillsRow}>
                  {!!day.paceTag && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>⏱ {day.paceTag}</Text>
                    </View>
                  )}
                  <View style={[styles.badge, styles.badgeNeutral]}>
                    <Text style={styles.badgeNeutralText}>
                      🚩 {day.stops.length} {day.stops.length === 1 ? "Stop" : "Stops"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Schedule Section */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Daily Schedule</Text>
                <Text style={styles.sectionCount}>
                  {day.stops.length} {day.stops.length === 1 ? "activity" : "activities"}
                </Text>
              </View>

              {day.stops.length ? (
                <View style={styles.timelineList}>
                  {day.stops.map((stop, index) => {
                    const isFirst = index === 0;
                    const isLast = index === day.stops.length - 1;
                    const isUpdating = updatingStopId === stop.id;

                    return (
                      <View key={stop.id ?? `${day.dayNumber}-${index}`} style={styles.stopRow}>
                        {/* Continuous Timeline Pillar */}
                        <View style={styles.timelinePillar}>
                          <View
                            style={[
                              styles.timelineLine,
                              isFirst && styles.timelineLineFirst,
                              isLast && styles.timelineLineLast,
                            ]}
                          />
                          <View style={styles.timelineIconBubble}>
                            <Text style={styles.stopIcon}>{stop.icon || "🛕"}</Text>
                          </View>
                        </View>

                        {/* Stop Card */}
                        <View style={styles.stopCard}>
                          <View style={styles.stopCardContent}>
                            <View style={styles.timeTagRow}>
                              <Text style={styles.stopTime}>{stop.time}</Text>
                              {(stop.category || stop.duration) && (
                                <Text style={styles.stopMetaBadge}>
                                  {[stop.category, stop.duration].filter(Boolean).join(" · ")}
                                </Text>
                              )}
                            </View>

                            <Text style={styles.stopTitle}>{stop.title}</Text>

                            {!!stop.notes && (
                              <Text style={styles.stopNotes}>{stop.notes}</Text>
                            )}

                            {/* Reorder and Delete Actions */}
                            {stop.id && (
                              <View style={styles.stopActions}>
                                <View style={styles.reorderGroup}>
                                  <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel={`Move ${stop.title} up`}
                                    style={[
                                      styles.actionBtn,
                                      (isFirst || isUpdating) && styles.actionBtnDisabled,
                                    ]}
                                    disabled={isFirst || isUpdating}
                                    onPress={() => void moveStop(stop.id!, "up")}
                                  >
                                    <Text style={styles.actionBtnText}>▲</Text>
                                  </TouchableOpacity>

                                  <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel={`Move ${stop.title} down`}
                                    style={[
                                      styles.actionBtn,
                                      (isLast || isUpdating) && styles.actionBtnDisabled,
                                    ]}
                                    disabled={isLast || isUpdating}
                                    onPress={() => void moveStop(stop.id!, "down")}
                                  >
                                    <Text style={styles.actionBtnText}>▼</Text>
                                  </TouchableOpacity>
                                </View>

                                <View style={styles.activityActionGroup}>
                                  <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel={`Edit ${stop.title}`}
                                    style={[
                                      styles.editBtn,
                                      isUpdating && styles.actionBtnDisabled,
                                    ]}
                                    disabled={isUpdating}
                                    onPress={() => push("AddActivity", { yatraId, dayNumber, stop })}
                                  >
                                    <Text style={styles.editBtnText}>Edit</Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel={`Remove ${stop.title}`}
                                    style={[
                                      styles.deleteBtn,
                                      isUpdating && styles.actionBtnDisabled,
                                    ]}
                                    disabled={isUpdating}
                                    onPress={() => confirmRemoveStop(stop.id!, stop.title)}
                                  >
                                    {isUpdating ? (
                                      <ActivityIndicator size="small" color="#E60050" />
                                    ) : (
                                      <Text style={styles.deleteBtnText}>Remove</Text>
                                    )}
                                  </TouchableOpacity>
                                </View>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyIcon}>📅</Text>
                  <Text style={styles.emptyTitle}>No Activities Yet</Text>
                  <Text style={styles.emptyText}>
                    Get started by adding your first planned stop or visit.
                  </Text>
                </View>
              )}

              {/* Add Activity CTA Button */}
              <TouchableOpacity
                style={styles.addButton}
                activeOpacity={0.85}
                onPress={() => push("AddActivity", { yatraId, dayNumber })}
              >
                <Text style={styles.addButtonIcon}>＋</Text>
                <Text style={styles.addButtonText}>Add Activity</Text>
              </TouchableOpacity>

              {/* Transport Prebook / Overview Card */}
              <View style={styles.transportCard}>
                <View style={styles.transportHeader}>
                  <View style={styles.transportIconBox}>
                    <Text style={styles.transportIcon}>🚌</Text>
                  </View>
                  <View style={styles.transportHeading}>
                    <Text style={styles.transportTitle}> Transport & Accomodation</Text>
                    <Text style={styles.transportSub}>
                      {travelStops.length
                        ? `${travelStops.length} travel ${
                            travelStops.length === 1 ? "stop" : "stops"
                          } scheduled`
                        : "No travel activities configured"}
                    </Text>
                  </View>
                </View>

                {travelStops.length > 0 && (
                  <View style={styles.travelPreviewList}>
                    {travelStops.slice(0, 2).map((stop, index) => (
                      <View key={stop.id ?? index} style={styles.travelItemRow}>
                        <Text style={styles.travelBullet}>•</Text>
                        <Text style={styles.travelPreview} numberOfLines={1}>
                          <Text style={styles.boldTime}>{stop.time}</Text> — {stop.title}
                          {stop.duration ? ` (${stop.duration})` : ""}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={styles.transportLink}
                  activeOpacity={0.7}
                  onPress={() => push("TransportPrebook", { yatraId, dayNumber })}
                >
                  <Text style={styles.transportLinkText}>Manage transport details</Text>
                  <Text style={styles.transportLinkArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.transportLink}
                  activeOpacity={0.7}
                  onPress={() => push("RoomBooking", { yatraId})}
                >
                  <Text style={styles.transportLinkText}>Manage room details</Text>
                  <Text style={styles.transportLinkArrow}>→</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: "#6C757D",
  },

  /* Top Navigation */
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderColor: "#EEF0F2",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F3F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  backIcon: {
    fontSize: 18,
    color: "#1A1D20",
    fontWeight: "700",
  },
  navHeading: {
    flex: 1,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1A1D20",
  },
  navSub: {
    fontSize: 12,
    color: "#6C757D",
    marginTop: 1,
  },
  refreshBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFF0F4",
  },
  refreshText: {
    color: "#E60050",
    fontSize: 12,
    fontWeight: "700",
  },

  scroll: {
    padding: 16,
    paddingBottom: 48,
  },

  /* Day Overview Card */
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#EAECEF",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  eyebrow: {
    color: "#E60050",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },
  distanceBadge: {
    backgroundColor: "#F1F3F5",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  distanceBadgeText: {
    fontSize: 11,
    color: "#495057",
    fontWeight: "600",
  },
  dayTitle: {
    color: "#1A1D20",
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },
  daySubtitle: {
    color: "#495057",
    fontSize: 14,
    marginTop: 4,
    fontWeight: "500",
  },
  summaryBody: {
    color: "#6C757D",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  summaryPillsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  badge: {
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: {
    color: "#E60050",
    fontSize: 11,
    fontWeight: "700",
  },
  badgeNeutral: {
    backgroundColor: "#F1F3F5",
  },
  badgeNeutralText: {
    color: "#495057",
    fontSize: 11,
    fontWeight: "600",
  },

  /* Section Header */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    color: "#1A1D20",
    fontSize: 18,
    fontWeight: "800",
  },
  sectionCount: {
    color: "#868E96",
    fontSize: 12,
    fontWeight: "600",
  },

  /* Timeline */
  timelineList: {
    marginBottom: 8,
  },
  stopRow: {
    flexDirection: "row",
    alignItems: "stretch",
    marginBottom: 14,
  },
  timelinePillar: {
    width: 44,
    alignItems: "center",
    position: "relative",
  },
  timelineLine: {
    position: "absolute",
    top: 0,
    bottom: -14,
    width: 2,
    backgroundColor: "#E9ECEF",
  },
  timelineLineFirst: {
    top: 20,
  },
  timelineLineLast: {
    bottom: "50%",
  },
  timelineIconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFF0F4",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    elevation: 2,
  },
  stopIcon: {
    fontSize: 16,
  },

  /* Stop Card */
  stopCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EAECEF",
    overflow: "hidden",
    marginLeft: 6,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  stopCardContent: {
    padding: 14,
  },
  timeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  stopTime: {
    color: "#E60050",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  stopMetaBadge: {
    fontSize: 11,
    color: "#6C757D",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: "500",
  },
  stopTitle: {
    color: "#1A1D20",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 2,
  },
  stopNotes: {
    color: "#6C757D",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  /* Action Buttons */
  stopActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: "#F1F3F5",
  },
  reorderGroup: {
    flexDirection: "row",
    gap: 6,
  },
  activityActionGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F1F3F5",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnDisabled: {
    opacity: 0.35,
  },
  actionBtnText: {
    color: "#495057",
    fontSize: 11,
    fontWeight: "700",
  },
  deleteBtn: {
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FFF0F4",
    alignItems: "center",
    justifyContent: "center",
  },
  editBtn: {
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#E7F5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  editBtnText: {
    color: "#1864AB",
    fontSize: 11,
    fontWeight: "700",
  },
  deleteBtnText: {
    color: "#E60050",
    fontSize: 11,
    fontWeight: "700",
  },

  /* Add Button */
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E60050",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 8,
    marginBottom: 20,
    shadowColor: "#E60050",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  addButtonIcon: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginRight: 6,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  /* Transport Prebook Card */
  transportCard: {
    backgroundColor: "#FFFDF6",
    borderWidth: 1,
    borderColor: "#FCE79D",
    borderRadius: 18,
    padding: 16,
  },
  transportHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  transportIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFF4CE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  transportIcon: {
    fontSize: 18,
  },
  transportHeading: {
    flex: 1,
  },
  transportTitle: {
    color: "#1A1D20",
    fontSize: 14,
    fontWeight: "700",
  },
  transportSub: {
    color: "#7A6836",
    fontSize: 11,
    marginTop: 1,
  },
  travelPreviewList: {
    marginTop: 10,
    gap: 4,
  },
  travelItemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  travelBullet: {
    color: "#B48900",
    fontSize: 12,
    marginRight: 6,
  },
  boldTime: {
    fontWeight: "700",
    color: "#212529",
  },
  travelPreview: {
    color: "#5C5029",
    fontSize: 12,
    flex: 1,
  },
  transportLink: {
    borderTopWidth: 1,
    borderColor: "#F9DE7B",
    marginTop: 12,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  transportLinkText: {
    color: "#B3261E",
    fontSize: 12,
    fontWeight: "700",
  },
  transportLinkArrow: {
    color: "#B3261E",
    fontSize: 14,
    fontWeight: "700",
  },

  /* Empty State Card */
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#EAECEF",
    alignItems: "center",
    marginVertical: 12,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1D20",
    marginBottom: 4,
  },
  emptyText: {
    color: "#6C757D",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 14,
    backgroundColor: "#E60050",
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});