import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const DAYS = ["월요일","화요일","수요일","목요일","금요일","토요일","일요일"];

const DAY_COLORS = {
  완결: ["#374151", "#4b5563"],
};

const Chip = React.memo(function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
});

export default function CompletedListScreen({ completed, updateAnime, deleteAnime }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [modalDay, setModalDay] = useState(DAYS[0]);
  const [modalIsCompleted, setModalIsCompleted] = useState(true);
  const [modalTotalEpisode, setModalTotalEpisode] = useState("");
  const [modalImageUrl, setModalImageUrl] = useState("");

  const openModal = (anime) => {
    setSelectedAnime(anime);
    setModalDay(anime.day || DAYS[0]);
    setModalIsCompleted(!!anime.isCompleted);
    setModalTotalEpisode(String(anime.totalEpisode || 0));
    setModalImageUrl(anime.imageUrl || "");
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedAnime(null);
  };

  const handleIncrement = () => {
    if (!selectedAnime) return;
    const next = (selectedAnime.currentEpisode || 0) + 1;
    updateAnime(selectedAnime.id, { currentEpisode: next });
    setSelectedAnime({ ...selectedAnime, currentEpisode: next });
  };

  const handleSave = () => {
    if (!selectedAnime) return;
    updateAnime(selectedAnime.id, {
      day: modalIsCompleted ? null : modalDay,
      isCompleted: modalIsCompleted,
      totalEpisode: parseInt(modalTotalEpisode, 10) || 0,
      imageUrl: modalImageUrl.trim() || null,
    });
    closeModal();
  };

  const handleDelete = () => {
    if (!selectedAnime) return;
    deleteAnime(selectedAnime.id);
    closeModal();
  };

  const renderItem = ({ item }) => {
    const colors = DAY_COLORS["완결"];
    const hasImage = item.imageUrl && String(item.imageUrl).trim().length > 0;

    return (
      <TouchableOpacity onPress={() => openModal(item)} activeOpacity={0.85} style={styles.cardWrapper}>
        <View style={styles.card}>
          {hasImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
              <View style={styles.imageOverlay} />
              <View style={styles.statusBadge}><Text style={styles.statusText}>완결</Text></View>
              <View style={styles.episodeBadge}>
                <Text style={styles.episodeText}>{item.currentEpisode || 0}/{item.totalEpisode || 0}</Text>
              </View>
            </View>
          ) : (
            <LinearGradient colors={colors} style={styles.cardGradient}>
              <View style={styles.statusBadge}><Text style={styles.statusText}>완결</Text></View>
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
    <View style={styles.header}>
      <View>
        <Text style={styles.sectionTitle}>완결작</Text>
        <Text style={styles.sub}>완결 상태로 추가한 애니 목록 (아직 다 안 본 목록)</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {completed.length === 0 ? (
        <View>
          <ListHeader />
          <Text style={styles.empty}>완결작이 없습니다.</Text>
        </View>
      ) : (
        <FlatList
          data={completed}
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
        onRequestClose={closeModal}
        statusBarTranslucent={true}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={closeModal}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>

          <View style={styles.modalContent}>
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedAnime?.title}</Text>
                <TouchableOpacity onPress={closeModal}>
                  <Text style={styles.closeBtn}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>현재 화수</Text>
                <View style={styles.episodeControl}>
                  <Text style={styles.episodeCount}>
                    {selectedAnime?.currentEpisode || 0} / {selectedAnime?.totalEpisode || 0}
                  </Text>
                  <TouchableOpacity style={styles.incrementBtn} onPress={handleIncrement}>
                    <Text style={styles.incrementText}>+1화</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>전체 화수</Text>
                <TextInput
                  style={styles.input}
                  value={modalTotalEpisode}
                  onChangeText={setModalTotalEpisode}
                  keyboardType="numeric"
                  placeholder="전체 화수"
                />
              </View>

              <View style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>방영중</Text>
                <Switch
                  value={modalIsCompleted}
                  onValueChange={setModalIsCompleted}
                  trackColor={{ false: "#3b82f6", true: "#4b5563" }}
                  thumbColor="#fff"
                />
                <Text style={styles.toggleLabel}>완결작</Text>
              </View>

              {!modalIsCompleted && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>요일</Text>
                  <View style={styles.rowWrap}>
                    {DAYS.map((d) => (
                      <Chip key={d} label={d} active={modalDay === d} onPress={() => setModalDay(d)} />
                    ))}
                  </View>
                </View>
              )}

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>포스터 URL</Text>
                <TextInput
                  style={styles.input}
                  value={modalImageUrl}
                  onChangeText={setModalImageUrl}
                  placeholder="포스터 URL (선택사항)"
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.btnSave} onPress={handleSave}>
                  <Text style={styles.btnText}>저장</Text>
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
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "900", color:"#111827" },
  sub: { fontSize: 12, color:"#6b7280", fontWeight:"700", marginTop: 4 },

  empty: { color: "#999", marginTop: 10, textAlign: "center" },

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

  chip: { borderWidth: 1, borderColor: "#c7c7c7", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: "#3b82f6", borderColor: "#3b82f6" },
  chipText: { color: "#111827", fontSize: 12, fontWeight: "800" },
  chipTextActive: { color: "#fff" },

  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  toggleLabel: { fontSize: 14, fontWeight: "900", marginHorizontal: 10, color:"#111827" },

  rowWrap: { flexDirection: "row", flexWrap: "wrap" },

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
    maxHeight: "85%",
    width: "100%",
    elevation: 5,
  },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: "900", flex: 1 },
  closeBtn: { fontSize: 22, color: "#666", paddingLeft: 12 },

  modalSection: { marginBottom: 14 },
  modalLabel: { fontSize: 14, fontWeight: "900", marginBottom: 8, color: "#111827" },

  episodeControl: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  episodeCount: { fontSize: 16, fontWeight: "900", color: "#111827" },
  incrementBtn: { backgroundColor: "#3b82f6", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  incrementText: { color: "#fff", fontWeight: "900", fontSize: 13 },

  input: { borderWidth: 1, borderColor: "#ddd", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: "#fff" },

  modalActions: { flexDirection: "row", gap: 10, marginTop: 6 },
  btnSave: { flex: 1, backgroundColor: "#10b981", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnDelete: { flex: 1, backgroundColor: "#ef4444", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 14 },
});
