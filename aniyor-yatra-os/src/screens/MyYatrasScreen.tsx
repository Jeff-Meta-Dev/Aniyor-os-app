import {
  ArrowUpRight,
  CalendarDays,
  Copy,
  Compass,
  Flame,
  MapPin,
  Plus,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { ChipRow } from "../components/Chip";
import { Screen } from "../components/Layout";
import { T } from "../components/Text";
import { IMG } from "../data/yatras";
import { useNav } from "../navigation/NavContext";
import { getMyYatras, type Yatra } from "../services/yatras";
import { useTheme } from "../theme/ThemeProvider";

const FILTERS = ["All", "Active", "Upcoming", "Planning", "Past"];

type YatraStatusType = "Active" | "Upcoming" | "Planning" | "Past";

function dateOnly(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : "";
}

function formatDate(value: string | null | undefined): string {
  const date = dateOnly(value);
  if (!date) return "TBD";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function formatDateRange(start?: string | null, end?: string | null): string {
  const s = dateOnly(start);
  const e = dateOnly(end);
  if (!s && !e) return "Dates to be decided";
  if (s && !e) return `From ${formatDate(s)}`;
  const year = new Date(`${e || s}T00:00:00`).getFullYear();
  return `${formatDate(s)} – ${formatDate(e)}, ${year}`;
}

function todayDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function getDaysUntil(start: string | null | undefined): number | null {
  const s = dateOnly(start);
  if (!s) return null;
  const startMs = new Date(`${s}T00:00:00`).getTime();
  const todayMs = new Date(`${todayDate()}T00:00:00`).getTime();
  if (Number.isNaN(startMs)) return null;
  return Math.round((startMs - todayMs) / (1000 * 60 * 60 * 24));
}

function yatraStatus(yatra: Yatra): YatraStatusType {
  const start = dateOnly(yatra.start_date);
  const end = dateOnly(yatra.end_date);
  const today = todayDate();

  if (yatra.status === "completed" || yatra.status === "cancelled") return "Past";
  if (yatra.status === "draft" || yatra.status === "planning") return "Planning";
  if (end && end < today) return "Past";
  if (start && start > today) return "Upcoming";
  if (start && end && start <= today && end >= today) return "Active";
  return "Planning";
}

function StatusBadge({ status }: { status: YatraStatusType }) {
  const palette: Record<
    YatraStatusType,
    { bg: string; text: string; dot: string }
  > = {
    Active: { bg: "#DCFCE7", text: "#15803D", dot: "#16A34A" },
    Upcoming: { bg: "#FEF3C7", text: "#B45309", dot: "#D97706" },
    Planning: { bg: "#FFEDD5", text: "#C2410C", dot: "#EA580C" },
    Past: { bg: "#F3F4F6", text: "#4B5563", dot: "#9CA3AF" },
  };

  const theme = palette[status];

  return (
    <View style={[styles.badge, { backgroundColor: theme.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: theme.dot }]} />
      <T
        v="caption"
        style={{
          color: theme.text,
          fontWeight: "700",
          fontSize: 10.5,
          letterSpacing: 0.4,
        }}
      >
        {status.toUpperCase()}
      </T>
    </View>
  );
}

export default function MyYatrasScreen() {
  const { push, stack, t } = useNav();
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 380;

  const [filter, setFilter] = useState("All");
  const [yatras, setYatras] = useState<Yatra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedYatraId, setCopiedYatraId] = useState<string | null>(null);

  const copyInviteCode = useCallback(async (yatraId: string, code: string) => {
    try {
      await Clipboard.setStringAsync(code);
      setCopiedYatraId(yatraId);
    } catch (copyError) {
      Alert.alert(
        "Could not copy invite code",
        copyError instanceof Error ? copyError.message : "Please try again."
      );
    }
  }, []);

  const loadYatras = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setYatras(await getMyYatras());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your yatras."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (stack.length === 0) void loadYatras();
  }, [loadYatras, stack.length]);

  const featuredYatra = useMemo(() => {
    if (filter !== "All") return null;
    const active = yatras.find((y) => yatraStatus(y) === "Active");
    if (active) return active;
    const upcoming = yatras
      .filter((y) => yatraStatus(y) === "Upcoming")
      .sort((a, b) => dateOnly(a.start_date).localeCompare(dateOnly(b.start_date)));
    return upcoming[0] ?? null;
  }, [filter, yatras]);

  const visibleYatras = useMemo(() => {
    const filtered = yatras.filter(
      (yatra) => filter === "All" || yatraStatus(yatra) === filter
    );
    if (!featuredYatra) return filtered;
    return filtered.filter((y) => y.id !== featuredYatra.id);
  }, [featuredYatra, filter, yatras]);

  const renderFeaturedCard = (yatra: Yatra) => {
    const status = yatraStatus(yatra);
    const daysUntil = getDaysUntil(yatra.start_date);
    const currentCount = yatra.members?.length || yatra.current_people_count || 1;
    const maxCount = Math.max(yatra.max_people || 1, currentCount);
    const fillRatio = Math.min(100, Math.round((currentCount / maxCount) * 100));

    const countdownLabel =
      status === "Active"
        ? "Ongoing Sacred Journey"
        : daysUntil === 0
        ? "Begins Today"
        : daysUntil === 1
        ? "Begins Tomorrow"
        : daysUntil && daysUntil > 1
        ? `In ${daysUntil} days`
        : "Upcoming Yatra";

    return (
      <Pressable
        onPress={() => push("Workspace", { yatraId: yatra.id })}
        style={({ pressed }) => [
          styles.featuredCard,
          {
            width,
            borderColor: `${c.gold}66`,
            backgroundColor: c.surface,
            opacity: pressed ? 0.94 : 1,
          },
        ]}
      >
        <View style={styles.featuredImageWrap}>
          <Image
            source={{ uri: yatra.cover_image || IMG.vrindavan }}
            style={styles.featuredImage}
            accessibilityLabel={yatra.title}
          />
          <View style={styles.featuredOverlay} />
          <View style={styles.featuredTopRow}>
            <View style={styles.auspiciousTag}>
              <Flame size={12} color="#B45309" />
              <T
                v="caption"
                style={{ color: "#92400E", fontWeight: "700", fontSize: 11 }}
              >
                {countdownLabel}
              </T>
            </View>
            <StatusBadge status={status} />
          </View>
          <View style={styles.featuredBottomOverlay}>
            <T
              v="h2"
              style={{
                color: "#FFFFFF",
                textShadowColor: "rgba(0,0,0,0.45)",
                textShadowRadius: 6,
              }}
              numberOfLines={2}
            >
              {yatra.title}
            </T>
            <View style={[styles.inlineMeta, { marginTop: 3 }]}>
              <MapPin size={13} color="#FDE68A" />
              <T
                v="caption"
                style={{ color: "#FEF3C7", fontWeight: "600", flex: 1 }}
                numberOfLines={1}
              >
                {yatra.destination}
              </T>
            </View>
          </View>
        </View>

        <View style={styles.featuredBody}>
          <View style={styles.featuredMetaRow}>
            <View style={[styles.inlineMeta, { flex: 1, marginRight: 8 }]}>
              <CalendarDays size={14} color={c.primary} />
              <T v="small" style={{ fontWeight: "600", flexShrink: 1 }}>
                {formatDateRange(yatra.start_date, yatra.end_date)}
              </T>
            </View>
            <View style={styles.openLink}>
              <T v="caption" style={{ color: c.primary, fontWeight: "700" }}>
                Open Sangha
              </T>
              <ArrowUpRight size={15} color={c.primary} />
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressLabels}>
              <View style={styles.inlineMeta}>
                <Users size={13} color={c.mute} />
                <T v="caption" color="mute">
                  Yatris Joined
                </T>
              </View>
              <T v="caption" style={{ fontWeight: "700" }}>
                {currentCount} / {yatra.max_people}
              </T>
            </View>
            <View
              style={[styles.progressTrack, { backgroundColor: c.primarySoft }]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${fillRatio}%`, backgroundColor: c.gold },
                ]}
              />
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  const renderYatraCard = (yatra: Yatra) => {
    const status = yatraStatus(yatra);
    const currentCount = yatra.members?.length || yatra.current_people_count || 1;
    const thumbSize = isCompact ? 76 : 94;

    return (
      <View
        key={yatra.id}
        style={[
          styles.yatraCard,
          { backgroundColor: c.surface, borderColor: c.line },
        ]}
      >
        <Pressable
          onPress={() => push("Workspace", { yatraId: yatra.id })}
          style={({ pressed }) => [
            styles.yatraCardMain,
            { opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <View style={styles.thumbWrapper}>
            <Image
              source={{ uri: yatra.cover_image || IMG.vrindavan }}
              style={{
                width: thumbSize,
                height: thumbSize,
                borderRadius: 16,
                backgroundColor: c.primarySoft,
              }}
              accessibilityLabel={yatra.title}
            />
          </View>

          <View style={styles.cardContent}>
            <View style={styles.cardTopMetaRow}>
              <StatusBadge status={status} />
              <View
                style={[styles.actionCircle, { backgroundColor: c.primarySoft }]}
              >
                <ArrowUpRight size={14} color={c.primary} />
              </View>
            </View>

            <T
              v="h3"
              style={{ marginTop: 6, lineHeight: 20 }}
              numberOfLines={2}
            >
              {yatra.title}
            </T>

            <View style={[styles.inlineMeta, { marginTop: 5 }]}>
              <MapPin size={13} color={c.gold} style={{ flexShrink: 0 }} />
              <T
                v="caption"
                color="mute"
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {yatra.destination}
              </T>
            </View>

            <View style={styles.cardFooterRow}>
              <View style={[styles.inlineMeta, { flex: 1, marginRight: 8 }]}>
                <CalendarDays size={13} color={c.mute} style={{ flexShrink: 0 }} />
                <T
                  v="caption"
                  color="mute"
                  numberOfLines={1}
                  style={{ flexShrink: 1 }}
                >
                  {formatDateRange(yatra.start_date, yatra.end_date)}
                </T>
              </View>

              <View style={styles.memberPill}>
                <Users size={12} color={c.mute} />
                <T v="caption" color="mute" style={{ fontWeight: "600" }}>
                  {currentCount}/{yatra.max_people}
                </T>
              </View>
            </View>
          </View>
        </Pressable>

        <Pressable
          onPress={() => void copyInviteCode(yatra.id, yatra.invite_code)}
          style={({ pressed }) => [
            styles.copyInviteButton,
            { borderTopColor: c.line, opacity: pressed ? 0.7 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Copy invite code for ${yatra.title}`}
        >
          <Copy size={15} color={c.primary} />
          <T v="caption" style={{ color: c.primary, fontWeight: "700" }}>
            {copiedYatraId === yatra.id ? "Copied!" : "Copy invite code"}
          </T>
          <T v="caption" color="mute" style={{ marginLeft: "auto", fontWeight: "700" }}>
            {yatra.invite_code}
          </T>
        </Pressable>
      </View>
    );
  };

  return (
    <Screen hero>
      <View style={styles.headerContainer}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <View style={styles.sacredEyebrow}>
            <Sparkles size={13} color={c.gold} />
            <T
              v="caption"
              style={{
                color: c.primaryDeep,
                fontWeight: "700",
                letterSpacing: 0.8,
                textTransform: "uppercase",
                fontSize: 11,
              }}
            >
              Sacred Journeys
            </T>
          </View>
          <T v="h1" style={{ marginTop: 2 }}>
            {t("myYatras")}
          </T>
          <T v="small" color="mute" style={{ marginTop: 2 }}>
            {t("mySub")}
          </T>
        </View>

        <Pressable
          onPress={() => push("CreateYatra")}
          style={({ pressed }) => [
            styles.headerCta,
            {
              backgroundColor: c.primary,
              shadowColor: c.primaryDeep,
              opacity: pressed ? 0.88 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Create New Yatra"
        >
          <Plus size={18} color="#FFFFFF" />
          {!isCompact && (
            <T v="caption" style={{ color: "#FFFFFF", fontWeight: "700" }}>
              Plan Yatra
            </T>
          )}
        </Pressable>
      </View>

      <Pressable
        onPress={() => push("JoinYatra")}
        style={({ pressed }) => [
          styles.joinYatraCta,
          {
            backgroundColor: c.primarySoft,
            borderColor: c.line,
            opacity: pressed ? 0.82 : 1,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Join a Yatra using an invite code"
      >
        <View style={[styles.joinIcon, { backgroundColor: c.surface }]}>
          <UserPlus size={19} color={c.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <T v="title" style={{ color: c.primaryDeep }}>Join a Yatra</T>
          <T v="caption" color="mute" style={{ marginTop: 2 }}>
            Enter an invite code to join a group
          </T>
        </View>
        <ArrowUpRight size={18} color={c.primary} />
      </Pressable>

      <View style={{ marginHorizontal: -20, marginTop: 16 }}>
        <ChipRow items={FILTERS} value={filter} onChange={setFilter} />
      </View>

      {loading ? (
        <Card style={styles.stateCard}>
          <ActivityIndicator size="large" color={c.primary} />
          <T v="small" style={{ marginTop: 12, fontWeight: "600" }}>
            Preparing your pilgrimages…
          </T>
          <T v="caption" color="mute" style={{ marginTop: 4 }}>
            Gathering schedules and sangha details
          </T>
        </Card>
      ) : error ? (
        <Card style={styles.stateCard}>
          <T v="small" color="mute" style={{ textAlign: "center" }}>
            {error}
          </T>
          <Button
            variant="ghost"
            label="Try again"
            onPress={() => void loadYatras()}
            style={{ marginTop: 10 }}
          />
        </Card>
      ) : yatras.length === 0 ? (
        <Card style={[styles.stateCard, { paddingVertical: 40 }]}>
          <View
            style={[styles.emptyIconCircle, { backgroundColor: c.primarySoft }]}
          >
            <Compass size={28} color={c.primary} />
          </View>
          <T v="h3" style={{ marginTop: 14, textAlign: "center" }}>
            Begin Your First Sacred Yatra
          </T>
          <T
            v="small"
            color="mute"
            style={{ textAlign: "center", marginTop: 6, maxWidth: 280 }}
          >
            Organize darshan dates, invite family or fellow devotees, and plan
            every stop harmoniously.
          </T>
          <Button
            label="Create New Yatra"
            icon={<Plus size={18} color="#FFFFFF" />}
            onPress={() => push("CreateYatra")}
            style={{ marginTop: 18 }}
          />
        </Card>
      ) : (
        <View style={{ marginTop: 18, gap: 16, alignSelf: "stretch" }}>
          {featuredYatra && (
            <View style={{ alignSelf: "stretch" }}>
              <T
                v="caption"
                color="mute"
                style={{
                  fontWeight: "700",
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                FEATURED PILGRIMAGE
              </T>
              <View style={{ marginHorizontal: -20 }}>
                {renderFeaturedCard(featuredYatra)}
                <Pressable
                  onPress={() => void copyInviteCode(featuredYatra.id, featuredYatra.invite_code)}
                  style={({ pressed }) => [
                    styles.featuredCopyButton,
                    { borderColor: c.line, opacity: pressed ? 0.7 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Copy invite code for ${featuredYatra.title}`}
                >
                  <Copy size={15} color={c.primary} />
                  <T v="caption" style={{ color: c.primary, fontWeight: "700" }}>
                    {copiedYatraId === featuredYatra.id ? "Copied!" : "Copy invite code"}
                  </T>
                  <T v="caption" color="mute" style={{ marginLeft: "auto", fontWeight: "700" }}>
                    {featuredYatra.invite_code}
                  </T>
                </Pressable>
              </View>
            </View>
          )}

          {visibleYatras.length === 0 && !featuredYatra ? (
            <Card style={styles.stateCard}>
              <T color="mute">No {filter.toLowerCase()} yatras found.</T>
            </Card>
          ) : (
            visibleYatras.length > 0 && (
              <View style={{ alignSelf: "stretch" }}>
                {featuredYatra && (
                  <T
                    v="caption"
                    color="mute"
                    style={{
                      fontWeight: "700",
                      letterSpacing: 0.5,
                      marginBottom: 8,
                    }}
                  >
                    ALL JOURNEYS ({visibleYatras.length})
                  </T>
                )}
                <View style={styles.listContainer}>
                  {visibleYatras.map(renderYatraCard)}
                </View>
              </View>
            )
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sacredEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  headerCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  joinYatraCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  joinIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stateCard: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    marginTop: 18,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  featuredCard: {
    padding: 0,
    overflow: "hidden",
    borderRadius: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    alignSelf: "stretch",
  },
  featuredImageWrap: {
    height: 176,
    width: "100%",
    position: "relative",
    justifyContent: "space-between",
  },
  featuredImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  featuredOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(24, 16, 8, 0.36)",
  },
  featuredTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  auspiciousTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  featuredBottomOverlay: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingTop: 20,
    backgroundColor: "rgba(20, 12, 5, 0.45)",
  },
  featuredBody: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  featuredMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  openLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  progressSection: {
    gap: 6,
  },
  progressLabels: {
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
  listContainer: {
    gap: 12,
    width: "100%",
    alignSelf: "stretch",
  },
  yatraCard: {
    width: "100%",
    alignSelf: "stretch",
    gap: 10,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: "#1F1409",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  yatraCardMain: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  thumbWrapper: {
    borderRadius: 16,
    overflow: "hidden",
    flexShrink: 0,
  },
  cardContent: {
    flex: 1,
    minWidth: 0,
  },
  cardTopMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inlineMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minWidth: 0,
  },
  cardFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  copyInviteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 34,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  featuredCopyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginHorizontal: 20,
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  memberPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  actionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});