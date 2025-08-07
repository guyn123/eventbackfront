//  IMPORT CÁC THƯ VIỆN CẦN THIẾT
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Linking,
  Alert,
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import MapView, { Marker } from "react-native-maps";
import axios from "axios";
import API_BASE from "./src/api";

//  COMPONENT CHÍNH
export default function ContactCC() {
  //  STATE FORM LIÊN HỆ
  const [tenKhachHang, setTenKhachHang] = useState("");
  const [email, setEmail] = useState("");
  const [noiDungTraLoi, setNoiDungTraLoi] = useState("");

  //  HÀM KIỂM TRA ĐỊNH DẠNG EMAIL
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // XỬ LÝ GỬI LIÊN HỆ
  const handleSend = async () => {
    if (!tenKhachHang.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên khách hàng.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập email.");
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert("Lỗi", "Vui lòng nhập email hợp lệ.");
      return;
    }
    if (!noiDungTraLoi.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung cần hỗ trợ.");
      return;
    }

    try {
      const response = await axios.post(`${API_BASE}/ticket/create`, {
        tenKhachHang,
        email,
        noiDung: noiDungTraLoi,
      });
      Alert.alert("Thành công", "Bạn đã gửi yêu cầu thành công");
      setTenKhachHang("");
      setEmail("");
      setNoiDungTraLoi("");
    } catch (error) {
      const errorMessage = "Không thể gửi yêu cầu. Vui lòng thử lại sau.";
      Alert.alert("Lỗi", errorMessage);
      console.error("Lỗi gửi ticket:", error);
    }
  };

  //  RESET FORM
  const handleReset = () => {
    setTenKhachHang("");
    setEmail("");
    setNoiDungTraLoi("");
  };

  //  GIAO DIỆN CHÍNH
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* === KHỐI THÔNG TIN LIÊN HỆ (Địa chỉ, điện thoại, email, website) === */}
        <View style={styles.contactInfo}>
          <InfoItem
            icon="map-marker-alt"
            label="ĐỊA CHỈ"
            value="T03 CMC, Nam Đồng, Đống Đa, Hà Nội"
          />
          <InfoItem
            icon="phone"
            label="ĐIỆN THOẠI"
            value="082 8061 555"
            onPress={() => Linking.openURL("tel:0828061555")}
          />
          <InfoItem
            icon="envelope"
            label="EMAIL"
            value="sukien@gmail.com"
            onPress={() => Linking.openURL("mailto:sukien@gmail.com")}
          />
          <InfoItem
            icon="globe"
            label="WEBSITE"
            value="event.com"
            onPress={() => Linking.openURL("https://event.com")}
          />
        </View>

        {/* FORM LIÊN HỆ GỬI THÔNG TIN HỖ TRỢ  */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>GỬI THÔNG TIN LIÊN HỆ HỖ TRỢ</Text>

          {/* Input: Tên khách hàng */}
          <InputField
            icon="user"
            placeholder="Tên khách hàng (*)"
            value={tenKhachHang}
            onChangeText={setTenKhachHang}
          />

          {/* Input: Email */}
          <InputField
            icon="envelope"
            placeholder="Email liên hệ (*)"
            value={email}
            onChangeText={setEmail}
          />

          {/* Input: Nội dung */}
          <InputField
            icon="comment-alt"
            placeholder="Nội dung cần hỗ trợ (*)"
            value={noiDungTraLoi}
            onChangeText={setNoiDungTraLoi}
            multiline={true}
          />

          {/* Ghi chú các trường bắt buộc */}
          <Text style={styles.note}>
            (*): là các trường bắt buộc. Vui lòng điền đầy đủ.
          </Text>

          {/* Hàng nút gửi và xóa */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.submitBtn} onPress={handleSend}>
              <Text style={styles.buttonText}>GỬI LIÊN HỆ</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.buttonText}>XÓA NỘI DUNG</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* === KHỐI BẢN ĐỒ GOOGLE MAPS === */}
        <View style={styles.mapContainer}>
          <Text style={styles.mapTitle}>TRUNG TÂM SỰ KIỆN CMC</Text>
          <Text style={styles.mapAddress}>
            T03 CMC, Nam Đồng, Đống Đa, Hà Nội
          </Text>

          {/* Bản đồ với tọa độ Marker */}
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: 21.017346,
              longitude: 105.829918,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005,
            }}
          >
            <Marker
              coordinate={{ latitude: 21.017346, longitude: 105.829918 }}
              title="Trung Tâm Sự Kiện N3"
              description="372B Xã Đàn, Đống Đa, Hà Nội"
            />
          </MapView>

          {/* Link mở bản đồ lớn */}
          <Text
            style={styles.mapLink}
            onPress={() =>
              Linking.openURL(
                "https://www.google.com/maps?q=21.017346,105.829918&z=16"
              )
            }
          >
            Xem bản đồ lớn hơn →
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

//  COMPONENT PHỤ: Item Thông Tin Liên Hệ
const InfoItem = ({ icon, label, value, onPress }) => (
  <TouchableOpacity style={styles.infoItem} onPress={onPress}>
    <FontAwesome5 name={icon} size={20} style={styles.infoIcon} />
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </TouchableOpacity>
);

// COMPONENT PHỤ: Trường Nhập Liên Hệ (InputField)
const InputField = ({ icon, placeholder, value, onChangeText, multiline }) => (
  <View style={styles.inputGroup}>
    <FontAwesome5 name={icon} size={18} style={styles.inputIcon} />
    <TextInput
      style={[styles.input, multiline && styles.textArea]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      multiline={multiline}
    />
  </View>
);
//  STYLES
const styles = StyleSheet.create({
  // ==== Toàn bộ màn hình ==== //
  safeArea: {
    flex: 1,
    backgroundColor: "#e0f7fa", // nền xanh da trời nhạt
  },
  container: {
    padding: 16,
  },

  //Thông tin liên hệ
  contactInfo: {
    marginBottom: 20,
  },
  infoItem: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  infoIcon: {
    marginRight: 12,
    color: "#1c5d99",
    width: 24,
    textAlign: "center",
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#1c5d99",
  },
  infoValue: {
    color: "#333",
    fontSize: 14,
  },

  // Form liên hệ (Contact Form)
  formContainer: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  formTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 18,
    textAlign: "center",
    color: "#1c5d99",
  },

  // Input trong form
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#cce0f5",
    borderRadius: 8,
    marginBottom: 14,
    paddingHorizontal: 12,
    backgroundColor: "#f8fbff",
  },
  inputIcon: {
    marginRight: 10,
    color: "#1c5d99",
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: "#333",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },

  // Ghi chú dưới form
  note: {
    fontSize: 12,
    color: "#666",
    marginBottom: 14,
  },

  // Hàng chứa các nút gửi & xóa
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  submitBtn: {
    backgroundColor: "#1c5d99",
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  resetBtn: {
    backgroundColor: "#888",
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },

  // Bản đồ (Map Section)
  mapContainer: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 30,
  },
  mapTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
    color: "#1c5d99",
  },
  mapAddress: {
    fontSize: 14,
    color: "#333",
  },
  map: {
    width: "100%",
    height: 200,
    marginTop: 12,
    borderRadius: 8,
  },
  mapLink: {
    marginTop: 10,
    color: "#1c5d99",
    textDecorationLine: "underline",
    fontWeight: "bold",
  },
});
