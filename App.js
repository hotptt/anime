import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import HomeScreen from "./screens/HomeScreen";
import AnimeListScreen from "./screens/AnimeListScreen";
import CompletedListScreen from "./screens/CompletedListScreen";
import WatchedListScreen from "./screens/WatchedListScreen";

const Tab = createBottomTabNavigator();

const STORAGE_KEYS = {
  toWatch: "toWatch",
  watched: "watched",
};

function todayCompletedDate() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}.${mm}.${dd}`;
}

export default function App() {
  const [toWatch, setToWatch] = useState([]);
  const [watched, setWatched] = useState([]);

  // -------------------------
  // Load
  // -------------------------
  useEffect(() => {
    (async () => {
      try {
        const [t, w] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.toWatch),
          AsyncStorage.getItem(STORAGE_KEYS.watched),
        ]);
        setToWatch(t ? JSON.parse(t) : []);
        setWatched(w ? JSON.parse(w) : []);
      } catch (e) {
        console.log("AsyncStorage load error:", e);
      }
    })();
  }, []);

  // -------------------------
  // Save
  // -------------------------
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.toWatch, JSON.stringify(toWatch)),
          AsyncStorage.setItem(STORAGE_KEYS.watched, JSON.stringify(watched)),
        ]);
      } catch (e) {
        console.log("AsyncStorage save error:", e);
      }
    })();
  }, [toWatch, watched]);

  // -------------------------
  // Add
  // -------------------------
  const addAnime = useCallback((payload) => {
    const title = String(payload?.title ?? "").trim();
    if (!title) return;

    const item = {
      id: Date.now(),
      title,
      day: payload?.isCompleted ? null : (payload?.day ?? "월요일"),
      isCompleted: !!payload?.isCompleted,
      currentEpisode: Number(payload?.currentEpisode ?? 0),
      totalEpisode: Number(payload?.totalEpisode ?? 0),
      imageUrl: payload?.imageUrl ?? null,
    };

    setToWatch((prev) => [...prev, item]);
  }, []);

  // -------------------------
  // Update
  // -------------------------
  const updateAnime = useCallback((id, updates) => {
    setToWatch((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));

      // Auto-move to watched if finished watching
      const moved = [];
      const kept = [];

      for (const a of next) {
        const total = Number(a.totalEpisode || 0);
        const curr = Number(a.currentEpisode || 0);
        const doneWatching = total > 0 && curr >= total;

        if (doneWatching) {
          moved.push({ ...a, completedDate: todayCompletedDate() });
        } else {
          kept.push(a);
        }
      }

      if (moved.length) {
        setWatched((wprev) => [...wprev, ...moved]);
      }

      return kept;
    });
  }, []);

  // -------------------------
  // Delete
  // -------------------------
  const deleteFromToWatch = useCallback((id) => {
    setToWatch((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const deleteFromWatched = useCallback((id) => {
    setWatched((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // -------------------------
  // Restore from watched to completed
  // -------------------------
  const restoreFromWatched = useCallback((anime) => {
    // 완결작으로 복원
    const restored = {
      ...anime,
      isCompleted: true,
      day: null,
      currentEpisode: 0, // 초기화
    };
    delete restored.completedDate; // 완료일 제거
    
    setToWatch((prev) => [...prev, restored]);
    setWatched((prev) => prev.filter((a) => a.id !== anime.id));
  }, []);

  // -------------------------
  // Derived lists for tabs
  // -------------------------
  const airingList = useMemo(
    () => toWatch.filter((a) => !a.isCompleted),
    [toWatch]
  );
  const completedSeriesList = useMemo(
    () => toWatch.filter((a) => a.isCompleted),
    [toWatch]
  );

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerTitleAlign: "center",
          tabBarIcon: ({ color, size }) => {
            const map = {
              홈: "home",
              목록: "list",
              완결: "flag",
              본애니: "checkmark-done",
            };
            return <Ionicons name={map[route.name]} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="홈">
          {() => (
            <HomeScreen
              toWatch={airingList}
              updateAnime={updateAnime}
              deleteAnime={deleteFromToWatch}
            />
          )}
        </Tab.Screen>

        <Tab.Screen name="목록">
          {() => (
            <AnimeListScreen
              toWatch={airingList}
              addAnime={addAnime}
              updateAnime={updateAnime}
              deleteAnime={deleteFromToWatch}
              noteForCompleted="완결로 추가하면 '완결' 탭으로 들어갑니다."
            />
          )}
        </Tab.Screen>

        <Tab.Screen name="완결">
          {() => (
            <CompletedListScreen
              completed={completedSeriesList}
              addAnime={addAnime}
              updateAnime={updateAnime}
              deleteAnime={deleteFromToWatch}
            />
          )}
        </Tab.Screen>

        <Tab.Screen name="본애니">
          {() => (
            <WatchedListScreen
              watched={watched}
              deleteAnime={deleteFromWatched}
              restoreAnime={restoreFromWatched}
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}