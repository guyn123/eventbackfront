import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE from "../src/api";

export default function PersonalInfo({ route }) {
  const navigation = useNavigation();

  const { username = "Nguyễn Duy Anh" } = route.params || {};

  //  State quản lý token và thông tin cá nhân
  const [token, setToken] = useState("");
  const [originalInfo, setOriginalInfo] = useState({});
  const [hoTen, setHoTen] = useState("");
  const [gender, setGender] = useState("");
  const [tuoi, setTuoi] = useState("");
  const [email, setEmail] = useState("");
  const [sdt, setSdt] = useState("");
  const [diaChi, setDiaChi] = useState("");

  //  Hàm lấy token từ AsyncStorage
  const fetchToken = useCallback(async () => {
    const storedToken = await AsyncStorage.getItem("token");
    setToken(storedToken || "");
    return storedToken;
  }, []);

  //  Hàm lấy thông tin người dùng từ API
  const fetchUserInfo = useCallback(async () => {
    const storedToken = await fetchToken();
    try {
      const res = await axios.get(`${API_BASE}/taikhoan/me`, {
        headers: { Cookie: `token=${storedToken}` },
        withCredentials: true,
      });
      const d = res.data;

      // Gán giá trị trả về vào các state tương ứng
      setHoTen(d.hoTen || "");
      setGender(d.gioiTinh || "");
      setTuoi(d.soTuoi?.toString() || "");
      setEmail(d.email || "");
      setSdt(d.phone || "");
      setDiaChi(d.diaChi || "");

      // Lưu thông tin gốc để so sánh khi cập nhật
      setOriginalInfo({
        hoTen: d.hoTen || "",
        gioiTinh: d.gioiTinh || "",
        soTuoi: d.soTuoi?.toString() || "",
        email: d.email || "",
        phone: d.phone || "",
        diaChi: d.diaChi || "",
      });
    } catch (err) {
      console.log("Lỗi khi lấy thông tin cá nhân:", err);
      Alert.alert("Lỗi", "Không lấy được thông tin cá nhân.");
    }
  }, [fetchToken, API_BASE]);

  //  useEffect gọi lấy thông tin user khi component mount
  useEffect(() => {
    fetchUserInfo();
  }, [fetchUserInfo]);

  //  Hàm xử lý lưu thông tin sau khi chỉnh sửa
  const handleSaveInfo = useCallback(async () => {
    const storedToken = await fetchToken();
    const updatedData = {};

    // So sánh từng trường với thông tin gốc, chỉ thêm khi có thay đổi
    if (hoTen !== originalInfo.hoTen) updatedData.hoTen = hoTen;
    if (gender !== originalInfo.gioiTinh) updatedData.gioiTinh = gender;
    if (tuoi !== originalInfo.soTuoi) updatedData.soTuoi = parseInt(tuoi, 10);
    if (email !== originalInfo.email) updatedData.email = email;
    if (sdt !== originalInfo.phone) updatedData.phone = sdt;
    if (diaChi !== originalInfo.diaChi) updatedData.diaChi = diaChi;

    // Nếu không có thay đổi nào thì thông báo và thoát
    if (Object.keys(updatedData).length === 0) {
      Alert.alert("Không có thay đổi", "Bạn chưa thay đổi thông tin nào.");
      return;
    }

    try {
      // Gửi yêu cầu cập nhật thông tin người dùng
      const res = await axios.put(
        `${API_BASE}/taikhoan/update/me`,
        updatedData,
        {
          headers: { Cookie: `token=${storedToken}` },
          withCredentials: true,
        }
      );

      Alert.alert("Thành công", "Cập nhật thông tin thành công");

      // Cập nhật lại thông tin gốc với dữ liệu mới
      setOriginalInfo({ ...originalInfo, ...updatedData });
    } catch (err) {
      console.log("Chi tiết lỗi cập nhật:", err.response?.data || err);
      Alert.alert(
        "Lỗi",
        err.response?.data?.error || "Không cập nhật được thông tin."
      );
    }
  }, [
    fetchToken,
    API_BASE,
    hoTen,
    gender,
    tuoi,
    email,
    sdt,
    diaChi,
    originalInfo,
  ]);

  // === Component Input tái sử dụng cho các trường nhập liệu ===
  const Input = useCallback(
    ({ label, placeholder, value, onChangeText, keyboardType }) => (
      <View style={styles.formGroup}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          placeholder={placeholder}
          style={styles.input}
          keyboardType={keyboardType}
          value={value}
          onChangeText={onChangeText}
        />
      </View>
    ),
    []
  );

  // Component Radio Option cho giới tính
  const RadioOption = useCallback(
    ({ label, value: val }) => (
      <TouchableOpacity
        style={styles.radioOption}
        onPress={() => setGender(val)}
      >
        <View
          style={[styles.radioCircle, gender === val && styles.radioChecked]}
        />
        <Text style={styles.radioLabel}>{label}</Text>
      </TouchableOpacity>
    ),
    [gender]
  );

  // JSX giao diện
  return (
    <View style={styles.sectionContainer}>
      <Input
        label="Họ và tên"
        placeholder="Nhập họ tên..."
        value={hoTen}
        onChangeText={setHoTen}
      />

      <Text style={styles.label}>Giới tính</Text>
      <View style={styles.genderRow}>
        <RadioOption label="Nam" value="Nam" />
        <RadioOption label="Nữ" value="Nữ" />
      </View>

      <Input
        label="Tuổi"
        placeholder="VD: 22"
        keyboardType="numeric"
        value={tuoi}
        onChangeText={setTuoi}
      />
      <Input
        label="Email"
        placeholder="email@example.com"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Input
        label="Số điện thoại"
        placeholder="098xxxxxxx"
        keyboardType="phone-pad"
        value={sdt}
        onChangeText={setSdt}
      />
      <Input
        label="Địa chỉ"
        placeholder="Địa chỉ..."
        value={diaChi}
        onChangeText={setDiaChi}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={handleSaveInfo}>
        <Text style={styles.btnText}>Lưu thông tin</Text>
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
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
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveBtn: {
    backgroundColor: "#4A90E2",
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 24,
    alignItems: "center",
    shadowColor: "#4A90E2",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  genderRow: {
    flexDirection: "row",
    marginBottom: 18,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 32,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: "#3498db",
    marginRight: 8,
  },
  radioChecked: {
    backgroundColor: "#3498db",
  },
  radioLabel: {
    fontSize: 16,
    color: "#333",
  },
});
