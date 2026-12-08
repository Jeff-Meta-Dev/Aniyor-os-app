import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  FileText,
  HeartHandshake,
  Home,
  IndianRupee,
  MapPin,
  Receipt,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react-native";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { IconBadge } from "../../components/ListRow";
import { T } from "../../components/Text";
import type { Pillar } from "../../navigation/NavContext";
import type { Yatra } from "../../services/yatras";
import { useTheme } from "../../theme/ThemeProvider";

const DEFAULT_YATRA_FEE = 18000;

/* ---------- Layout system ----------
 * Everything is driven by the width of the tab itself (not the screen), so it
 * behaves correctly on small phones, large phones, foldables, tablets,
 * landscape, split-screen and the Vite web preview.
 */
const GAP = 12;
const MAX_CONTENT_WIDTH = 1120;
const BP_COMPACT = 360;
const BP_MEDIUM = 640;
const BP_EXPANDED = 960;
const MIN_PAIR_WIDTH = 300;
const LARGE_FONT_SCALE = 1.3;
const DIVIDER = "rgba(180, 140, 80, 0.16)";

type Layout = {
  actionCols: number;
  policyCols: number;
  listCols: number;
};

function getLayout(width: number, fontScale: number): Layout {
  const large = fontScale > LARGE_FONT_SCALE;
  let actionCols = width >= BP_MEDIUM ? 4 : width >= BP_COMPACT ? 2 : 1;
  if (large) actionCols = Math.min(actionCols, 2);

  const policyCols = large
    ? Math.min(width >= BP_MEDIUM ? 2 : 1, 2)
    : width >= BP_EXPANDED
      ? 3
      : width >= BP_MEDIUM
        ? 2
        : 1;

  const listCols = width >= BP_EXPANDED ? 3 : width >= BP_MEDIUM ? 2 : 1;
  return {
    actionCols,
    policyCols,
    listCols: large ? Math.min(listCols, 2) : listCols,
  };
}

const colWidth = (total: number, cols: number) =>
  Math.floor((total - GAP * (cols - 1)) / cols);

/* ---------- Helpers ---------- */
const inr = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

const sentenceCase = (text: string) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : text;

function policyOptionLabel(key: string): string {
  return key
    .split(".")
    .map((part) =>
      part
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    )
    .join(" · ");
}

function formatPolicyValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "Not configured";
  }
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString("en-IN");
  if (typeof value === "string") return sentenceCase(value.replaceAll("_", " "));
  if (Array.isArray(value)) {
    if (value.length === 0) return "None";
    return value.map(formatPolicyValue).join(", ");
  }
  if (typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length === 0) return "None configured";
    return entries
      .map(
        ([key, item]) => `${policyOptionLabel(key)}: ${formatPolicyValue(item)}`
      )
      .join(" · ");
  }
  return String(value);
}

/** Measures the container it is attached to. */
function useContainerWidth() {
  const [width, setWidth] = useState(0);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    setWidth((prev) => (prev === next ? prev : next));
  }, []);
  return { width, onLayout };
}

/** Balanced "masonry" distribution */
function distribute<I>(
  items: I[],
  cols: number,
  weight: (item: I) => number
): I[][] {
  const columns: I[][] = Array.from({ length: cols }, () => []);
  const heights = new Array(cols).fill(0);
  items.forEach((item) => {
    const target = heights.indexOf(Math.min(...heights));
    columns[target].push(item);
    heights[target] += weight(item);
  });
  return columns;
}

/* ---------- Policy ---------- */
type PolicySection = {
  title: string;
  icon: LucideIcon;
  fields: Array<[string, unknown]>;
};

function PolicyRow({
  label,
  value,
  stacked,
  last,
}: {
  label: string;
  value: unknown;
  stacked: boolean;
  last: boolean;
}) {
  const formatted = formatPolicyValue(value);
  const isUnset =
    formatted === "Not configured" || formatted === "None configured";

  return (
    <View
      style={{
        flexDirection: stacked ? "column" : "row",
        alignItems: stacked ? "stretch" : "flex-start",
        gap: stacked ? 3 : 12,
        paddingVertical: 10,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: DIVIDER,
      }}
    >
      <T
        v="caption"
        color="mute"
        style={{
          flex: stacked ? undefined : 0.9,
          flexShrink: 1,
          fontSize: 12.5,
          lineHeight: 18,
          fontWeight: "500",
        }}
      >
        {label}
      </T>
      <T
        v="caption"
        color={isUnset ? "mute" : "text"}
        style={{
          flex: stacked ? undefined : 1.1,
          flexShrink: 1,
          fontSize: 13,
          lineHeight: 19,
          fontWeight: isUnset ? "400" : "600",
          fontStyle: isUnset ? "italic" : "normal",
          textAlign: stacked ? "left" : "right",
        }}
      >
        {formatted}
      </T>
    </View>
  );
}

function PolicyDetails({
  yatra,
  width,
  layout,
  fontScale,
}: {
  yatra: Yatra;
  width: number;
  layout: Layout;
  fontScale: number;
}) {
  const { c } = useTheme();
  const policy = yatra.policy;

  const sections = useMemo<PolicySection[]>(() => {
    if (!policy) return [];
    return [
      {
        title: "General & Eligibility",
        icon: Compass,
        fields: [
          ["Effective date", policy.effective_date],
          ["Package inclusions", policy.inclusions],
          ["Eligibility type", policy.eligibility_type],
          ["Minimum age", policy.min_age],
          ["Maximum age", policy.max_age],
        ],
      },
      {
        title: "Registration",
        icon: FileText,
        fields: [
          ["Registration start date", policy.reg_start_date],
          ["Registration end date", policy.reg_end_date],
          ["Registration type", policy.reg_type],
          ["Registration rules", policy.reg_rules],
        ],
      },
      {
        title: "Fees & Payments",
        icon: IndianRupee,
        fields: [
          [
            "Yatra fee per person",
            policy.yatra_fee !== null && policy.yatra_fee !== undefined
              ? inr(Number(policy.yatra_fee))
              : null,
          ],
          ["Accepted payment options", policy.accepted_payment_options],
          ["Initial payment deadline", policy.initial_payment_deadline],
          ["Full payment deadline", policy.full_payment_deadline],
        ],
      },
      {
        title: "Accommodation",
        icon: Home,
        fields: [
          ["Accommodation type", policy.accommodation_type],
          ["Room sharing", policy.room_sharing],
        ],
      },
      {
        title: "Cancellation & Refunds",
        icon: Receipt,
        fields: [
          ["Refund model", policy.refund_model],
          ["Refund deadlines", policy.refund_deadlines],
          ["Deduct payment gateway charges", policy.deduct_gateway_charges],
          ["Exceptional approval required", policy.exceptional_approval_required],
          ["Refund processing days", policy.refund_processing_days],
        ],
      },
      {
        title: "Substitution",
        icon: Users,
        fields: [
          ["Allow substitutions", policy.allow_substitution],
          ["Substitution deadline days", policy.substitution_deadline_days],
          ["Substitution conditions", policy.substitution_conditions],
        ],
      },
      {
        title: "Travel & Transportation",
        icon: Send,
        fields: [
          ["Main travel self-arranged", policy.main_travel_self_arranged],
          ["Reporting deadline", policy.reporting_deadline],
          ["Local transport rules", policy.local_transport_rules],
        ],
      },
      {
        title: "Meals & Conduct",
        icon: Utensils,
        fields: [
          ["Meal plan", policy.meal_plan],
          ["Dietary preferences", policy.dietary_preferences],
          ["Conduct guidelines", policy.conduct_guidelines],
          ["Disciplinary actions", policy.disciplinary_actions],
        ],
      },
      {
        title: "Children, Health & Safety",
        icon: HeartHandshake,
        fields: [
          ["Minor guardian consent", policy.minor_guardian_consent],
          ["Medical assistance required", policy.require_medical_assistance],
          ["Health requirements", policy.health_requirements],
        ],
      },
      {
        title: "Force Majeure & Communication",
        icon: ShieldCheck,
        fields: [
          ["Covered force majeure events", policy.covered_force_majeure_events],
          ["Official communication channels", policy.official_comm_channels],
        ],
      },
      {
        title: "Privacy & Media",
        icon: Sparkles,
        fields: [
          ["Allow promotional media", policy.allow_promotional_media],
          ["Separate promotional consent", policy.separate_promo_consent],
          ["No photography in sanctum", policy.no_photography_in_sanctum],
          ["Share contact with group", policy.share_contact_with_group],
          [
            "Keep participant data confidential",
            policy.keep_participant_data_confidential,
          ],
        ],
      },
      {
        title: "Organizer & Custom Clauses",
        icon: FileText,
        fields: [
          ["Organizer contact phone", policy.organizer_contact_phone],
          ["Organizer contact email", policy.organizer_contact_email],
          ["Custom clauses", policy.custom_clauses],
          ["Policy status", policy.is_published ? "Published" : "Draft"],
          ["Version", policy.version],
        ],
      },
    ];
  }, [policy]);

  const columns = useMemo(
    () => distribute(sections, layout.policyCols, (s) => s.fields.length + 2),
    [sections, layout.policyCols]
  );

  if (!policy) {
    return (
      <Card
        style={[
          styles.softCard,
          { borderColor: `${c.gold}44`, backgroundColor: c.surface },
        ]}
      >
        <T v="small" color="mute" style={{ lineHeight: 20 }}>
          No policy has been saved for this Yatra yet.
        </T>
      </Card>
    );
  }

  const checkOptions = Object.entries(policy.form_data?.checkOptions ?? {});
  const policyColWidth = width > 0 ? colWidth(width, layout.policyCols) : width;
  const stacked =
    width > 0 &&
    (policyColWidth < MIN_PAIR_WIDTH || fontScale > LARGE_FONT_SCALE);
  const optionWidth = width > 0 ? colWidth(width, layout.listCols) : undefined;

  return (
    <View style={{ gap: GAP }}>
      <View style={{ flexDirection: "row", gap: GAP, alignItems: "flex-start" }}>
        {columns.map((column, colIndex) => (
          <View key={colIndex} style={{ flex: 1, gap: GAP, minWidth: 0 }}>
            {column.map((section) => {
              const SectionIcon = section.icon;
              return (
                <Card
                  key={section.title}
                  style={[
                    styles.policyCard,
                    {
                      borderColor: `${c.gold}3D`,
                      backgroundColor: c.surface,
                    },
                  ]}
                >
                  {/* Warm tinted header band */}
                  <View
                    style={[
                      styles.policyHeaderBand,
                      {
                        backgroundColor: c.surfaceAlt,
                        borderBottomColor: `${c.gold}33`,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.policyIconBox,
                        { backgroundColor: c.primarySoft },
                      ]}
                    >
                      <SectionIcon size={15} color={c.primaryDeep} />
                    </View>
                    <T
                      v="label"
                      style={{
                        flex: 1,
                        fontSize: 14,
                        fontWeight: "700",
                        letterSpacing: 0.25,
                      }}
                    >
                      {section.title}
                    </T>
                  </View>

                  <View style={styles.policyBody}>
                    {section.fields.map(([label, value], index) => (
                      <PolicyRow
                        key={label}
                        label={label}
                        value={value}
                        stacked={stacked}
                        last={index === section.fields.length - 1}
                      />
                    ))}
                  </View>
                </Card>
              );
            })}
          </View>
        ))}
      </View>

      {checkOptions.length > 0 ? (
        <Card
          style={[
            styles.policyCard,
            {
              borderColor: `${c.gold}3D`,
              backgroundColor: c.surface,
            },
          ]}
        >
          <View
            style={[
              styles.policyHeaderBand,
              {
                backgroundColor: c.surfaceAlt,
                borderBottomColor: `${c.gold}33`,
              },
            ]}
          >
            <View
              style={[
                styles.policyIconBox,
                { backgroundColor: c.primarySoft },
              ]}
            >
              <CheckCircle2 size={15} color={c.primaryDeep} />
            </View>
            <T
              v="label"
              style={{
                flex: 1,
                fontSize: 14,
                fontWeight: "700",
                letterSpacing: 0.25,
              }}
            >
              All Policy Checkbox Options
            </T>
          </View>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              columnGap: GAP,
              padding: 14,
            }}
          >
            {checkOptions.map(([key, enabled]) => (
              <View
                key={key}
                style={{
                  width: optionWidth ?? "100%",
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 8,
                  paddingVertical: 6,
                }}
              >
                <T
                  v="caption"
                  color={enabled ? "success" : "mute"}
                  style={{
                    width: 16,
                    textAlign: "center",
                    fontWeight: "700",
                    fontSize: 13.5,
                    lineHeight: 19,
                  }}
                >
                  {enabled ? "✓" : "–"}
                </T>
                <T
                  v="caption"
                  color={enabled ? "text" : "mute"}
                  style={{
                    flex: 1,
                    flexShrink: 1,
                    fontSize: 13,
                    lineHeight: 19,
                    fontWeight: enabled ? "500" : "400",
                  }}
                >
                  {policyOptionLabel(key)}
                </T>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
    </View>
  );
}

/* ---------- Overview ---------- */
function Stat({
  icon,
  value,
  caption,
}: {
  icon: ReactNode;
  value: string;
  caption: string;
}) {
  const { c } = useTheme();
  return (
    <View
      style={[
        styles.statBox,
        {
          backgroundColor: c.surfaceAlt,
          borderColor: `${c.gold}38`,
        },
      ]}
    >
      <IconBadge size={40}>{icon}</IconBadge>
      <View style={{ flexShrink: 1 }}>
        <T
          v="label"
          style={{
            flexShrink: 1,
            fontSize: 16.5,
            fontWeight: "700",
            letterSpacing: -0.2,
          }}
        >
          {value}
        </T>
        <T
          v="caption"
          color="mute"
          style={{
            flexShrink: 1,
            fontSize: 12,
            letterSpacing: 0.2,
            marginTop: 1,
          }}
        >
          {caption}
        </T>
      </View>
    </View>
  );
}

export function OverviewTab({
  yatra,
  go,
}: {
  yatra: Yatra;
  go: (pillar: Pillar) => void;
}) {
  const { c } = useTheme();
  const { fontScale } = useWindowDimensions();
  const { width, onLayout } = useContainerWidth();
  const layout = useMemo(() => getLayout(width, fontScale), [width, fontScale]);

  const memberCount = yatra.members.length || yatra.current_people_count || 0;
  const savedFee = Number(yatra.policy?.yatra_fee);
  const hasSavedFee =
    yatra.policy?.yatra_fee !== null &&
    yatra.policy?.yatra_fee !== undefined &&
    Number.isFinite(savedFee);
  const fee = hasSavedFee ? savedFee : DEFAULT_YATRA_FEE;

  const actions: [LucideIcon, string, Pillar][] = [
    [CalendarDays, "View itinerary", "Plan"],
    [Users, "View members", "People"],
    [Receipt, "Estimated costs", "Khata"],
    [Send, "Operations", "Operate"],
  ];

  const actionWidth = width > 0 ? colWidth(width, layout.actionCols) : undefined;
  const serviceWidth =
    width > 0 ? colWidth(width - 32, layout.listCols) : undefined;
  const services = yatra.services ?? [];

  return (
    <View
      style={{ width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}
    >
      <View onLayout={onLayout}>
        {/* Hero Destination Card with Golden Top Accent & Layered Surface */}
        <Card
          style={[
            styles.heroCard,
            {
              borderColor: `${c.gold}66`,
              backgroundColor: c.surface,
            },
          ]}
        >
          {/* Auspicious Dual-Tone Top Accent Bar */}
          <View style={styles.accentBarRow}>
            <View style={{ flex: 2, backgroundColor: c.primary }} />
            <View style={{ flex: 1, backgroundColor: c.gold }} />
          </View>

          <View style={styles.heroInner}>
            <View style={styles.heroEyebrowRow}>
              <View style={styles.eyebrowBadge}>
                <MapPin size={12} color={c.primaryDeep} />
                <T
                  v="caption"
                  style={{
                    color: c.primaryDeep,
                    fontWeight: "700",
                    fontSize: 11,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                  }}
                >
                  Sacred Destination
                </T>
              </View>

              {yatra.duration_days ? (
                <View
                  style={[
                    styles.durationChip,
                    { backgroundColor: c.primarySoft },
                  ]}
                >
                  <T
                    v="caption"
                    style={{
                      color: c.primaryDeep,
                      fontWeight: "700",
                      fontSize: 11,
                    }}
                  >
                    {yatra.duration_days}-Day Yatra
                  </T>
                </View>
              ) : null}
            </View>

            <T
              v="h2"
              style={{
                flexShrink: 1,
                marginTop: 8,
                fontSize: 22,
                lineHeight: 28,
                fontWeight: "700",
                letterSpacing: -0.3,
              }}
            >
              {yatra.destination}
            </T>

            <T
              v="small"
              color="mute"
              style={{
                marginTop: 6,
                fontSize: 14,
                lineHeight: 21,
              }}
            >
              {yatra.description || `${yatra.duration_days}-day Yatra`}
            </T>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                columnGap: GAP,
                rowGap: 10,
                marginTop: 16,
              }}
            >
              <Stat
                icon={<Users size={20} color={c.primaryDeep} />}
                value={`${memberCount}/${yatra.max_people}`}
                caption="Participants"
              />
              <Stat
                icon={<IndianRupee size={20} color={c.primaryDeep} />}
                value={inr(fee)}
                caption="Per person"
              />
            </View>

            {!hasSavedFee ? (
              <View
                style={[
                  styles.provisionalBox,
                  {
                    backgroundColor: c.primarySoft,
                    borderColor: `${c.gold}44`,
                  },
                ]}
              >
                <Sparkles size={13} color={c.primaryDeep} />
                <T
                  v="caption"
                  style={{
                    flex: 1,
                    color: c.primaryDeep,
                    fontSize: 12,
                    lineHeight: 17,
                    fontWeight: "500",
                  }}
                >
                  Provisional estimate using the default ₹18,000 planning fee.
                </T>
              </View>
            ) : null}
          </View>
        </Card>

        <Section title="Quick actions" />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}>
          {actions.map(([Icon, label, pillar]) => (
            <Card
              key={label}
              onPress={() => go(pillar)}
              style={[
                styles.actionCard,
                {
                  width: actionWidth ?? "48%",
                  borderColor: `${c.gold}3D`,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <IconBadge size={38}>
                <Icon size={18} color={c.primaryDeep} />
              </IconBadge>
              <T
                v="label"
                style={{
                  flex: 1,
                  flexShrink: 1,
                  fontSize: 13.5,
                  fontWeight: "600",
                  lineHeight: 18,
                }}
              >
                {label}
              </T>
              <ArrowUpRight size={15} color={c.mute} />
            </Card>
          ))}
        </View>

        <Section title="Included services" />
        <Card
          style={[
            styles.softCard,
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
                rowGap: 4,
              }}
            >
              {services.map((service) => (
                <View
                  key={service}
                  style={{
                    width: serviceWidth ?? "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    paddingVertical: 6,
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
                    {sentenceCase(service.replaceAll("_", " "))}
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

        <Section title="Yatra policy" />
        <PolicyDetails
          yatra={yatra}
          width={width}
          layout={layout}
          fontScale={fontScale}
        />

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
  heroCard: {
    marginTop: 18,
    padding: 0,
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 20,
    ...cardShadow,
  },
  accentBarRow: {
    flexDirection: "row",
    height: 4,
    width: "100%",
  },
  heroInner: {
    padding: 16,
  },
  heroEyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrowBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  durationChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statBox: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  provisionalBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionCard: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderRadius: 16,
    ...cardShadow,
  },
  softCard: {
    borderWidth: 1,
    borderRadius: 18,
    ...cardShadow,
  },
  policyCard: {
    padding: 0,
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 18,
    ...cardShadow,
  },
  policyHeaderBand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  policyIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  policyBody: {
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
});