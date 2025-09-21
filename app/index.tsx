// Home screen: stopwatch timer, choose side, enter ounces, save to history,
// schedule a one-off local notification reminder.

import React from "react";
import { View, Text, Button, TextInput, Pressable, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Link } from "expo-router";

type PumpSession = {
  id: string;
  startedAt: number;
  durationMs: number;
  ounces: number;
  side: "Left" | "Right" | "Both";
};

const SESSIONS_KEY = "@pump_pal:sessions";

export default function Home() {
  // ---- TIMER STATE ----
  const [running, setRunning] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [side, setSide] = React.useState<"Left" | "Right" | "Both">("Both");
  const [oz, setOz] = React.useState<string>("");
  const [reminderMin, setReminderMin] = React.useState<string>("3");

  // tick every 200ms while running
  React.useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (running) {
      const start = Date.now() - elapsed;
      interval = setInterval(() => setElapsed(Date.now() - start), 200);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [running]);

  const format = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60).toString().padStart(2, "0");
    const s = (totalSec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const toggle = () => setRunning((r) => !r);
  const reset = () => {
    setRunning(false);
    setElapsed(0);
  };

  const saveSession = async () => {
    const ounces = Number(oz);
    if (Number.isNaN(ounces) || ounces <= 0) {
      Alert.alert("Please enter ounces (e.g., 3.5)");
      return;
    }

    const newSession: PumpSession = {
      id: String(Date.now()),
      startedAt: Date.now() - elapsed,
      durationMs: elapsed,
      ounces,
      side,
    };

    const existing = await AsyncStorage.getItem(SESSIONS_KEY);
    const arr: PumpSession[] = existing ? JSON.parse(existing) : [];
    arr.unshift(newSession);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(arr));

    Alert.alert("Saved!", "Session added to History.");
    setOz("");
    reset();
  };

  // ✅ FIXED: this function now closes with `};`
  const scheduleReminder = async () => {
    const mins = Number(reminderMin);
    if (Number.isNaN(mins) || mins <= 0) {
      Alert.alert("Enter minutes > 0");
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pump reminder",
        body: "Hey! It’s time to pump again 🍼",
      },
      trigger: { seconds: Math.max(1, Math.round(mins * 60)), repeats: false },
    });

    Alert.alert("Reminder set", `I'll remind you in ${mins} min.`);
  }; // ← ← ← this was missing

  return (
    <View style={{ flex: 1, padding: 16, gap: 16 }}>
      {/* nav */}
      <View style={{ flexDirection: "row", gap: 12, justifyContent: "center" }}>
        <Link href="/stats" style={{ color: "dodgerblue" }}>
          Stats
        </Link>
        <Link href="/log" style={{ color: "dodgerblue" }}>
          History
        </Link>
        <Link href="/settings" style={{ color: "dodgerblue" }}>
          Settings
        </Link>
      </View>

      {/* timer */}
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
        <Text style={{ fontSize: 48, fontWeight: "600" }}>{format(elapsed)}</Text>
        <Button title={running ? "Pause" : "Start"} onPress={toggle} />
        <Button title="Reset" onPress={reset} />
      </View>

      {/* side selector */}
      <View style={{ flexDirection: "row", gap: 8, justifyContent: "center" }}>
        {(["Left", "Right", "Both"] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => setSide(s)}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: s === side ? "dodgerblue" : "#ccc",
              backgroundColor: s === side ? "#e6f0ff" : "white",
            }}
          >
            <Text>{s}</Text>
          </Pressable>
        ))}
      </View>

      {/* ounces input */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text style={{ width: 90 }}>Ounces:</Text>
        <TextInput
          value={oz}
          onChangeText={setOz}
          keyboardType="decimal-pad"
          placeholder="e.g., 3.5"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 10,
          }}
        />
      </View>

      {/* save + reminder */}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button title="Save to History" onPress={saveSession} />
        </View>

        <View style={{ width: 120 }}>
          <TextInput
            value={reminderMin}
            onChangeText={setReminderMin}
            keyboardType="number-pad"
            placeholder="min"
            style={{
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              padding: 10,
              marginBottom: 8,
              textAlign: "center",
            }}
          />
          <Button title="Remind" onPress={scheduleReminder} />
        </View>
      </View>

      <View style={{ height: 12 }} />
    </View>
  );
}
