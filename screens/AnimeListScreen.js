import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Switch,
  ScrollView,
  Image,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const DAYS = ["월요일","화요일","수요일","목요일","금요일","토요일","일요일"];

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

const DAY_ORDER = { 월요일:1, 화요일:2, 수요일:3, 목요일:4, 금요일:5, 토요일:6, 일요일:7 };

const Chip = React.memo(function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
});

const AddSection = React.memo(function AddSection({
  title,
  isCompleted,
  selectedDay,
  totalEpisode,
  imageUrl,
  noteForCompleted,
  onTitleChange,
  onIsCompletedChange,
  onDaySelect,
  onTotalEpisodeChange,
  onImageUrlChange,
  onAdd,
}) {
  return (
    <View>
      <Text style={styles.sectionTitle}>애니 추가</Text>

      <View style={{ flexDirection:"row", justifyContent:"flex-end", alignItems:"center", marginBottom: 10 }}>
        <Text style={styles.note}>{noteForCompleted || ""}</Text>
      </View>

      <TextInput
        style={styles.input}
        value={title}
        onChangeText={onTitleChange}
        placeholder="애니 제목"
        returnKeyType="done"
        onSubmitEditing={onAdd}
      />

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>방영중</Text>
        <Switch
          value={isCompleted}
          onValueChange={onIsCompletedChange}
          trackColor={{ false: "#3b82f6", true: "#4b5563" }}
          thumbColor="#fff"
        />
        <Text style={styles.toggleLabel}>완결작</Text>
      </View>

      {!isCompleted && (
        <View style={styles.rowWrap}>
          {DAYS.map((d) => (
            <Chip key={d} label={d} active={selectedDay === d} onPress={() => onDaySelect(d)} />
          ))}
        </View>
      )}

      <TextInput
        style={styles.input}
        value={totalEpisode}
        onChangeText={onTotalEpisodeChange}
        placeholder="전체 화수"
        keyboardType="numeric"
        returnKeyType="done"
      />

      <TextInput
        style={styles.input}
        value={imageUrl}
        onChangeText={onImageUrlChange}
        placeholder="포스터 URL (선택사항)"
        returnKeyType="done"
      />

      <TouchableOpacity style={styles.btnAdd} onPress={onAdd}>
        <Text style={styles.btnAddText}>추가</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>방영중 목록</Text>
    </View>
  );
});

export default function AnimeListScreen({ toWatch, addAnime, updateAnime, deleteAnime, noteForCompleted }) {
  const [title, setTitle] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [totalEpisode, setTotalEpisode] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [modalDay, setModalDay] = useState(DAYS[0]);
  const [modalIsCompleted, setModalIsCompleted] = useState(false);
  const [modalTotalEpisode, setModalTotalEpisode] = useState("");
  const [modalImageUrl, setModalImageUrl] = useState("");

  const sorted = useMemo(() => {
    return [...toWatch].sort((a, b) => {
      return (DAY_ORDER[a.day] || 999) - (DAY_ORDER[b.day] || 999);
    });
  }, [toWatch]);

  const resetAddForm = useCallback(() => {
    setTitle("");
    setIsCompleted(false);
    setSelectedDay(DAYS[0]);
    setTotalEpisode("");
    setImageUrl("");
  }, []);

  const handleAdd = useCallback(() => {
    const trimmed = String(title || "").trim();
    if (!trimmed) return;

    addAnime({
      title: trimmed,
      isCompleted,
      day: isCompleted ? null : selectedDay,
      totalEpisode: parseInt(totalEpisode, 10) || 0,
      imageUrl: imageUrl.trim() || null,
    });
    resetAddForm();
  }, [title, isCompleted, selectedDay, totalEpisode, imageUrl, addAnime, resetAddForm]);

  const openModal = useCallback((anime) => {
    setSelectedAnime(anime);
    setModalDay(anime.day || DAYS[0]);
    setModalIsCompleted(!!anime.isCompleted);
    setModalTotalEpisode(String(anime.totalEpisode || 0));
    setModalImageUrl(anime.imageUrl || "");
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setSelectedAnime(null);
  }, []);

  const handleIncrement = useCallback(() => {
    if (!selectedAnime) return;
    const next = (selectedAnime.currentEpisode || 0) + 1;
    updateAnime(selectedAnime.id, { currentEpisode: next });
    setSelectedAnime({ ...selectedAnime, currentEpisode: next });
  }, [selectedAnime, updateAnime]);

  const handleSave = useCallback(() => {
    if (!selectedAnime) return;
    updateAnime(selectedAnime.id, {
      day: modalIsCompleted ? null : modalDay,
      isCompleted: modalIsCompleted,
      totalEpisode: parseInt(modalTotalEpisode, 10) || 0,
      imageUrl: modalImageUrl.trim() || null,
    });
    closeModal();
  }, [selectedAnime, modalDay, modalIsCompleted, modalTotalEpisode, modalImageUrl, updateAnime, closeModal]);

  const handleDelete = useCallback(() => {
    if (!selectedAnime) return;
    deleteAnime(selectedAnime.id);
    closeModal();
  }, [selectedAnime, deleteAnime, closeModal]);

  const renderItem = useCallback(({ item }) => {
    const colors = DAY_COLORS[item.day] || DAY_COLORS["완결"];
    const hasImage = item.imageUrl && String(item.imageUrl).trim().length > 0;

    return (
      <TouchableOpacity onPress={() => openModal(item)} activeOpacity={0.85} style={styles.cardWrapper}>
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
      </TouchableOpacity>
    );
  }, [openModal]);

  const listHeader = useMemo(() => (
    <AddSection
      title={title}
      isCompleted={isCompleted}
      selectedDay={selectedDay}
      totalEpisode={totalEpisode}
      imageUrl={imageUrl}
      noteForCompleted={noteForCompleted}
      onTitleChange={setTitle}
      onIsCompletedChange={setIsCompleted}
      onDaySelect={setSelectedDay}
      onTotalEpisodeChange={setTotalEpisode}
      onImageUrlChange={setImageUrl}
      onAdd={handleAdd}
    />
  ), [title, isCompleted, selectedDay, totalEpisode, imageUrl, noteForCompleted, handleAdd]);

  const listBody = (
    <FlatList
      data={sorted}
      keyExtractor={(it) => String(it.id)}
      renderItem={renderItem}
      numColumns={2}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={listHeader}
      contentContainerStyle={{ paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
    />
  );

  const emptyState = (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      {listHeader}
      <Text style={styles.empty}>등록된 방영중 애니가 없습니다.</Text>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {sorted.length === 0 ? emptyState : listBody}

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
  sectionTitle: { fontSize: 18, fontWeight: "900", marginBottom: 12, marginTop: 8, color:"#111827" },

  note: { flex:1, textAlign:"right", color:"#6b7280", fontSize: 11, fontWeight:"700", marginLeft: 10 },

  input: { borderWidth: 1, borderColor: "#ddd", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: "#fff", marginBottom: 12 },

  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  toggleLabel: { fontSize: 14, fontWeight: "900", marginHorizontal: 10, color:"#111827" },

  rowWrap: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },

  chip: { borderWidth: 1, borderColor: "#c7c7c7", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: "#3b82f6", borderColor: "#3b82f6" },
  chipText: { color: "#111827", fontSize: 12, fontWeight: "800" },
  chipTextActive: { color: "#fff" },

  btnAdd: { backgroundColor: "#10b981", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginBottom: 18 },
  btnAddText: { color: "#fff", fontWeight: "900", fontSize: 14 },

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

  modalActions: { flexDirection: "row", gap: 10, marginTop: 6 },
  btnSave: { flex: 1, backgroundColor: "#10b981", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginRight: 0 },
  btnDelete: { flex: 1, backgroundColor: "#ef4444", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginLeft: 0 },
  btnText: { color: "#fff", fontWeight: "900", fontSize: 14 },
});
