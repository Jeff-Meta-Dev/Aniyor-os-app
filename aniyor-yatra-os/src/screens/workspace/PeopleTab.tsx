import { View } from "react-native";
import { Card } from "../../components/Card";
import { Avatar, Section } from "../../components/Layout";
import { ListRow } from "../../components/ListRow";
import { Pill } from "../../components/Pill";
import { T } from "../../components/Text";
import type { YatraMember } from "../../services/yatras";

function roleLabel(role: string): string {
  return role.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatJoinedDate(value?: string): string {
  if (!value) return "Registered participant";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Registered participant";
  return `Joined ${parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export function PeopleTab({
  members,
  maxPeople,
}: {
  members: YatraMember[];
  maxPeople: number;
}) {
  return (
    <View>
      <Section title={`Participants · ${members.length}/${maxPeople} registered`} />
      {members.length === 0 ? (
        <Card>
          <T v="small" color="mute">No members are listed yet.</T>
        </Card>
      ) : (
        <Card flush>
          {members.map((member, index) => (
            <ListRow
              key={member.id}
              last={index === members.length - 1}
              icon={<Avatar name={member.fullName} />}
              title={member.fullName}
              sub={formatJoinedDate(member.joinedAt)}
              right={<Pill label={roleLabel(member.role)} />}
            />
          ))}
        </Card>
      )}
      <T v="caption" color="mute" style={{ marginTop: 10 }}>
        Phone numbers and private details are not shown in this participant list.
      </T>
    </View>
  );
}
