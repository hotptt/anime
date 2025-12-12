import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  Image,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const COLORS = ["#d97706", "#f59e0b", "#fbbf24"];

export default function WatchedListScreen({ watched, deleteAnime, restoreAnime }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);

  const open = (item) => { setSelected(item); setModalVisible(true); };
  const close = () => { setModalVisible(false); setSelected(null); };

  const handleDelete = () => {
    if (!selected) return;
    deleteAnime(selected.id);
    close();
  };

  const handleRestore = () => {
    if (!selected) return;
    // 완결작으로 복원
    restoreAnime(selected);
    close();
  };

  const renderItem = ({ item }) => {
    const hasImage = item.imageUrl && String(item.imageUrl).trim().length > 0;

    return (
      <TouchableOpacity onPress={() => open(item)} activeOpacity={0.85} style={styles.cardWrapper}>
        <View style={styles.card}>
          {hasImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
              <View style={styles.imageOverlay} />
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.completedDate || "완료"}</Text>
              </View>
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeText}>{item.currentEpisode || 0}/{item.totalEpisode || 0}</Text>
              </View>
            </View>
          ) : (
            <LinearGradient colors={COLORS} style={styles.cardGradient}>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.completedDate || "완료"}</Text>
              </View>
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeText}>{item.currentEpisode || 0}/{item.totalEpisode || 0}</Text>
              </View>
            </LinearGradient>
          )}
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
      </TouchableOpacity>
    );
  };

  const ListHeader = () => (
    <Text style={styles.sectionTitle}>본 애니</Text>
  );

  return (
    <View style={styles.container}>
      {watched.length === 0 ? (
        <View>
          <ListHeader />
          <Text style={styles.empty}>본 애니가 없습니다.</Text>
        </View>
      ) : (
        <FlatList
          data={watched}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={close}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={close}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>

          <View style={styles.modalContent}>
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selected?.title}</Text>
                <TouchableOpacity onPress={close}>
                  <Text style={styles.closeBtn}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.meta}>완료일: {selected?.completedDate || "-"}</Text>
              <Text style={styles.meta}>화수: {selected?.currentEpisode || 0} / {selected?.totalEpisode || 0}</Text>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.btnRestore} onPress={handleRestore}>
                  <Text style={styles.btnText}>되돌리기</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnDelete} onPress={handleDelete}>
                  <Text style={styles.btnText}>삭제</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  sectionTitle: { fontSize: 18, fontWeight: "900", marginBottom: 12, marginTop: 8, color:"#111827" },
  empty: { color: "#999", marginTop: 8, textAlign: "center" },

  row: { justifyContent: "space-between", marginBottom: 16 },
  cardWrapper: { width: "48%" },

  card: { width: "100%", aspectRatio: 3 / 4, borderRadius: 12, overflow: "hidden", elevation: 4, shadowColor: "#000", shadowOpacity: 0.15, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, marginBottom: 8 },
  cardGradient: { flex: 1, padding: 12, justifyContent: "space-between", alignItems: "center" },

  imageContainer: { flex: 1, width: "100%" },
  cardImage: { width: "100%", height: "100%" },
  imageOverlay: { position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.25)" },

  statusBadge: { position: "absolute", top: 12, alignSelf: "center", backgroundColor: "rgba(0,0,0,0.6)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statusText: { color: "#fff", fontSize: 12, fontWeight: "900" },

  episodeBadge: { position: "absolute", bottom: 12, alignSelf: "center", backgroundColor: "rgba(0,0,0,0.6)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  episodeText: { color: "#fff", fontSize: 13, fontWeight: "900" },

  cardTitle: { color: "#111827", fontSize: 13, fontWeight: "900", textAlign: "center", paddingHorizontal: 4 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  modalContent: { 
    backgroundColor: "#fff", 
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20, 
    padding: 18, 
    maxHeight: "60%",
    width: "100%",
    elevation: 5,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: "900", flex: 1 },
  closeBtn: { fontSize: 22, color: "#666", paddingLeft: 12 },
  meta: { color:"#374151", fontWeight:"700", marginBottom: 6 },

  modalActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  btnRestore: { flex: 1, backgroundColor:"#3b82f6", paddingVertical: 14, borderRadius: 12, alignItems:"center" },
  btnDelete: { flex: 1, backgroundColor:"#ef4444", paddingVertical: 14, borderRadius: 12, alignItems:"center" },
  btnText: { color:"#fff", fontWeight:"900" },
});
