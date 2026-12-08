import { IndianRupee, Wallet } from "lucide-react-native";
import { View } from "react-native";
import { Card } from "../../components/Card";
import { Section } from "../../components/Layout";
import { T } from "../../components/Text";
import type { YatraPolicy } from "../../services/yatras";
import { useTheme } from "../../theme/ThemeProvider";

const DEFAULT_YATRA_FEE = 18000;
const inr = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

export function KhataTab({
  policy,
  memberCount,
}: {
  policy: YatraPolicy | null;
  memberCount: number;
}) {
  const { c } = useTheme();
  const savedFee = Number(policy?.yatra_fee);
  const hasSavedFee =
    policy?.yatra_fee !== null &&
    policy?.yatra_fee !== undefined &&
    Number.isFinite(savedFee);
  const fee = hasSavedFee ? savedFee : DEFAULT_YATRA_FEE;

  return (
    <View>
      <Section title="Estimated Yatra cost" />
      <Card tone="soft">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Wallet size={22} color={c.primaryDeep} />
          <View>
            <T v="overline" color="primaryInk">Estimated fee per person</T>
            <T v="hero">{inr(fee)}</T>
          </View>
        </View>
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: c.line,
            marginTop: 14,
            paddingTop: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <IndianRupee size={18} color={c.mute} />
          <T v="small">
            Projected group cost for {memberCount} members: {inr(fee * memberCount)}
          </T>
        </View>
        <T v="caption" color="mute" style={{ marginTop: 10 }}>
          {hasSavedFee
            ? "Calculated from the saved policy fee. This is an estimate, not a payment ledger total."
            : "Provisional estimate using the default ₹18,000 planning fee. Update the policy for a precise estimate."}
        </T>
      </Card>

      <Section title="Policy payment options" />
      <Card>
        {policy?.accepted_payment_options?.length ? (
          policy.accepted_payment_options.map((option) => (
            <T key={option} v="small" style={{ marginBottom: 6 }}>
              • {option}
            </T>
          ))
        ) : (
          <T v="small" color="mute">Payment options have not been set in the policy.</T>
        )}
      </Card>
    </View>
  );
}
