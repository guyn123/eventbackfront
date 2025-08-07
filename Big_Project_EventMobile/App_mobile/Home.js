import React, { useState, useCallback } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  Modal,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import axios from "axios";
import API_BASE from "./src/api";
import Draggable from 'react-native-draggable';
import { KeyboardAvoidingView, Platform, TextInput } from 'react-native';
// MAIN COMPONENT
export default function HomeS({ isLoggedIn, username }) {
  const navigation = useNavigation();
  const screenWidth = Dimensions.get("window").width;

  // State quản lý ảnh modal, modal hiển thị, từ khóa tìm kiếm, sự kiện nổi bật, trạng thái loading
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(false);
//-------------------
// gửi yêu cầu (POST) để lấy phản hồi từ chatbot.
const API_URL = "https://quanhhth492005.app.n8n.cloud/webhook/ef8fac46-1be8-4bae-b59d-768bb490aa7b";

const [showChat, setShowChat] = useState(false);
const [chatInput, setChatInput] = useState("");
const [chatMessages, setChatMessages] = useState([]);
const [conversationId, setConversationId] = useState(Date.now().toString());

const { height } = Dimensions.get("window");

const sendChatMessage = async () => {
  if (!chatInput.trim()) return;

  const newMessages = [...chatMessages, { text: chatInput, sender: "user", time: new Date().toLocaleTimeString() }];
  setChatMessages(newMessages);
  setChatInput("");
// Gửi tin nhắn đến API và nhận phản hồi
  try {
    const response = await axios.post(API_URL, {
      message: chatInput,
      conversation_id: conversationId,
      userId: "d84e7124-ae3c-4846-aa7f-d4f766622bca",
    });

    const reply = response.data?.[0]?.output || "Không có phản hồi từ trợ lý.";
    setChatMessages([...newMessages, { text: reply, sender: "bot", time: new Date().toLocaleTimeString() }]);
  } catch (err) {
    setChatMessages([...newMessages, { text: "Lỗi kết nối trợ lý.", sender: "bot", time: new Date().toLocaleTimeString() }]);
  }
};

//--------------------
  //  Hàm lấy danh sách sự kiện và chọn ngẫu nhiên 3 sự kiện để hiển thị
  const fetchFeaturedEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/sukien/get/all`, {
        params: { page: 0, size: 10 },
      });
      const events = response.data.content || [];
      // Xáo trộn và chọn 3 sự kiện đầu
      const shuffled = events.sort(() => 0.5 - Math.random());
      const selectedEvents = shuffled.slice(0, Math.min(3, events.length));
      setFeaturedEvents(selectedEvents);
      console.log(
        "Featured events:",
        selectedEvents.map((e) => e.maSuKien)
      );
    } catch (error) {
      console.error(
        "Lỗi khi lấy sự kiện:",
        error.response?.data || error.message
      );
      Alert.alert("Lỗi", "Không thể tải sự kiện nổi bật.");
      setFeaturedEvents([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  // Lấy sự kiện mỗi lần màn hình được focus
  useFocusEffect(
    useCallback(() => {
      fetchFeaturedEvents();
    }, [fetchFeaturedEvents])
  );

  // Hàm xử lý khi tìm kiếm (dẫn đến trang Event với từ khóa)
  const handleSearch = () => {
    navigation.navigate("Event", { keyword: searchKeyword });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        {/* Phần Slider ảnh banner chính */}
        <ScrollView horizontal pagingEnabled style={styles.slider}>
          <Image
            source={require("./assets/img/nghien-cuu-khoa-hoc-sinh-vien-truong-dai-hoc-cmc-19.jpg")}
            style={styles.sliderImage}
          />
        </ScrollView>

        {/*  Phần Giới thiệu các điểm nổi bật */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tại sao chọn chúng tôi?</Text>
          <View style={styles.featuresContainer}>
            <FeatureItem
              image={require("./assets/img/banners/su_kien_phong_phu.png")}
              title="SỰ KIỆN ĐA DẠNG"
              desc="Tổ chức nhiều loại sự kiện như hội thảo, workshop, triển lãm..."
            />
            <FeatureItem
              image={require("./assets/img/banners/service-promo-7.png")}
              title="ĐĂNG KÝ AN TOÀN"
              desc="Đăng ký sự kiện bảo mật, xác nhận nhanh qua email hoặc SMS."
            />
            <FeatureItem
              image={require("./assets/img/banners/thoi_gian_linh_hoat.png")}
              title="THỜI GIAN LINH HOẠT"
              desc="Lịch trình linh hoạt, phù hợp khung giờ của người tham gia."
            />
            <FeatureItem
              image={require("./assets/img/banners/service-promo-4.png")}
              title="QUÀ TẶNG HẤP DẪN"
              desc="Tặng voucher, tài liệu chuyên môn và quà lưu niệm."
            />
          </View>
        </View>

        {/* Phần Giới thiệu các diễn giả nổi bật*/}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MỘT SỐ DIỄN GIẢ ĐÁNG CHÚ Ý</Text>
          <ScrollView horizontal>
            <SpeakerCard
              image={require("./assets/img/timcook.jpg")}
              name="Tim Cook"
              title="CEO của Apple"
            />
            <SpeakerCard
              image={require("./assets/img/USAFA_Hosts_Elon_Musk.jpg")}
              name="Elon Musk"
              title="CEO Tesla & SpaceX"
            />
            <SpeakerCard
              image={require("./assets/img/putin.jpg")}
              name="Putin"
              title="Tổng thống Nga"
            />
            <SpeakerCard
              image={require("./assets/img/MTP.jpg")}
              name="Sơn Tùng M-TP"
              title="Ca sĩ & Nhà sáng tạo"
            />
          </ScrollView>
        </View>

        {/* Phần Sự kiện nổi bật (lấy từ API)  */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sự kiện nổi bật</Text>
          {loading ? (
            <Text style={styles.loadingText}>Đang tải sự kiện...</Text>
          ) : featuredEvents.length === 0 ? (
            <Text style={styles.loadingText}>
              Không có sự kiện nào để hiển thị.
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              {featuredEvents.map((event) => {
                const now = new Date();
                const start = new Date(event.ngayBatDau);
                const end = new Date(event.ngayKetThuc);
                const isEnded = now > end;
                const isHappening = now >= start && now <= end;

                return (
                  <View key={event.maSuKien} style={styles.eventCard}>
                    {/* Ảnh sự kiện, bấm mở modal ảnh lớn */}
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedImage({
                          uri: `${API_BASE}/sukien/get/img/${event.anhSuKien}`,
                        });
                        setModalVisible(true);
                      }}
                    >
                      <Image
                        source={{
                          uri: `${API_BASE}/sukien/get/img/${event.anhSuKien}`,
                        }}
                        style={styles.eventImage}
                      />
                    </TouchableOpacity>

                    {/* Thông tin sự kiện */}
                    <Text style={styles.eventTitle}>{event.tenSuKien}</Text>
                    <Text style={styles.eventTime}>
                      🕒 Thời gian bắt đầu:{" "}
                      {new Date(event.ngayBatDau).toLocaleString("vi-VN")}
                    </Text>
                    <Text style={styles.eventTime}>
                      🕒 Thời gian kết thúc:{" "}
                      {new Date(event.ngayKetThuc).toLocaleString("vi-VN")}
                    </Text>
                    <Text style={styles.eventLocation}>
                      📍 Địa điểm tổ chức: {event.diaDiem}
                    </Text>
                    <Text style={styles.eventFee}>
                      💵 Phí tham dự:{" "}
                      {parseInt(event.phiThamGia).toLocaleString()}₫
                    </Text>

                    {/* Nút Chi tiết và Đăng ký */}
                    <View style={styles.eventBtnContainer}>
                      <TouchableOpacity
                        style={[styles.btn, styles.btnDetail]}
                        onPress={() =>
                          navigation.navigate("EventDetail", {
                            id: event.maSuKien,
                          })
                        }
                      >
                        <Text style={styles.btnText}>Chi tiết</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.btn, styles.btnRegister]}
                        onPress={() => {
                          if (!isLoggedIn) {
                            Alert.alert(
                              "Thông báo",
                              "Bạn cần đăng nhập để đăng ký sự kiện!"
                            );
                          } else if (isEnded) {
                            Alert.alert(
                              "Không thể đăng ký",
                              "Sự kiện đã kết thúc."
                            );
                          } else if (isHappening) {
                            Alert.alert(
                              "Không thể đăng ký",
                              "Sự kiện đang diễn ra."
                            );
                          } else if (
                            event.trangThaiSuKien === "Hết chỗ" ||
                            event.trangThaiSuKien === "Hết hạn đăng ký"
                          ) {
                            Alert.alert(
                              "Không thể đăng ký",
                              `Sự kiện ${event.trangThaiSuKien.toLowerCase()}!`
                            );
                          } else {
                            navigation.navigate("DKEvent", {
                              id: event.maSuKien,
                            });
                          }
                        }}
                      >
                        <Text style={styles.btnText}>Đăng ký</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Phần Câu hỏi thường gặp FAQ*/}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
          <FaqItem
            question="Tôi có thể hủy đăng ký sự kiện không?"
            answer="Bạn nên kiểm tra chính sách hủy đăng ký của sự kiện."
          />
          <FaqItem
            question="Sự kiện có yêu cầu đăng ký trước không?"
            answer="Các sự kiện sẽ yêu cầu đăng ký trước."
          />
          <FaqItem
            question="Tôi có được chứng nhận sự kiện không?"
            answer="Một số sự kiện sẽ cấp chứng nhận tham dự."
          />
          <FaqItem
            question="Tham dự sự kiện có mất phí không?"
            answer="Tùy vào loại sự kiện do chương trình."
          />
        </View>
      </ScrollView>

      {/* MODAL phóng ảnh sự kiện */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <Image
            source={selectedImage}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </Modal>
{/* Nút Chatbot nổi 💬 */}
<Draggable
  x={300}
  y={600}
  renderColor="#67797eff"
  renderSize={60}
  renderText="💬"
  isCircle={true}
  onShortPressRelease={() => setShowChat(!showChat)}
  onDrag={() => {}}
  onPressOut={() => {}}
  onRelease={() => {}}
/>

{/* Khung Chat cố định nửa dưới màn hình */}
{showChat && (
  <KeyboardAvoidingView
    behavior={Platform.OS === "ios" ? "padding" : "height"}
    style={styles.chatbotContainer}
    keyboardVerticalOffset={Platform.OS === "ios" ? 4 : 10}
  >
    {/* Nút đóng ❌ */}
    <TouchableOpacity
      style={styles.chatbotCloseButton}
      onPress={() => setShowChat(false)}
    >
      <Text style={{ fontSize: 18, color: "#888" }}>❌</Text>
    </TouchableOpacity>

    <ScrollView style={styles.chatbotScroll}>
      {chatMessages.map((msg, idx) => (
        <View
          key={idx}
          style={[
            styles.chatbotMessage,
            msg.sender === "user"
              ? styles.chatbotMessageUser
              : styles.chatbotMessageBot,
          ]}
        >
          <Text>{msg.text}</Text>
          <Text style={styles.chatbotTime}>{msg.time}</Text>
        </View>
      ))}
    </ScrollView>

    <View style={styles.chatbotInputContainer}>
      <TextInput
        style={styles.chatbotInput}
        placeholder="Nhập nội dung..."
        value={chatInput}
        onChangeText={setChatInput}
        onSubmitEditing={sendChatMessage}
      />
      <TouchableOpacity
        onPress={sendChatMessage}
        style={styles.chatbotSendButton}
      >
        <Text style={styles.chatbotSendButtonText}>Gửi</Text>
      </TouchableOpacity>
    </View>
  </KeyboardAvoidingView>
)}



    </SafeAreaView>
  );
}

// === COMPONENT con
const FeatureItem = ({ image, title, desc }) => (
  <View style={styles.featureItem}>
    <Image source={image} style={styles.featureIcon} />
    <Text style={styles.featureTitle}>{title}</Text>
    <Text style={styles.featureDesc}>{desc}</Text>
  </View>
);

// === COMPONENT con
const SpeakerCard = ({ image, name, title }) => (
  <View style={styles.speakerCard}>
    <Image source={image} style={styles.speakerImage} />
    <Text style={styles.speakerName}>{name}</Text>
    <Text style={styles.speakerTitle}>{title}</Text>
  </View>
);

// === COMPONENT con
const FaqItem = ({ question, answer }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.faqItem}>
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        style={styles.faqQuestion}
      >
        <Text style={styles.faqQuestionText}>❓ {question}</Text>
      </TouchableOpacity>
      {expanded && (
        <View style={styles.faqAnswer}>
          <Text style={styles.faqAnswerText}>{answer}</Text>
        </View>
      )}
    </View>
  );
};

// === STYLEs:
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#e0f7fa" },

  // Slider ảnh banner chính
  slider: { height: 200, backgroundColor: "#e0f7fa" },
  sliderImage: { width: 450, height: 200, resizeMode: "cover" },

  // Các phần nội dung
  section: { padding: 16 },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },

  // Container các tính năng nổi bật
  featuresContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  // Từng item tính năng
  featureItem: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  featureIcon: {
    width: 80,
    height: 80,
    marginBottom: 8,
    resizeMode: "contain",
  },
  featureTitle: {
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
    color: "#2c3e50",
    marginBottom: 4,
  },
  featureDesc: { fontSize: 14, textAlign: "center" },

  // Thẻ diễn giả
  speakerCard: { width: 160, alignItems: "center", marginRight: 16 },
  speakerImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 8 },
  speakerName: { fontWeight: "bold", fontSize: 16 },
  speakerTitle: { fontSize: 14, color: "#777" },

  // FAQ
  faqItem: {
    marginBottom: 12,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#f4f4f4",
  },
  faqQuestion: { backgroundColor: "#cde1f9", padding: 12 },
  faqQuestionText: { fontSize: 15, fontWeight: "bold" },
  faqAnswer: {
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ccc",
  },
  faqAnswerText: { fontSize: 14, color: "#333" },

  // Modal ảnh phóng to
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: "90%",
    height: "70%",
  },

  // Text loading
  loadingText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#555",
  },

  // Card sự kiện nổi bật
  eventCard: {
    width: Dimensions.get("window").width * 0.9,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginRight: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  eventImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
  },

  eventTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 8,
  },

  eventTime: {
    fontSize: 14,
    color: "#555",
    marginTop: 8,
  },

  eventLocation: {
    fontSize: 14,
    color: "#555",
    marginTop: 4,
  },

  eventFee: {
    marginTop: 4,
    fontWeight: "bold",
    color: "#e91e63",
  },

  eventBtnContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  btn: {
    padding: 10,
    borderRadius: 6,
    flex: 1,
  },

  btnDetail: {
    backgroundColor: "#007bff",
    marginRight: 8,
  },

  btnRegister: {
    backgroundColor: "#28a745",
  },

  btnText: {
    color: "#fff",
    textAlign: "center",
  },
    // ===== Chatbot Styles =====
  chatbotContainer: {
      position: "absolute",
  left: 0,
  bottom: 0,
  width: "100%",
  height: Dimensions.get("window").height / 2, // Nửa màn hình
  backgroundColor: "#fff",
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
  padding: 10,
  shadowColor: "#000",
  shadowOpacity: 0.2,
  shadowOffset: { width: 0, height: -3 },
  shadowRadius: 6,
  elevation: 10,
  zIndex: 999,
  },
  chatbotCloseButton: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 10,
    padding: 4,
  },
  chatbotScroll: {
  flex: 1,
  marginTop: 30,
  },
  chatbotMessage: {
    padding: 8,
    borderRadius: 8,
    marginVertical: 4,
    maxWidth: "80%",
  },
  chatbotMessageUser: {
    alignSelf: "flex-end",
    backgroundColor: "#d1e2e7ff",
  },
  chatbotMessageBot: {
    alignSelf: "flex-start",
    backgroundColor: "#f8d7da",
  },
  chatbotTime: {
    fontSize: 10,
    color: "#555",
    textAlign: "right",
  },
  chatbotInputContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  chatbotInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  chatbotSendButton: {
    marginLeft: 8,
    backgroundColor: "#87b0ddff",
    padding: 10,
    borderRadius: 8,
  },
  chatbotSendButtonText: {
    color: "#fff",
  },

});