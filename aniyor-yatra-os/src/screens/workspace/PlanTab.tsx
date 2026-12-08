import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Platform,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { T } from "../../components/Text";
import type { ItineraryDay } from "../../services/yatras";
import { useTheme } from "../../theme/ThemeProvider";

const GAP = 12;
const MAX_CONTENT_WIDTH = 1120;
const BP_MEDIUM = 640;
const BP_EXPANDED = 960;

function formatDate(value?: string | null): string {
  if (!value) return "";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10);
  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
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

export function PlanTab({
  itineraryDays,
  services,
}: {
  itineraryDays: ItineraryDay[];
  services: string[];
}) {
  const { c } = useTheme();
  const { width, onLayout } = useContainerWidth();

  const serviceCols = width >= BP_EXPANDED ? 3 : width >= BP_MEDIUM ? 2 : 1;
  const serviceItemWidth =
    width > 0
      ? Math.floor((width - 28 - GAP * (serviceCols - 1)) / serviceCols)
      : undefined;

  return (
    <View
      style={{ width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}
    >
      <View onLayout={onLayout}>
        <Section
          title={`Full itinerary · ${itineraryDays.length} ${
            itineraryDays.length === 1 ? "day" : "days"
          }`}
        />

        {itineraryDays.length === 0 ? (
          <Card
            style={[
              styles.emptyCard,
              { borderColor: `${c.gold}44`, backgroundColor: c.surface },
            ]}
          >
            <View
              style={[styles.emptyIcon, { backgroundColor: c.primarySoft }]}
            >
              <Compass size={22} color={c.primaryDeep} />
            </View>
            <T v="label" style={{ marginTop: 10, fontSize: 15 }}>
              Itinerary Not Yet Planned
            </T>
            <T
              v="small"
              color="mute"
              style={{ textAlign: "center", marginTop: 4, lineHeight: 20 }}
            >
              No itinerary has been saved for this Yatra yet.
            </T>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {itineraryDays.map((day) => (
              <Card
                key={day.id}
                style={[
                  styles.dayCard,
                  {
                    borderColor: `${c.gold}4D`,
                    backgroundColor: c.surface,
                  },
                ]}
              >
                {/* Warm Tinted Day Header Band */}
                <View
                  style={[
                    styles.dayHeaderBand,
                    {
                      backgroundColor: c.surfaceAlt,
                      borderBottomColor: `${c.gold}33`,
                    },
                  ]}
                >
                  <View style={styles.dayHeaderTopRow}>
                    <View
                      style={[
                        styles.dayPill,
                        { backgroundColor: c.primary },
                      ]}
                    >
                      <T
                        v="caption"
                        style={{
                          color: "#FFFFFF",
                          fontWeight: "700",
                          fontSize: 11.5,
                          letterSpacing: 0.4,
                        }}
                      >
                        DAY {day.dayNumber}
                      </T>
                    </View>

                    {day.calendarDate ? (
                      <View style={styles.inlineMeta}>
                        <CalendarDays size={13} color={c.primaryDeep} />
                        <T
                          v="caption"
                          style={{
                            color: c.primaryDeep,
                            fontWeight: "600",
                            fontSize: 12,
                          }}
                        >
                          {formatDate(day.calendarDate)}
                        </T>
                      </View>
                    ) : null}

                    {day.distanceLabel ? (
                      <View
                        style={[
                          styles.distanceBadge,
                          {
                            backgroundColor: c.surface,
                            borderColor: `${c.gold}44`,
                          },
                        ]}
                      >
                        <Navigation size={11} color={c.primaryDeep} />
                        <T
                          v="caption"
                          style={{
                            color: c.primaryDeep,
                            fontWeight: "600",
                            fontSize: 11,
                          }}
                        >
                          {day.distanceLabel}
                        </T>
                      </View>
                    ) : null}
                  </View>

                  <T
                    v="h3"
                    style={{
                      marginTop: 10,
                      fontSize: 17.5,
                      lineHeight: 23,
                      fontWeight: "700",
                    }}
                  >
                    {day.title}
                  </T>

                  {day.subtitle ? (
                    <T
                      v="small"
                      color="mute"
                      style={{ marginTop: 3, fontSize: 13.5, lineHeight: 19 }}
                    >
                      {day.subtitle}
                    </T>
                  ) : null}
                </View>

                {/* Day Body: Summary + Timeline Stops */}
                <View style={styles.dayBody}>
                  {day.summary ? (
                    <View
                      style={[
                        styles.summaryBox,
                        {
                          backgroundColor: c.primarySoft,
                          borderLeftColor: c.gold,
                        },
                      ]}
                    >
                      <T
                        v="small"
                        style={{
                          fontSize: 13.5,
                          lineHeight: 20,
                          color: c.text,
                        }}
                      >
                        {day.summary}
                      </T>
                    </View>
                  ) : null}

                  {day.stops.length === 0 ? (
                    <T
                      v="caption"
                      color="mute"
                      style={{ fontStyle: "italic", paddingVertical: 4 }}
                    >
                      No places listed for this day.
                    </T>
                  ) : (
                    <View style={styles.timelineContainer}>
                      {day.stops.map((stop, idx) => {
                        const isLast = idx === day.stops.length - 1;
                        return (
                          <View key={stop.id} style={styles.timelineRow}>
                            {/* Left Timeline Rail & Node */}
                            <View style={styles.railCol}>
                              <View
                                style={[
                                  styles.nodeOuter,
                                  {
                                    borderColor: c.gold,
                                    backgroundColor: c.surface,
                                  },
                                ]}
                              >
                                <View
                                  style={[
                                    styles.nodeInner,
                                    { backgroundColor: c.primary },
                                  ]}
                                />
                              </View>
                              {!isLast ? (
                                <View
                                  style={[
                                    styles.railLine,
                                    { backgroundColor: `${c.gold}55` },
                                  ]}
                                />
                              ) : null}
                            </View>

                            {/* Right Stop Content */}
                            <View
                              style={[
                                styles.stopContent,
                                !isLast && { paddingBottom: 16 },
                              ]}
                            >
                              {/* Time & Duration Row */}
                              {(stop.scheduledTime || stop.durationLabel) ? (
                                <View style={styles.stopTimeRow}>
                                  {stop.scheduledTime ? (
                                    <View
                                      style={[
                                        styles.timeChip,
                                        { backgroundColor: c.primarySoft },
                                      ]}
                                    >
                                      <Clock size={11} color={c.primaryDeep} />
                                      <T
                                        v="caption"
                                        style={{
                                          color: c.primaryDeep,
                                          fontWeight: "700",
                                          fontSize: 11.5,
                                        }}
                                      >
                                        {stop.scheduledTime}
                                      </T>
                                    </View>
                                  ) : null}

                                  {stop.durationLabel ? (
                                    <T
                                      v="caption"
                                      color="mute"
                                      style={{
                                        fontSize: 11.5,
                                        fontWeight: "500",
                                      }}
                                    >
                                      · {stop.durationLabel}
                                    </T>
                                  ) : null}
                                </View>
                              ) : null}

                              {/* Stop Title */}
                              <T
                                v="label"
                                style={{
                                  marginTop: 5,
                                  fontSize: 15,
                                  lineHeight: 20,
                                  fontWeight: "700",
                                }}
                              >
                                {stop.title}
                              </T>

                              {/* Category & Location */}
                              <View style={styles.stopMetaRow}>
                                <View
                                  style={[
                                    styles.categoryPill,
                                    {
                                      backgroundColor: c.surfaceAlt,
                                      borderColor: c.line,
                                    },
                                  ]}
                                >
                                  <T
                                    v="caption"
                                    style={{
                                      fontSize: 11,
                                      fontWeight: "600",
                                      color: c.primaryDeep,
                                    }}
                                  >
                                    {titleCase(stop.category)}
                                  </T>
                                </View>

                                {stop.locationName ? (
                                  <View
                                    style={[
                                      styles.inlineMeta,
                                      { flex: 1, minWidth: 0 },
                                    ]}
                                  >
                                    <MapPin
                                      size={12}
                                      color={c.mute}
                                      style={{ flexShrink: 0 }}
                                    />
                                    <T
                                      v="caption"
                                      color="mute"
                                      style={{
                                        flex: 1,
                                        fontSize: 12.5,
                                        lineHeight: 17,
                                      }}
                                    >
                                      {stop.locationName}
                                    </T>
                                  </View>
                                ) : null}
                              </View>

                              {/* Optional Stop Notes */}
                              {stop.notes ? (
                                <View
                                  style={[
                                    styles.noteBox,
                                    {
                                      backgroundColor: c.surfaceAlt,
                                      borderColor: c.line,
                                    },
                                  ]}
                                >
                                  <Sparkles
                                    size={12}
                                    color={c.gold}
                                    style={{ marginTop: 2, flexShrink: 0 }}
                                  />
                                  <T
                                    v="caption"
                                    color="mute"
                                    style={{
                                      flex: 1,
                                      fontSize: 12.5,
                                      lineHeight: 18,
                                    }}
                                  >
                                    {stop.notes}
                                  </T>
                                </View>
                              ) : null}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Planned Services */}
        <Section title="Planned services" />
        <Card
          style={[
            styles.servicesCard,
            {
              borderColor: `${c.gold}3D`,
              backgroundColor: c.surface,
            },
          ]}
        >
          {services.length ? (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                columnGap: GAP,
                rowGap: 6,
              }}
            >
              {services.map((service) => (
                <View
                  key={service}
                  style={{
                    width: serviceItemWidth ?? "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    paddingVertical: 5,
                  }}
                >
                  <CheckCircle2 size={15} color={c.primaryDeep} />
                  <T
                    v="small"
                    style={{
                      flex: 1,
                      flexShrink: 1,
                      fontSize: 13.5,
                      fontWeight: "500",
                      lineHeight: 20,
                    }}
                  >
                    {titleCase(service)}
                  </T>
                </View>
              ))}
            </View>
          ) : (
            <T v="small" color="mute" style={{ lineHeight: 20 }}>
              No services selected yet.
            </T>
          )}
        </Card>

        <View style={{ height: 32 }} />
      </View>
    </View>
  );
}

const cardShadow = Platform.select({
  ios: {
    shadowColor: "#8C5A1B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  android: {
    elevation: 2,
  },
  default: {},
});

const styles = StyleSheet.create({
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: 18,
    ...cardShadow,
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCard: {
    padding: 0,
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 20,
    ...cardShadow,
  },
  dayHeaderBand: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  dayHeaderTopRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    marginLeft: "auto",
  },
  dayBody: {
    padding: 16,
    gap: 14,
  },
  summaryBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
  },
  timelineContainer: {
    paddingTop: 2,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  railCol: {
    width: 22,
    alignItems: "center",
    marginRight: 10,
  },
  nodeOuter: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 3,
  },
  nodeInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  railLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
    marginBottom: 2,
    borderRadius: 1,
  },
  stopContent: {
    flex: 1,
    minWidth: 0,
  },
  stopTimeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  timeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  stopMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  inlineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  servicesCard: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 18,
    ...cardShadow,
  },
});