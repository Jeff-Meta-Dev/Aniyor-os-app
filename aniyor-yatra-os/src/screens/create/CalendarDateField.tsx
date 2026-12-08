import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react-native";
import { T } from "../../components/Text";
import { useTheme } from "../../theme/ThemeProvider";

type Props = {
  label: string;
  value: string;
  minimumDate: string;
  onChange: (value: string) => void;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CalendarDateField({ label, value, minimumDate, onChange }: Props) {
  const { c } = useTheme();
  const [visible, setVisible] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(() => {
    const initial = parseDate(value || minimumDate);
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  const minimumMonth = parseDate(minimumDate);
  const monthStart = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1);
  const daysInMonth = new Date(
    displayMonth.getFullYear(),
    displayMonth.getMonth() + 1,
    0
  ).getDate();
  const leadingDays = monthStart.getDay();
  const canGoBack =
    displayMonth.getFullYear() > minimumMonth.getFullYear() ||
    (displayMonth.getFullYear() === minimumMonth.getFullYear() &&
      displayMonth.getMonth() > minimumMonth.getMonth());

  const openCalendar = () => {
    const initial = parseDate(value || minimumDate);
    setDisplayMonth(new Date(initial.getFullYear(), initial.getMonth(), 1));
    setVisible(true);
  };

  return (
    <>
      <View style={styles.field}>
        <T v="label" color="mute">{label}</T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${formatDate(value)}. Open calendar.`}
          onPress={openCalendar}
          style={({ pressed }) => [
            styles.dateButton,
            {
              backgroundColor: c.surface,
              borderColor: c.line,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <CalendarDays size={18} color={c.primary} />
          <T v="small" style={{ flex: 1, fontWeight: "600" }}>
            {formatDate(value)}
          </T>
          <T v="caption" style={{ color: c.primary, fontWeight: "700" }}>
            Choose
          </T>
        </Pressable>
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close calendar"
            onPress={() => setVisible(false)}
            style={styles.backdrop}
          />
          <View style={[styles.calendar, { backgroundColor: c.surface }]}>
            <T v="h3">{label}</T>
            <View style={styles.monthHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                disabled={!canGoBack}
                onPress={() =>
                  setDisplayMonth(
                    new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 1)
                  )
                }
                style={[styles.monthNav, !canGoBack && { opacity: 0.35 }]}
              >
                <ChevronLeft size={20} color={c.primary} />
              </Pressable>
              <T v="title">
                {displayMonth.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </T>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                onPress={() =>
                  setDisplayMonth(
                    new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 1)
                  )
                }
                style={styles.monthNav}
              >
                <ChevronRight size={20} color={c.primary} />
              </Pressable>
            </View>

            <View style={styles.grid}>
              {WEEKDAYS.map((day) => (
                <View key={day} style={styles.dayCell}>
                  <T v="caption" color="mute" style={{ fontWeight: "700" }}>
                    {day}
                  </T>
                </View>
              ))}
              {Array.from({ length: leadingDays }, (_, index) => (
                <View key={`empty-${index}`} style={styles.dayCell} />
              ))}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const date = new Date(
                  displayMonth.getFullYear(),
                  displayMonth.getMonth(),
                  day
                );
                const dateValue = toDateString(date);
                const disabled = dateValue < minimumDate;
                const selected = dateValue === value;
                return (
                  <Pressable
                    key={dateValue}
                    accessibilityRole="button"
                    accessibilityLabel={formatDate(dateValue)}
                    accessibilityState={{ disabled, selected }}
                    disabled={disabled}
                    onPress={() => {
                      onChange(dateValue);
                      setVisible(false);
                    }}
                    style={[
                      styles.dayCell,
                      selected && { backgroundColor: c.primary },
                      disabled && styles.disabledDate,
                    ]}
                  >
                    <T
                      v="small"
                      style={{
                        color: selected ? "#FFFFFF" : disabled ? c.mute : c.text,
                        fontWeight: selected ? "700" : "500",
                      }}
                    >
                      {day}
                    </T>
                  </Pressable>
                );
              })}
            </View>
            <T v="caption" color="mute" style={{ marginTop: 12, textAlign: "center" }}>
              Select a date on or after {formatDate(minimumDate)}.
            </T>
            <Pressable
              onPress={() => setVisible(false)}
              style={[styles.closeButton, { backgroundColor: c.primarySoft }]}
            >
              <T v="small" style={{ color: c.primary, fontWeight: "700" }}>Done</T>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 7,
  },
  dateButton: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  modalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  calendar: {
    width: "100%",
    maxWidth: 390,
    borderRadius: 22,
    padding: 18,
    elevation: 10,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 12,
  },
  monthNav: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
  },
  disabledDate: {
    opacity: 0.35,
  },
  closeButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    marginTop: 12,
  },
});
