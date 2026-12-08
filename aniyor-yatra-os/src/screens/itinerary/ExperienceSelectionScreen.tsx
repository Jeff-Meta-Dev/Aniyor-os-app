import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";

interface ExperienceItem {
  id: string;
  name: string;
  category: string;
  image: string;
  kind?: "darshan" | "parikrama" | "kirtan" | "japa" | "class" | "discussion" | "other";
}

const CATEGORIES = [
  { id: "all", label: "All", icon: "⸬" },
  { id: "temples", label: "Temples & Darshan", icon: "🛕" },
  { id: "parikramas", label: "Parikramas", icon: "➔" },
  { id: "programs", label: "Programs & Seva", icon: "🙏" },
  { id: "sacred", label: "Sacred Places", icon: "🏺" },
  { id: "prasadam", label: "Prasadam", icon: "🍱" },
  { id: "local", label: "Local Experiences", icon: "🔥" },
  { id: "custom", label: "My Own", icon: "＋" },
];

const EXPERIENCES: Record<string, ExperienceItem[]> = {
  temples: [
    {
      id: "t1",
      name: "Banke Bihari Temple",
      category: "Temple & Darshan",
      image: "https://images.unsplash.com/photo-1545126178-862d225a1b85?w=400&q=80",
    },
    {
      id: "t2",
      name: "Prem Mandir",
      category: "Temple & Darshan",
      image: "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?w=400&q=80",
    },
    {
      id: "t3",
      name: "ISKCON Vrindavan",
      category: "Temple & Darshan",
      image: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?w=400&q=80",
    },
  ],
  parikramas: [
    {
      id: "p1",
      name: "Govardhan Parikrama",
      category: "Parikrama",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&q=80",
      kind: "parikrama",
    },
    {
      id: "p2",
      name: "Barsana Parikrama",
      category: "Parikrama",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80",
      kind: "parikrama",
    },
    {
      id: "p3",
      name: "Nandgaon",
      category: "Sacred Place",
      image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80",
    },
  ],
  programs: [
    {
      id: "s1",
      name: "Mangala Arati (ISKCON)",
      category: "Spiritual Program",
      image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&q=80",
    },
    {
      id: "s2",
      name: "Srimad Bhagavatam Class",
      category: "Spiritual Program",
      image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&q=80",
      kind: "class",
    },
    {
      id: "s3",
      name: "Evening Kirtan",
      category: "Spiritual Program",
      image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80",
      kind: "kirtan",
    },
    {
      id: "s4",
      name: "Japa Session",
      category: "Spiritual Program",
      image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&q=80",
      kind: "japa",
    },
    {
      id: "s5",
      name: "Guided Spiritual Discussion",
      category: "Spiritual Program",
      image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&q=80",
      kind: "discussion",
    },
  ],
  sacred: [
    {
      id: "h1",
      name: "Nidhivan",
      category: "Sacred Place",
      image: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?w=400&q=80",
    },
    {
      id: "h2",
      name: "Yamuna Ghat",
      category: "Sacred Place",
      image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=400&q=80",
    },
    {
      id: "h3",
      name: "Lalita Kund",
      category: "Sacred Place",
      image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80",
    },
  ],
  prasadam: [
    {
      id: "f1",
      name: "Prasadam Break",
      category: "Prasadam",
      image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80",
    },
  ],
  local: [
    {
      id: "l1",
      name: "Small-group Satsang",
      category: "Local Experience",
      image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&q=80",
      kind: "discussion",
    },
  ],
};

function experienceKind(item: ExperienceItem) {
  if (item.kind) return item.kind;
  const name = item.name.toLowerCase();
  if (item.category.toLowerCase().includes("parikrama")) return "parikrama";
  if (item.category.toLowerCase().includes("temple")) return "darshan";
  if (name.includes("class")) return "class";
  return "other";
}

export const ExperienceSelectionScreen: React.FC<{ yatraId?: string; yatraTitle?: string }> = ({ yatraId, yatraTitle }) => {
  const { pop, push, stack } = useNav();
  const generationNavigationStarted = useRef(false);
  const [startingGeneration, setStartingGeneration] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "t1",
    "t2",
    "p1",
    "s1",
  ]);
  const [search, setSearch] = useState("");
  const [customName, setCustomName] = useState("");
  const [customExperiences, setCustomExperiences] = useState<ExperienceItem[]>([]);

  useEffect(() => {
    if (stack[stack.length - 1]?.name === "ExperienceSelection") {
      generationNavigationStarted.current = false;
      setStartingGeneration(false);
    }
  }, [stack]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addCustomExperience = () => {
    const name = customName.trim();
    if (!name) return;
    const experience = {
      id: `custom-${Date.now()}-${customExperiences.length}`,
      name,
      category: "Spiritual Activity",
      image: "",
      kind: "other" as const,
    };
    setCustomExperiences((current) => [...current, experience]);
    setSelectedIds((current) => [...current, experience.id]);
    setCustomName("");
  };

  const renderSection = (title: string, categoryId: string, items: ExperienceItem[]) => {
    const filteredItems = items.filter((item) =>
      item.name.toLowerCase().includes(search.trim().toLowerCase())
    );
    if (
      filteredItems.length === 0 ||
      (activeCategory !== "all" && activeCategory !== categoryId)
    ) {
      return null;
    }

    return (
      <View style={styles.sectionWrap}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardRow}>
          {filteredItems.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              style={styles.expCard}
              onPress={() => toggleSelect(item.id)}
            >
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.expCardImg} />
              ) : (
                <View style={[styles.expCardImg, styles.customImagePlaceholder]} />
              )}
              <View
                style={[
                  styles.checkCircle,
                  isSelected && styles.checkCircleSelected,
                ]}
              >
                {isSelected && <Text style={styles.checkTick}>✓</Text>}
              </View>
              <Text style={styles.expCardName} numberOfLines={2}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topNav}>
        <TouchableOpacity onPress={pop} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.recomPill}>
          <Text style={styles.recomText}>
            {yatraTitle ? `Experiences for ${yatraTitle}` : "Recommended experiences"}
          </Text>
          <Text style={{ fontSize: 10, color: "#E60050", marginLeft: 4 }}>▼</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>
          {yatraTitle
            ? `What would you like to experience on ${yatraTitle}?`
            : "What would you like to experience on your Yatra?"}
        </Text>
        <Text style={styles.pageSubtitle}>
          Choose darshan, pilgrimage places, or spiritual activities. Generation is configured to request current research before scheduling.
        </Text>

        {/* Categories Grid (2 rows) */}
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((cat) => {
            const isAll = cat.id === "all";
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryBox,
                  activeCategory === cat.id && styles.categoryBoxActive,
                  activeCategory === cat.id && isAll && styles.categoryBoxAll,
                ]}
                onPress={() => setActiveCategory(cat.id)}
              >
                <Text
                  style={[
                    styles.catIcon,
                    activeCategory === cat.id && styles.catTextWhite,
                  ]}
                >
                  {cat.icon}
                </Text>
                <Text
                  style={[
                    styles.catLabel,
                    activeCategory === cat.id && styles.catTextWhite,
                  ]}
                  numberOfLines={2}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={{ marginRight: 8, fontSize: 14 }}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search places, programs or experiences..."
            placeholderTextColor="#ADB5BD"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Grids per category */}
        {activeCategory === "custom" && (
          <View style={styles.customExperience}>
            <Text style={styles.sectionTitle}>Add a personal activity</Text>
            <View style={styles.customInputRow}>
              <TextInput
                accessibilityLabel="Custom experience name"
                style={styles.customInput}
                placeholder="Kirtan, japa, discussion..."
                placeholderTextColor="#ADB5BD"
                value={customName}
                onChangeText={setCustomName}
                onSubmitEditing={addCustomExperience}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={styles.customAddButton}
                onPress={addCustomExperience}
              >
                <Text style={styles.customAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        {renderSection("Temples & Darshan", "temples", EXPERIENCES.temples)}
        {renderSection("Parikramas & Pilgrimage", "parikramas", EXPERIENCES.parikramas)}
        {renderSection("Spiritual Programs & Seva", "programs", EXPERIENCES.programs)}
        {renderSection("Sacred Places", "sacred", EXPERIENCES.sacred)}
        {renderSection("Prasadam", "prasadam", EXPERIENCES.prasadam)}
        {renderSection("Local Experiences", "local", EXPERIENCES.local)}
        {renderSection("My activities", "custom", customExperiences)}
      </ScrollView>

      {/* Floating Action to Trigger AI Generation */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.generateBtn}
          disabled={startingGeneration}
          onPress={() => {
            if (generationNavigationStarted.current) return;
            if (!yatraId) {
              Alert.alert("Yatra required", "Create or select a Yatra before generating its itinerary.");
              return;
            }
            generationNavigationStarted.current = true;
            setStartingGeneration(true);
            const selectedExperiences = [...Object.values(EXPERIENCES).flat(), ...customExperiences]
              .filter((experience) => selectedIds.includes(experience.id))
              .map((experience) => ({
                id: experience.id,
                name: experience.name,
                category: experience.category,
                kind: experienceKind(experience),
              }));
            push("ItineraryBuilder", {
              yatraId,
              yatraTitle,
              selectedExperiences,
            });
          }}
        >
          <Text style={styles.generateBtnText}>
            {startingGeneration ? "Opening itinerary..." : `Generate Itinerary (${selectedIds.length} Selected) →`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF", paddingTop: 14 },
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: "#212529" },
  recomPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF0F4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recomText: { fontSize: 11, color: "#E60050", fontWeight: "600" },
  scroll: { paddingHorizontal: 16, paddingBottom: 90 },
  pageTitle: { fontSize: 22, fontWeight: "800", color: "#212529", marginTop: 8 },
  pageSubtitle: { fontSize: 13, color: "#6C757D", marginTop: 6, marginBottom: 16, lineHeight: 18 },
  categoriesGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8, marginBottom: 16 },
  categoryBox: {
    width: "23%",
    height: 72,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F1F3F5",
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  categoryBoxAll: { backgroundColor: "#212529", borderColor: "#212529" },
  categoryBoxActive: { borderColor: "#E60050" },
  catIcon: { fontSize: 16, color: "#E60050", marginBottom: 4 },
  catLabel: { fontSize: 9.5, textAlign: "center", color: "#495057", fontWeight: "600" },
  catTextWhite: { color: "#FFFFFF" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    marginBottom: 20,
  },
  searchInput: { flex: 1, fontSize: 13, color: "#212529" },
  sectionWrap: { marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#212529" },
  customExperience: { marginBottom: 20 },
  customInputRow: { flexDirection: "row", marginTop: 10, gap: 8 },
  customInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    paddingHorizontal: 12,
    color: "#212529",
  },
  customAddButton: {
    backgroundColor: "#E60050",
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  customAddText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  cardRow: { flexDirection: "row" },
  expCard: { width: 110, marginRight: 10 },
  expCardImg: { width: "100%", height: 120, borderRadius: 14, backgroundColor: "#E9ECEF" },
  customImagePlaceholder: { backgroundColor: "#F8F9FA" },
  checkCircle: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleSelected: { backgroundColor: "#087F5B" },
  checkTick: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  expCardName: { fontSize: 11, fontWeight: "700", color: "#212529", marginTop: 6 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderColor: "#F1F3F5",
  },
  generateBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E60050",
    alignItems: "center",
    justifyContent: "center",
  },
  generateBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});