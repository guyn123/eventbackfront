import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE from "../src/api"; // Import centralized API base URL

export default function ChangePassword({}) {
  // === State quản lý các input mật khẩu ===
  const [matKhauCu, setMatKhauCu] = useState("");
  const [matKhauMoi, setMatKhauMoi] = useState("");
  const [matKhauLai, setMatKhauLai] = useState("");
  const [token, setToken] = useState("");

  // === Hàm lấy token từ AsyncStorage (lưu trữ local) ===
  const fetchToken = useCallback(async () => {
    const storedToken = await AsyncStorage.getItem("token");
    setToken(storedToken || "");
    return storedToken;
  }, []);

  // === Hàm xử lý đổi mật khẩu ===
  const handleChangePassword = useCallback(async () => {
    // Kiểm tra nhập đủ trường
    if (!matKhauCu || !matKhauMoi || !matKhauLai) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ các trường mật khẩu.");
      return;
    }

    // Kiểm tra mật khẩu mới nhập lại có trùng khớp không
    if (matKhauMoi !== matKhauLai) {
      Alert.alert("Lỗi", "Mật khẩu mới không trùng khớp.");
      return;
    }

    // Lấy token
    const storedToken = await fetchToken();

    try {
      // Gửi yêu cầu đổi mật khẩu qua API
      const res = await axios.put(
        `${API_BASE}/taikhoan/changepassword`, // Endpoint API đổi mật khẩu
        {
          oldPassword: matKhauCu,
          newPassword: matKhauMoi,
          confirmNewPassword: matKhauLai,
        },
        {
          headers: { Cookie: `token=${storedToken}` },
          withCredentials: true,
        }
      );

      // Thông báo thành công và reset input
      Alert.alert("Thành công", "Bạn đã cập nhật thành công");
      setMatKhauCu("");
      setMatKhauMoi("");
      setMatKhauLai("");
    } catch (err) {
      // Hiện thông báo lỗi
      Alert.alert("Lỗi", "Không đổi được mật khẩu.");
    }
  }, [fetchToken, matKhauCu, matKhauMoi, matKhauLai]);

  // === Component Input tái sử dụng cho từng trường nhập mật khẩu ===
  const Input = useCallback(
    ({ label, placeholder, value, onChangeText, secureTextEntry }) => (
      <View style={styles.formGroup}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          placeholder={placeholder}
          style={styles.input}
          secureTextEntry={secureTextEntry}
          value={value}
          onChangeText={onChangeText}
        />
      </View>
    ),
    []
  );

  return (
    // === Giao diện chính phần đổi mật khẩu ===
    <View style={styles.sectionContainer}>
      <Input
        label="Mật khẩu hiện tại"
        placeholder="Nhập mật khẩu hiện tại..."
        secureTextEntry
        value={matKhauCu}
        onChangeText={setMatKhauCu}
      />
      <Input
        label="Mật khẩu mới"
        placeholder="Nhập mật khẩu mới..."
        secureTextEntry
        value={matKhauMoi}
        onChangeText={setMatKhauMoi}
      />
      <Input
        label="Nhập lại mật khẩu mới"
        placeholder="Xác nhận mật khẩu mới..."
        secureTextEntry
        value={matKhauLai}
        onChangeText={setMatKhauLai}
      />
      <TouchableOpacity style={styles.saveBtn} onPress={handleChangePassword}>
        <Text style={styles.btnText}>Đổi mật khẩu</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  sectionContainer: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 16,
    // Bóng đổ nhẹ, mượt mà hơn
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  formGroup: {
    marginBottom: 18,
  },
  label: {
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 8,
    color: "#333",
  },
  input: {
    backgroundColor: "#e0f7fa",
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#222",
    // Tạo hiệu ứng đổ bóng trong nhẹ cho input
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  saveBtn: {
    backgroundColor: "#007bff", // màu xanh lá tươi sáng hơn
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
    alignItems: "center",
    // hiệu ứng shadow cho nút
    shadowColor: "#007bff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
});
