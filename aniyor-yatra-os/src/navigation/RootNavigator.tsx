import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

// Screens
import { ExperienceSelectionScreen } from "../screens/itinerary/ExperienceSelectionScreen";
import { ItineraryBuilderScreen } from "../screens/itinerary/ItineraryBuilderScreen";
import { DayEditorScreen } from "../screens/itinerary/DayEditorScreen";
import { AddActivityScreen } from "../screens/itinerary/AddActivityScreen";
import { FinalItineraryScreen } from "../screens/itinerary/FinalItineraryScreen";
import { TransportPrebookScreen } from "../screens/itinerary/TransportPrebookScreen";
import { RoomBookingScreen } from "../screens/itinerary/RoomBookingScreen";
import PolicyBuilderScreen from "../screens/policy/PolicyBuilderScreen";
import CreateYatraScreen from "../screens/create/CreateYatraScreen";
import DiscoverScreen from "../screens/DiscoverScreen";
import GiriScreen from "../screens/GiriScreen";
import HomeScreen from "../screens/home/HomeScreen";
import MoreScreen from "../screens/MoreScreen";
import AboutScreen from "../screens/more/AboutScreen";
import DocumentsScreen from "../screens/more/DocumentsScreen";
import FamilyScreen from "../screens/more/FamilyScreen";
import HelpScreen from "../screens/more/HelpScreen";
import NotificationsScreen from "../screens/more/NotificationsScreen";
import ProfileScreen from "../screens/more/ProfileScreen";
import SettingsScreen from "../screens/more/SettingsScreen";
import MyYatrasScreen from "../screens/MyYatrasScreen";
import JoinYatraScreen from "../screens/JoinYatraScreen";
import PlacesScreen from "../screens/PlacesScreen";
import WorkspaceScreen from "../screens/workspace/WorkspaceScreen";

// Auth & Onboarding Screens
import { OtpAuthScreen } from "../screens/auth/OtpAuthScreen";
import { OnboardingScreen } from "../screens/auth/OnboardingScreen";

// Navigation Components
import { ActionSheet } from "./ActionSheet";
import { useNav, type Entry, type Pillar } from "./NavContext";
import { TabBar } from "./TabBar";

function render(e: Entry) {
  switch (e.name) {
    case "Auth":
      return <OtpAuthScreen />;
    case "Onboarding":
      return <OnboardingScreen />;
    case "Places":
      return <PlacesScreen />;
   case "ExperienceSelection": {
  const params = e.params as { yatraId?: string; yatraTitle?: string } | undefined;
  return (
    <ExperienceSelectionScreen
      yatraId={params?.yatraId}
      yatraTitle={params?.yatraTitle}
    />
  );
}
case "ItineraryBuilder": {
  const params = e.params as {
    yatraId?: string;
    yatraTitle?: string;
    selectedExperiences?: import("../services/itinerary").SelectedExperience[];
  } | undefined;
  return (
    <ItineraryBuilderScreen
      yatraId={params?.yatraId}
      yatraTitle={params?.yatraTitle}
      selectedExperiences={params?.selectedExperiences}
    />
  );
}
case "DayEditor": {
  const params = e.params as { yatraId?: string; dayNumber?: number } | undefined;
  return <DayEditorScreen yatraId={params?.yatraId} dayNumber={params?.dayNumber} />;
}
case "AddActivity": {
  const params = e.params as {
    yatraId?: string;
    dayNumber?: number;
    category?: import("../services/itinerary").StopCategory;
    stop?: import("../services/itinerary").ItineraryStop;
  } | undefined;
  return (
    <AddActivityScreen
      yatraId={params?.yatraId}
      dayNumber={params?.dayNumber}
      category={params?.category}
      stop={params?.stop}
    />
  );
}
case "FinalItinerary": {
  const params = e.params as { yatraId?: string; yatraTitle?: string } | undefined;
  return <FinalItineraryScreen yatraId={params?.yatraId} yatraTitle={params?.yatraTitle} />;
}
case "TransportPrebook": {
  const params = e.params as { yatraId?: string; dayNumber?: number } | undefined;
  return <TransportPrebookScreen yatraId={params?.yatraId} dayNumber={params?.dayNumber} />;
}
case "RoomBooking": {
  const params = e.params as { yatraId?: string } | undefined;
  return <RoomBookingScreen yatraId={params?.yatraId} />;
}
    case "PolicyBuilder":
      return (
        <PolicyBuilderScreen
          yatraId={(e.params as { yatraId: string; yatraTitle?: string }).yatraId}
          yatraTitle={(e.params as { yatraId: string; yatraTitle?: string }).yatraTitle}
        />
      );
    case "Home":
      return <HomeScreen />;
    case "Giri":
      return <GiriScreen />;
    case "CreateYatra":
      return <CreateYatraScreen />;
    case "JoinYatra":
      return <JoinYatraScreen />;
    case "Workspace":
      return (
        <WorkspaceScreen
          initial={(e.params as { pillar?: Pillar } | undefined)?.pillar}
          yatraId={(e.params as { yatraId?: string } | undefined)?.yatraId}
        />
      );
    case "Profile":
      return <ProfileScreen />;
    case "Family":
      return <FamilyScreen />;
    case "Documents":
      return <DocumentsScreen />;
    case "Notifications":
      return <NotificationsScreen />;
    case "Settings":
      return <SettingsScreen />;
    case "Help":
      return <HelpScreen />;
    case "About":
      return <AboutScreen />;
  }
}

function Slide({ children }: { children: React.ReactNode }) {
  const x = useRef(new Animated.Value(60)).current;
  const o = useRef(new Animated.Value(0)).current;
  const { c } = useTheme();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(x, { toValue: 0, duration: 240, useNativeDriver: true }),
      Animated.timing(o, { toValue: 1, duration: 240, useNativeDriver: true }),
    ]).start();
  }, [x, o]);

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: c.bg, opacity: o, transform: [{ translateX: x }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function RootNavigator() {
  const { tab, stack } = useNav();
  const { c } = useTheme();
  const [sheet, setSheet] = useState(false);

  // Check if current active top screen is Auth or Onboarding
  const isAuthOrOnboarding = stack.some(
    (e) => e.name === "Auth" || e.name === "Onboarding"
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flex: 1 }}>
        {tab === "Home" && <HomeScreen />}
        {tab === "Discover" && <DiscoverScreen />}
        {tab === "MyYatras" && <MyYatrasScreen />}
        {tab === "More" && <MoreScreen />}

        {stack.map((e, i) => (
          <Slide key={i}>{render(e)}</Slide>
        ))}

        {/* Prevent opening ActionSheet on auth/onboarding */}
        {!isAuthOrOnboarding && (
          <ActionSheet visible={sheet} onClose={() => setSheet(false)} />
        )}
      </View>

      {/* Hide the TabBar completely whenever a stack screen is pushed (including Auth & Onboarding) */}
      {stack.length === 0 && !isAuthOrOnboarding && (
        <TabBar onAction={() => setSheet(true)} />
      )}
    </View>
  );
}