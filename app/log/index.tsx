//app/log/index.tsx
//History screen: lists saved sessions nevest -> oldest.

import React from "react";                                   // React primitives
import { View, Text, FlatList, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage"; // local storage

type PumpSession = {
  id: string;                                               // unique id (we use Date.now())
  startedAt: number;                                        // epoch ms when the session started
  durationMs: number;                                       // stopwatch duration in ms
  ounces: number;                                           // milk pumped
  side: "Left" | "Right" | "Both";                          // which side(s)
};

const SESSIONS_KEY = "@pump_pal:sessions";                  // same key as in Home screen

export default function History() {
  const [data, setData] = React.useState<PumpSession[]>([]); // holds loaded sessions

  React.useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(SESSIONS_KEY); // fetch from storage
      setData(raw ? JSON.parse(raw) : []);          // parse or default to []
    })();
  },[]);
  

    const fmtTime = (ms: number) => new Date(ms).toLocaleString(); // human date/time

    const fmtDur = (ms: number) => 
      '${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s'; // human duration
    
  return (
    <View style={{ flex: 1, padding: 16 }}>
      {data.length === 0 ? (                           // no sessions yet
        <Text> No sessions yet. Save one from the timer screen.</Text>
      ) : (
        <FlatList
          data={data}                                  // array of PumpSession
          keyExtractor={(it) => it.id}              // unique key for each item
          ItemSeparatorComponent={() => (      // separator between items
            <View style={{ height: 1, backgroundColor: "#ddd", borderRadius: 10, padding: 12 }} />
          )}
          renderItem={({ item }) => (                  // how to render each item
            <View style={{ borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12 }}>
              <Text style={{ fontWeight: "600" }}>{item.side} • {item.ounces} oz</Text>
              <Text>{fmtDur(item.durationMs)}</Text>
              <Text style={{ color: "#666" }}>{fmtTime(item.startedAt)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}