// MInimal stats: sum the ounces across all sessions
// We'll add charts later

import React from "react";
import { Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type PumpSession = {
  id: string;
  startedAt: number;
  durationMS: number;
  ounces: number;
  side: "left" | "right" | "both";
};

const SESSIONS_KEY = "@pump_pal:sessions"


export default function Stats() {
  const [total, setTotal] = React.useState(0);

  React.useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(SESSIONS_KEY);
      const arr: PumpSession[] = raw ? JSON.parse(raw) : [];
      setTotal(arr.reduce((sum, s) => sum + (s.ounces || 0), 0));
    })();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "600" }}>Total pumped (all time)</Text>
      <Text style={{ fontSize: 40 }}>{total.toFixed(1)} oz</Text>
      <Text style={{ marginTop: 8, color: "#666" }}>(Daily/weekly/monthly charts coming)</Text>
    </View>
  );
}