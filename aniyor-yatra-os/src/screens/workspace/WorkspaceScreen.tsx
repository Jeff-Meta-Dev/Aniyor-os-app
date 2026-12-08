import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Compass,
  EllipsisVertical,
  IndianRupee,
  LayoutDashboard,
  Users,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Gradient } from "../../components/Gradient";
import { Pill } from "../../components/Pill";
import { T } from "../../components/Text";
import { IMG } from "../../data/yatras";
import { useNav, type Pillar } from "../../navigation/NavContext";
import { getMyYatras, type Yatra } from "../../services/yatras";
import { useStyles, useTheme } from "../../theme/ThemeProvider";
import { KhataTab } from "./KhataTab";
import { MoreTab } from "./MoreTab";
import { OperateTab } from "./OperateTab";
import { OverviewTab } from "./OverviewTab";
import { PeopleTab } from "./PeopleTab";
import { PlanTab } from "./PlanTab";

const pillars: [Pillar, typeof Compass][] = [
  ["Overview", LayoutDashboard],
  ["Plan", CalendarDays],
  ["People", Users],
  ["Operate", CheckCircle2],
  ["Khata", IndianRupee],
  ["More", EllipsisVertical],
];

function formatWorkspaceDate(value?: string | null): string {
  if (!value) return "Date not set";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10);
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function WorkspaceScreen({
  initial,
  yatraId,
}: {
  initial?: Pillar;
  yatraId?: string;
}) {
  const { pop } = useNav();
  const { c } = useTheme();
  const [pillar, setPillar] = useState<Pillar>(initial ?? "Overview");
  const [yatras, setYatras] = useState<Yatra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadYatras = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setYatras(await getMyYatras());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load Yatra workspace."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadYatras();
  }, [loadYatras]);

  const yatra = yatraId
    ? yatras.find((item) => item.id === yatraId)
    : yatras[0];

  const styles = useStyles((col) => ({
    cover: { height: 170, backgroundColor: col.primarySoft },
    back: {
      position: "absolute",
      top: 12,
      left: 12,
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: "rgba(255,255,255,0.92)",
      alignItems: "center",
      justifyContent: "center",
    },
    meta: {
      position: "absolute",
      left: 20,
      right: 20,
      bottom: 14,
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: 8,
    },
    nav: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor: col.line,
      backgroundColor: col.surface,
      paddingBottom: 6,
    },
    item: {
      flex: 1,
      minHeight: 58,
      alignItems: "center",
      justifyContent: "center",
      gap: 3,
    },
    bar: { width: 24, height: 3, borderRadius: 2 },
  }));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={styles.cover}>
        <Image
          source={{ uri: yatra?.cover_image || IMG.vrindavan }}
          style={{ width: "100%", height: "100%" }}
        />
        <Gradient
          colors={["rgba(43,22,8,0.1)", "rgba(43,22,8,0.85)"]}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <Pressable accessibilityLabel="Back" onPress={pop} style={styles.back}>
          <ArrowLeft size={22} color="#2B2118" />
        </Pressable>
        <View style={styles.meta}>
          <View style={{ flex: 1 }}>
            <T v="h2" color="#fff" numberOfLines={1}>
              {yatra?.title || "Yatra Workspace"}
            </T>
            <T v="caption" color="rgba(255,255,255,0.85)">
              {yatra
                ? `${formatWorkspaceDate(yatra.start_date)} – ${formatWorkspaceDate(yatra.end_date)}`
                : "Your itinerary, policies, and participants"}
            </T>
          </View>
          {yatra ? <Pill label={statusLabel(yatra.status)} /> : null}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
      >
        {loading ? (
          <Card style={{ alignItems: "center", marginTop: 20, padding: 24 }}>
            <ActivityIndicator color={c.primary} />
            <T v="small" color="mute" style={{ marginTop: 10 }}>
              Loading Yatra workspace…
            </T>
          </Card>
        ) : error ? (
          <Card style={{ alignItems: "center", marginTop: 20, padding: 20 }}>
            <T v="small" color="mute" style={{ textAlign: "center" }}>
              {error}
            </T>
            <Button
              variant="ghost"
              label="Try again"
              onPress={() => void loadYatras()}
              style={{ marginTop: 8 }}
            />
          </Card>
        ) : !yatra ? (
          <Card style={{ alignItems: "center", marginTop: 20, padding: 24 }}>
            <T v="small" color="mute" style={{ textAlign: "center" }}>
              {yatraId
                ? "This Yatra is not available in your account."
                : "No Yatras are linked to your account yet."}
            </T>
          </Card>
        ) : (
          <>
            {pillar === "Overview" && (
              <OverviewTab yatra={yatra} go={setPillar} />
            )}
            {pillar === "Plan" && (
              <PlanTab
                itineraryDays={yatra.itinerary_days}
                services={yatra.services ?? []}
              />
            )}
            {pillar === "People" && (
              <PeopleTab
                members={yatra.members}
                maxPeople={yatra.max_people}
              />
            )}
            {pillar === "Operate" && <OperateTab />}
            {pillar === "Khata" && (
              <KhataTab
                policy={yatra.policy}
                memberCount={yatra.members.length || yatra.current_people_count}
              />
            )}
            {pillar === "More" && <MoreTab />}
          </>
        )}
      </ScrollView>

      <View style={styles.nav}>
        {pillars.map(([key, Icon]) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: pillar === key }}
            onPress={() => setPillar(key)}
            style={styles.item}
          >
            <View
              style={[
                styles.bar,
                { backgroundColor: pillar === key ? c.primary : "transparent" },
              ]}
            />
            <Icon size={20} color={pillar === key ? c.primaryDeep : c.mute} />
            <T
              v="caption"
              color={pillar === key ? "primaryInk" : "mute"}
              style={{ fontSize: 11 }}
            >
              {key}
            </T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
