// Import các thư viện cần thiết từ React, React Native và các thư viện khác
import React, { useState, useEffect, useCallback } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import Slider from "@react-native-community/slider";
import axios from "axios";
import API_BASE from "./src/api";

// Component chính EventE
export default function EventE({ isLoggedIn, username }) {
  const navigation = useNavigation();
  const screenWidth = Dimensions.get("window").width;

  // State quản lý dữ liệu giao diện và API
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Hàm lấy danh sách danh mục sự kiện
  const fetchCategories = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/danhmucsukien/get/all`, {
        params: { page: 0, size: 100 },
      });
      const fetchedCategories = response.data.content || [];
      setCategories([
        { maDanhMuc: null, tenDanhMuc: "Tất cả" },
        ...fetchedCategories,
      ]);
    } catch (error) {
      console.error(
        "Lỗi khi lấy danh mục:",
        error.response?.data || error.message
      );
      Alert.alert("Lỗi", "Không thể tải danh mục sự kiện.");
    }
  }, [API_BASE]);

  // Hàm lấy danh sách trạng thái sự kiện
  const fetchStatuses = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/sukien/get/all`, {
        params: { page: 0, size: 100 },
      });
      const events = response.data.content || [];
      const uniqueStatuses = [
        ...new Set(events.map((event) => event.trangThaiSuKien)),
      ];
      const statusOptions = [
        { value: null, label: "Tất cả" },
        ...uniqueStatuses.map((status) => ({ value: status, label: status })),
      ];
      setStatuses(statusOptions);
      console.log("Fetched statuses:", statusOptions);
    } catch (error) {
      console.error(
        "Lỗi khi lấy trạng thái:",
        error.response?.data || error.message
      );
      Alert.alert("Lỗi", "Không thể tải danh sách trạng thái.");
      setStatuses([{ value: null, label: "Tất cả" }]);
    }
  }, [API_BASE]);

  // Hàm lấy danh sách sự kiện dựa trên các bộ lọc
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: 0,
        size: 20,
        maDanhMuc: selectedCategory || null,
        search: searchKeyword || null,
        trangThai: selectedStatus || null,
        costStart: minPrice,
        costEnd: maxPrice,
      };

      const response = await axios.get(`${API_BASE}/sukien/get/all`, {
        params,
        paramsSerializer: (params) => {
          const searchParams = new URLSearchParams();
          for (const key in params) {
            if (params[key] !== null) {
              searchParams.append(key, params[key]);
            }
          }
          return searchParams.toString();
        },
      });

      const fetchedEvents = response.data.content || [];
      console.log(
        "Fetched events:",
        fetchedEvents.map((e) => e.maSuKien)
      );
      console.log("Applied filters:", {
        selectedCategory,
        searchKeyword,
        selectedStatus,
        minPrice,
        maxPrice,
      });
      setEvents(fetchedEvents);
    } catch (error) {
      console.error(
        "Lỗi khi lấy sự kiện:",
        error.response?.data || error.message
      );
      Alert.alert("Lỗi", "Không thể tải danh sách sự kiện.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [
    API_BASE,
    selectedCategory,
    searchKeyword,
    selectedStatus,
    minPrice,
    maxPrice,
  ]);

  // useEffect khởi chạy khi component mount để tải dữ liệu danh mục và trạng thái
  useEffect(() => {
    fetchCategories();
    fetchStatuses();
  }, [fetchCategories, fetchStatuses]);

  // useEffect để tải danh sách sự kiện khi bộ lọc thay đổi
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Reset các bộ lọc khi màn hình được focus lại
  useFocusEffect(
    useCallback(() => {
      setSearchKeyword("");
      setSelectedCategory(null);
      setMinPrice(0);
      setMaxPrice(2000000);
      setSelectedStatus(null);
    }, [])
  );

  // Trả về giao diện hiển thị
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        {/* Header chứa logo, ô tìm kiếm và nút tìm */}
        <View style={styles.header}>
          <Image
            source={require("./assets/img/banners/original.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm sự kiện..."
            placeholderTextColor="#666"
            value={searchKeyword}
            onChangeText={setSearchKeyword}
            onSubmitEditing={fetchEvents}
          />
          <TouchableOpacity style={styles.searchButton} onPress={fetchEvents}>
            <Text style={styles.searchButtonText}>Tìm</Text>
          </TouchableOpacity>
        </View>

        {/* Slider ảnh */}
        <ScrollView horizontal pagingEnabled style={styles.slider}>
          <Image
            source={require("./assets/img/1-van-lang-17030396662872128757935.jpg")}
            style={styles.sliderImage}
          />
        </ScrollView>

        {/* Bộ lọc tìm kiếm */}
        <View style={styles.section}>
          {/* Lọc theo danh mục */}
          <Text style={styles.filterTitle}>Danh mục:</Text>
          <View style={styles.categoryList}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.maDanhMuc || "all"}
                style={[
                  styles.categoryButton,
                  selectedCategory === cat.maDanhMuc &&
                    styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(cat.maDanhMuc)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === cat.maDanhMuc &&
                      styles.categoryTextActive,
                  ]}
                >
                  {cat.tenDanhMuc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Lọc theo giá */}
          <Text style={styles.filterTitle}>Lọc theo giá:</Text>
          <Text>Giá tối thiểu: {minPrice.toLocaleString()}₫</Text>
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={2000000}
            step={10000}
            value={minPrice}
            onValueChange={(value) => {
              if (value <= maxPrice) setMinPrice(value);
              else
                Alert.alert(
                  "Lỗi",
                  "Giá tối thiểu không thể lớn hơn giá tối đa."
                );
            }}
          />
          <Text>Giá tối đa: {maxPrice.toLocaleString()}₫</Text>
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={2000000}
            step={10000}
            value={maxPrice}
            onValueChange={(value) => {
              if (value >= minPrice) setMaxPrice(value);
              else
                Alert.alert(
                  "Lỗi",
                  "Giá tối đa không thể nhỏ hơn giá tối thiểu."
                );
            }}
          />

          {/* Lọc theo trạng thái */}
          <Text style={styles.filterTitle}>Lọc theo trạng thái:</Text>
          <View style={styles.categoryList}>
            {statuses.map((status) => (
              <TouchableOpacity
                key={status.value || "all"}
                style={[
                  styles.categoryButton,
                  selectedStatus === status.value &&
                    styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedStatus(status.value)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedStatus === status.value &&
                      styles.categoryTextActive,
                  ]}
                >
                  {status.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Danh sách sự kiện */}
        <View style={styles.section}>
          {loading ? (
            <Text
              style={{
                textAlign: "center",
                marginTop: 20,
                fontSize: 16,
                color: "#555",
              }}
            >
              Đang tải...
            </Text>
          ) : events.length === 0 ? (
            <Text
              style={{
                textAlign: "center",
                marginTop: 20,
                fontSize: 16,
                color: "#555",
              }}
            >
              Không có sự kiện nào để hiển thị.
            </Text>
          ) : (
            <FlatList
              data={events}
              keyExtractor={(item) => item.maSuKien.toString()}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={styles.eventList}
              columnWrapperStyle={styles.columnWrapper}
              renderItem={({ item }) => {
                const now = new Date();
                const start = new Date(item.ngayBatDau);
                const end = new Date(item.ngayKetThuc);
                const isEnded = now > end;
                const isHappening = now >= start && now <= end;

                return (
                  <View style={styles.card}>
                    {/* Ảnh sự kiện */}
                    <TouchableOpacity
                      onPress={() =>
                        setSelectedImage({
                          uri: `${API_BASE}/sukien/get/img/${item.anhSuKien}`,
                        })
                      }
                    >
                      <Image
                        source={{
                          uri: `${API_BASE}/sukien/get/img/${item.anhSuKien}`,
                        }}
                        style={styles.eventImage}
                      />
                    </TouchableOpacity>

                    {/* Nội dung chi tiết sự kiện */}
                    <View style={styles.cardContent}>
                      <Text style={styles.eventTime} numberOfLines={1}>
                        🕒 {new Date(item.ngayBatDau).toLocaleString("vi-VN")}
                      </Text>
                      <Text style={styles.eventTime} numberOfLines={1}>
                        🕒 {new Date(item.ngayKetThuc).toLocaleString("vi-VN")}
                      </Text>
                      <Text style={styles.eventTitle} numberOfLines={2}>
                        {item.tenSuKien}
                      </Text>
                      <Text style={styles.eventLocation} numberOfLines={1}>
                        📍 {item.diaDiem}
                      </Text>
                      <Text style={styles.eventPrice}>
                        {parseInt(item.phiThamGia).toLocaleString()}₫
                      </Text>

                      {/* Nút điều hướng */}
                      <View style={styles.eventButtons}>
                        <TouchableOpacity
                          style={styles.detailButton}
                          onPress={() =>
                            navigation.navigate("EventDetail", {
                              id: item.maSuKien,
                            })
                          }
                        >
                          <Text style={styles.buttonText}>Chi tiết</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.registerButton}
                          onPress={() => {
                            if (!isLoggedIn) {
                              Alert.alert(
                                "Thông báo",
                                "Bạn cần đăng nhập để đăng ký!"
                              );
                            } else if (isEnded) {
                              Alert.alert(
                                "Không thể đăng ký",
                                "Sự kiện đã kết thúc!"
                              );
                            } else if (isHappening) {
                              Alert.alert(
                                "Không thể đăng ký",
                                "Sự kiện đang diễn ra!"
                              );
                            } else if (
                              item.trangThaiSuKien === "Hết chỗ" ||
                              item.trangThaiSuKien === "Hết hạn đăng ký"
                            ) {
                              Alert.alert(
                                "Không thể đăng ký",
                                `Sự kiện ${item.trangThaiSuKien.toLowerCase()}!`
                              );
                            } else {
                              navigation.navigate("DKEvent", {
                                id: item.maSuKien,
                              });
                            }
                          }}
                        >
                          <Text style={styles.buttonText}>Đăng ký</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </View>
      </ScrollView>

      {/* Modal hiển thị ảnh lớn khi nhấn vào ảnh sự kiện */}
      <Modal visible={!!selectedImage} transparent animationType="fade">
        <TouchableOpacity
          style={styles.imageModalOverlay}
          activeOpacity={1}
          onPressOut={() => setSelectedImage(null)}
        >
          <View style={styles.imageModalBox}>
            {selectedImage && (
              <Image
                source={selectedImage}
                style={styles.imageModalImage}
                resizeMode="contain"
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
// Styles cho EventE
const styles = StyleSheet.create({
  // ===== VÙNG TOÀN MÀN HÌNH =====
  safeArea: {
    flex: 1,
    backgroundColor: "#eaf4fc", // Nền xanh da trời nhạt
  },

  // ===== HEADER: LOGO + TÌM KIẾM =====
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#b3d7f2", // Header xanh sáng
  },
  logo: {
    width: 120,
    height: 50,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 42,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#a1c4db",
  },
  searchButton: {
    backgroundColor: "#007acc",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  searchButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  // ===== SLIDER ẢNH =====
  slider: {
    height: 200,
    backgroundColor: "#d0e9f7",
  },
  sliderImage: {
    width: 450,
    height: 200,
    resizeMode: "cover",
  },

  // ===== PHẦN TIÊU ĐỀ & BỘ LỌC =====
  section: {
    padding: 16,
  },
  filterTitle: {
    fontWeight: "bold",
    fontSize: 15,
    marginTop: 12,
    color: "#005b99",
  },
  categoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginVertical: 10,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#d0e5f5",
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  categoryButtonActive: {
    backgroundColor: "#007acc",
  },
  categoryText: {
    fontSize: 14,
    color: "#333",
  },
  categoryTextActive: {
    color: "#fff",
    fontWeight: "600",
  },

  // ===== DANH SÁCH SỰ KIỆN (Grid 2 cột) =====
  eventList: {
    paddingBottom: 10,
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  card: {
    width: (Dimensions.get("window").width - 50) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    marginHorizontal: 2, 
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#cce4f5",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  eventImage: {
    width: "100%",
    height: 110,
  },
  cardContent: {
    padding: 12,
    flex: 1,
    justifyContent: "space-between",
  },
  eventTime: {
    fontSize: 13,
    color: "#444",
    marginBottom: 3,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginVertical: 4,
    color: "#004b87",
    lineHeight: 18,
  },
  eventLocation: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
  },
  eventPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#e91e63",
    marginVertical: 4,
  },

  // ===== NÚT XEM CHI TIẾT + ĐĂNG KÝ =====
  eventButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    height: 40,
    alignItems: "center",
  },
  detailButton: {
    backgroundColor: "#007bff",
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
  },
  registerButton: {
    backgroundColor: "#28a745",
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
  },
  buttonText: {
    fontSize: 14,
    color: "#fff",
    textAlign: "center",
  },

  // ===== MODAL HIỂN THỊ ẢNH PHÓNG TO =====
  imageModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "center",
    alignItems: "center",
  },
  imageModalBox: {
    width: "90%",
    height: "70%",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  imageModalImage: {
    width: "100%",
    height: "100%",
  },
});
