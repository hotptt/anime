import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const DAY_COLORS = {
  월요일: ["#7f1d1d", "#991b1b"],
  화요일: ["#7c2d12", "#9a3412"],
  수요일: ["#713f12", "#854d0e"],
  목요일: ["#14532d", "#166534"],
  금요일: ["#1e3a8a", "#1e40af"],
  토요일: ["#312e81", "#3730a3"],
  일요일: ["#581c87", "#6b21a8"],
  완결: ["#374151", "#4b5563"],
};

const DAY_MAP = { 0:"일요일", 1:"월요일", 2:"화요일", 3:"수요일", 4:"목요일", 5:"금요일", 6:"토요일" };

export default function HomeScreen({ toWatch }) {
  const today = new Date();
  const todayDay = DAY_MAP[today.getDay()];
  const todayString = today.toLocaleDateString("ko-KR", { year:"numeric", month:"long", day:"numeric", weekday:"long" });

  const todayAnime = useMemo(() => {
    return toWatch.filter((a) => a.day === todayDay);
  }, [toWatch, todayDay]);

  const renderItem = ({ item }) => {
    const colors = DAY_COLORS[item.day] || DAY_COLORS["완결"];
    const hasImage = item.imageUrl && String(item.imageUrl).trim().length > 0;

    return (
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          {hasImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
              <View style={styles.imageOverlay} />
              <View style={styles.statusBadge}><Text style={styles.statusText}>{item.day}</Text></View>
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeText}>{item.currentEpisode || 0}/{item.totalEpisode || 0}</Text>
              </View>
            </View>
          ) : (
            <LinearGradient colors={colors} style={styles.cardGradient}>
              <View style={styles.statusBadge}><Text style={styles.statusText}>{item.day}</Text></View>
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeText}>{item.currentEpisode || 0}/{item.totalEpisode || 0}</Text>
              </View>
            </LinearGradient>
          )}
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
      </View>
    );
  };

  const ListHeader = () => (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>애니 리스트</Text>
          <Text style={styles.date}>{todayString}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{toWatch.length}</Text>
          <Text style={styles.statLabel}>방영중 전체</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{todayAnime.length}</Text>
          <Text style={styles.statLabel}>오늘 볼 애니</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>오늘의 애니 ({todayDay})</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {todayAnime.length === 0 ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <ListHeader />
          <Text style={styles.empty}>오늘 방영하는 애니가 없습니다.</Text>
        </ScrollView>
      ) : (
        <FlatList
          data={todayAnime}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom: 14, paddingVertical: 10 },
  title: { fontSize: 26, fontWeight: "900", color: "#111827" },
  date: { fontSize: 13, color: "#6b7280", marginTop: 4, fontWeight:"600" },

  stats: { flexDirection:"row", gap: 10, marginBottom: 18 },
  statCard: { flex:1, backgroundColor:"#fff", borderRadius: 14, padding: 16, alignItems:"center", elevation: 2, shadowColor:"#000", shadowOpacity:0.05, shadowOffset:{width:0,height:2}, shadowRadius:4 },
  statNum: { fontSize: 28, fontWeight:"900", color:"#3b82f6" },
  statLabel: { fontSize: 12, color:"#6b7280", fontWeight:"700", marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: "900", marginBottom: 12, color: "#111827" },
  empty: { color: "#999", textAlign: "center", marginTop: 40, fontSize: 14 },

  row: { justifyContent: "space-between", marginBottom: 16 },
  cardWrapper: { width: "48%" },
  card: { width:"100%", aspectRatio: 3/4, borderRadius: 12, overflow:"hidden", elevation: 4, shadowColor:"#000", shadowOpacity:0.15, shadowOffset:{width:0,height:4}, shadowRadius:8, marginBottom: 8 },
  cardGradient: { flex:1, padding:12, justifyContent:"space-between", alignItems:"center" },

  imageContainer: { flex:1, width:"100%" },
  cardImage: { width:"100%", height:"100%" },
  imageOverlay: { position:"absolute", inset: 0, backgroundColor:"rgba(0,0,0,0.25)" },

  statusBadge: { position:"absolute", top: 12, alignSelf:"center", backgroundColor:"rgba(0,0,0,0.6)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statusText: { color:"#fff", fontSize: 12, fontWeight:"900" },

  episodeBadge: { position:"absolute", bottom: 12, alignSelf:"center", backgroundColor:"rgba(0,0,0,0.6)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  episodeText: { color:"#fff", fontSize: 13, fontWeight:"900" },

  cardTitle: { color:"#111827", fontSize: 13, fontWeight:"800", textAlign:"center", paddingHorizontal: 4 },
});
