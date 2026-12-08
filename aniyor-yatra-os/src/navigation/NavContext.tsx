import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { View, ActivityIndicator } from "react-native";
import { translate, type Key, type Lang } from "../i18n/strings";
import { storage } from "../services/storage";
import type { ItineraryStop, SelectedExperience, StopCategory } from "../services/itinerary";

export type Stage = "first" | "planning" | "live" | "post";
export type Tab = "Home" | "Discover" | "MyYatras" | "More";
export type Pillar = "Overview" | "Plan" | "People" | "Operate" | "Khata" | "More";

export type RouteMap = {
  Home: undefined;
  Auth: undefined;
  Onboarding: undefined;
  PolicyBuilder: { yatraId: string; yatraTitle?: string };
  Places: undefined;
  ItineraryMethod: { yatraId?: string; yatraTitle?: string } | undefined;
  ExperienceSelection: { yatraId?: string; yatraTitle?: string } | undefined;
  ItineraryBuilder: { yatraId?: string; yatraTitle?: string; selectedExperiences?: SelectedExperience[] } | undefined;
  DayEditor: { yatraId?: string; dayNumber?: number } | undefined;
  AddActivity: {
    yatraId?: string;
    dayNumber?: number;
    category?: StopCategory;
    stop?: ItineraryStop;
  } | undefined;
  FinalItinerary: { yatraId?: string; yatraTitle?: string } | undefined;
  TransportPrebook: { yatraId?: string; dayNumber?: number } | undefined;
  RoomBooking: { yatraId?: string } | undefined;
  Giri: undefined;
  CreateYatra: undefined;
  JoinYatra: undefined;
  Workspace: { pillar?: Pillar; yatraId?: string } | undefined;
  Profile: undefined;
  Family: undefined;
  Documents: undefined;
  Notifications: undefined;
  Settings: undefined;
  Help: undefined;
  About: undefined;
};

export type RouteName = keyof RouteMap;
export type Entry = { name: RouteName; params?: unknown };

export type UserProfile = {
  id: string;
  phone: string;
  fullName?: string;
  age?: number;
  location?: { city?: string; state?: string };
  travelPreference?: string[];
  role: "admin" | "yatri" | "yatri-leader" | "vendor";
  isOnboarded: boolean;
};

type Ctx = {
  tab: Tab;
  setTab: (t: Tab) => void;
  stack: Entry[];
  push: <K extends RouteName>(
    name: K,
    ...params: RouteMap[K] extends undefined ? [] : [RouteMap[K]?]
  ) => void;
  replace: (name: RouteName, params?: unknown) => void;
  pop: () => void;
  resetTo: (name: RouteName, params?: unknown) => void;
  navigate: (name: string, params?: unknown) => void;
  stage: Stage;
  setStage: (s: Stage) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  user: UserProfile | null;
  setUser: (u: UserProfile | null) => void;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isOnboarded: boolean;
};

const NavCtx = createContext<Ctx | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>("Home");
  const [stack, setStack] = useState<Entry[]>([]);
  const [stage, setStage] = useState<Stage>("planning");
  const [lang, setLang] = useState<Lang>("en");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(true);

  // Bootstrap saved session on launch
  useEffect(() => {
    async function initSession() {
      try {
        const token = await storage.getItem('yatra_token');
        const storedUser = await storage.getItem('yatra_user');

        if (token && storedUser) {
          setUser(JSON.parse(storedUser));
          if (!JSON.parse(storedUser).isOnboarded) {
            setStack([{ name: "Onboarding" }]);
          } else {
            setStack([]); // Root Home Tab
          }
        } else {
          setStack([{ name: "Auth" }]);
        }
      } catch (err) {
        console.error("Session bootstrap failed:", err);
        setStack([{ name: "Auth" }]);
      } finally {
        setIsBootstrapping(false);
      }
    }
    initSession();
  }, []);

  const push = useCallback(
    (name: RouteName, params?: unknown) =>
      setStack((s) => [...s, { name, params }]),
    []
  );

  const replace = useCallback(
    (name: RouteName, params?: unknown) =>
      setStack((s) => [...s.slice(0, -1), { name, params }]),
    []
  );

  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), []);

  const resetTo = useCallback((name: RouteName, params?: unknown) => {
    setStack([{ name, params }]);
  }, []);

  const navigate = useCallback((name: string, params?: unknown) => {
    const key = name.toLowerCase();
    const tabMap: Record<string, Tab> = {
      home: "Home",
      discover: "Discover",
      myyatras: "MyYatras",
      more: "More",
    };
    const tab = tabMap[key];
    if (tab) {
      setTab(tab);
      setStack([]);
      return;
    }

    const routeMap: Record<string, RouteName> = {
      auth: "Auth",
      onboarding: "Onboarding",
      places: "Places",
      giri: "Giri",
      createyatra: "CreateYatra",
      joinyatra: "JoinYatra",
      workspace: "Workspace",
      profile: "Profile",
      family: "Family",
      documents: "Documents",
      notifications: "Notifications",
      settings: "Settings",
      help: "Help",
      about: "About",
    };

    const route = routeMap[key];
    if (!route) return;

    if (route === "Auth" || route === "Onboarding") {
      setStack([{ name: route, params }]);
      return;
    }

    setStack((s) => [...s, { name: route, params }]);
  }, []);

  const logout = useCallback(async () => {
    await storage.removeItem('yatra_token');
    await storage.removeItem('yatra_user');
    setUser(null);
    setStack([{ name: "Auth" }]);
    setTab("Home");
  }, []);

  const t = useCallback((k: Key) => translate(lang, k), [lang]);

  const value = useMemo(
    () => ({
      tab,
      setTab,
      stack,
      push: push as Ctx["push"],
      replace,
      pop,
      resetTo,
      navigate,
      stage,
      setStage,
      lang,
      setLang,
      t,
      user,
      setUser,
      logout,
      isAuthenticated: !!user,
      isOnboarded: !!user?.isOnboarded,
    }),
    [tab, stack, push, replace, pop, resetTo, navigate, stage, lang, t, user, logout]
  );

  if (isBootstrapping) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#FF6F00" />
      </View>
    );
  }

  return <NavCtx.Provider value={value}>{children}</NavCtx.Provider>;
}

export function useNav() {
  const v = useContext(NavCtx);
  if (!v) throw new Error("useNav must be used inside NavProvider");
  return v;
}