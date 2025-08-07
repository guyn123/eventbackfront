// Import các thư viện cần thiết từ React và React Native
import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE from "./src/api"; // Đường dẫn API cơ sở

// 2. Component chính

export default function AccountA({ setIsLoggedIn, setUsername }) {
  // 2.1. State quản lý input
  const [activeTab, setActiveTab] = useState("login");
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState("");
  const [hoTen, setHoTen] = useState("");
  const [gioiTinh, setGioiTinh] = useState("");
  const [soTuoi, setSoTuoi] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [diaChi, setDiaChi] = useState("");
  const [forgotPassword, setForgotPassword] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetToken, setResetToken] = useState("");

  const navigation = useNavigation();

  // 3. Xử lý đăng nhập

  const handleLogin = async () => {
    if (!tenDangNhap || !matKhau) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ tên đăng nhập và mật khẩu");
      return;
    }

    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        username: tenDangNhap,
        password: matKhau,
      });

      if (response.status === 200) {
        const { token, vaiTro } = response.data;

        if (token) {
          await AsyncStorage.setItem("token", token);
          const testToken = await AsyncStorage.getItem("token");
          console.log("Token đã lưu:", testToken);

          setIsLoggedIn(true);
          setUsername(tenDangNhap);
          Alert.alert("Thành công", "Đăng nhập thành công!");
          navigation.navigate("Quaylai");
        }
      }
    } catch (error) {
      const errorMessage = "Sai tên đăng nhập hoặc mật khẩu";
      Alert.alert("Thất bại", errorMessage);
    }
  };

  // 4. Xử lý đăng ký

  const handleRegister = async () => {
    if (
      !tenDangNhap ||
      !matKhau ||
      !xacNhanMatKhau ||
      !hoTen ||
      !gioiTinh ||
      !soTuoi ||
      !email ||
      !phone ||
      !diaChi
    ) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (matKhau !== xacNhanMatKhau) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    if (parseInt(soTuoi) < 18 || parseInt(soTuoi) > 100) {
      Alert.alert("Lỗi", "Tuổi phải từ 18 đến 100");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      Alert.alert("Lỗi", "Số điện thoại phải có 10 chữ số");
      return;
    }

    if (!/^(Nam|Nữ|Khác)$/.test(gioiTinh)) {
      Alert.alert("Lỗi", "Vui lòng chọn giới tính hợp lệ");
      return;
    }

    try {
      const response = await axios.post(`${API_BASE}/auth/register`, {
        username: tenDangNhap,
        password: matKhau,
        confirmPassword: xacNhanMatKhau,
        name: hoTen,
        gender: gioiTinh,
        age: parseInt(soTuoi),
        email,
        phone,
        address: diaChi,
      });

      if (response.status === 200) {
        Alert.alert("Thành công", "Đăng ký thành công");
        setActiveTab("login");
      }
    } catch (error) {
      ("Đăng ký thất bại");
      Alert.alert("Lỗi", errorMessage);
    }
  };

  // 5. Quên mật khẩu

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Lỗi", "Vui lòng nhập email");
      return;
    }

    try {
      const response = await axios.post(`${API_BASE}/auth/forgot_password`, {
        identifier: email,
      });

      if (response.status === 200) {
        Alert.alert("Thành công", "Yêu cầu đặt lại mật khẩu đã được gửi!");
        setShowResetForm(true);
      }
    } catch (error) {
      const errorMessage = "Gửi yêu cầu thất bại";
      Alert.alert("Lỗi", errorMessage);
    }
  };

  const handleResetPassword = async () => {
    if (!matKhau || !xacNhanMatKhau) {
      Alert.alert("Lỗi", "Vui lòng nhập mật khẩu mới và xác nhận mật khẩu");
      return;
    }

    if (matKhau !== xacNhanMatKhau) {
      Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE}/auth/reset_password/${resetToken}`,
        {
          newPassword: matKhau,
          confirmNewPassword: xacNhanMatKhau,
        }
      );

      if (response.status === 200) {
        Alert.alert("Thành công", "Mật khẩu đã được đặt lại!");
        setForgotPassword(false);
        setShowResetForm(false);
        setResetToken("");
      }
    } catch (error) {
      const errorMessage = "Đặt lại mật khẩu thất bại";
      Alert.alert("Lỗi", errorMessage);
    }
  };

  // 6. Thành phần giao diện Radio giới tính

  const RadioOption = ({ label, value }) => (
    <TouchableOpacity
      style={styles.radioOption}
      onPress={() => setGioiTinh(value)}
    >
      <View
        style={[styles.radioCircle, gioiTinh === value && styles.radioChecked]}
      />
      <Text style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
  );

  // 7. Giao diện chính

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.centeredContainer}>
          <Image
            source={require("./assets/img/banners/original.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.formBox}>
            {/* Quên mật khẩu */}
            {forgotPassword ? (
              showResetForm ? (
                <>
                  <Text style={styles.sectionTitle}>Đặt lại mật khẩu</Text>
                  <Text style={styles.label}>Mã nhận từ email (*)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập mã..."
                    value={resetToken}
                    onChangeText={setResetToken}
                  />
                  <Text style={styles.label}>Mật khẩu mới (*)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập mật khẩu mới..."
                    secureTextEntry
                    value={matKhau}
                    onChangeText={setMatKhau}
                  />
                  <Text style={styles.label}>Xác nhận mật khẩu (*)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập lại mật khẩu.."
                    secureTextEntry
                    value={xacNhanMatKhau}
                    onChangeText={setXacNhanMatKhau}
                  />
                  <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={handleResetPassword}
                  >
                    <Text style={styles.btnText}>Đặt lại</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setForgotPassword(false);
                      setShowResetForm(false);
                    }}
                  >
                    <Text style={styles.forgotLink}>← Quay trở lại </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.sectionTitle}>Quên mật khẩu</Text>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nhập email đã đăng ký..."
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />
                  <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={handleForgotPassword}
                  >
                    <Text style={styles.btnText}>Gửi yêu cầu</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setForgotPassword(false)}>
                    <Text style={styles.forgotLink}>← Quay trở lại </Text>
                  </TouchableOpacity>
                </>
              )
            ) : (
              <>
                {/* Tabs Đăng nhập / Đăng ký  */}
                <View style={styles.tabs}>
                  <TouchableOpacity
                    style={[
                      styles.tab,
                      activeTab === "login" && styles.tabActive,
                    ]}
                    onPress={() => setActiveTab("login")}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === "login" && styles.tabTextActive,
                      ]}
                    >
                      Đăng nhập
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.tab,
                      activeTab === "register" && styles.tabActive,
                    ]}
                    onPress={() => setActiveTab("register")}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === "register" && styles.tabTextActive,
                      ]}
                    >
                      Đăng ký
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Giao diện Đăng nhập */}
                {activeTab === "login" ? (
                  <>
                    <Text style={styles.label}>Tên đăng nhập (*) </Text>
                    <TextInput
                      style={styles.input}
                      value={tenDangNhap}
                      onChangeText={setTenDangNhap}
                    />
                    <Text style={styles.label}>Mật khẩu (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={matKhau}
                      onChangeText={setMatKhau}
                      secureTextEntry
                    />
                    <TouchableOpacity
                      style={styles.submitBtn}
                      onPress={handleLogin}
                    >
                      <Text style={styles.btnText}>Đăng nhập</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setForgotPassword(true)}>
                      <Text style={styles.forgotLink}>Quên mật khẩu ?</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    {/*  Giao diện Đăng ký */}
                    <Text style={styles.label}>Họ và tên (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={hoTen}
                      onChangeText={setHoTen}
                      placeholder="Nhập tên khách hàng..."
                    />
                    <Text style={styles.label}>Tên đăng nhập (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={tenDangNhap}
                      onChangeText={setTenDangNhap}
                      placeholder="Nhập tên đăng nhập..."
                    />
                    <Text style={styles.label}>Mật khẩu (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={matKhau}
                      onChangeText={setMatKhau}
                      secureTextEntry
                      placeholder="Nhập mật khẩu..."
                    />
                    <Text style={styles.label}>Xác nhận mật khẩu(*)</Text>
                    <TextInput
                      style={styles.input}
                      value={xacNhanMatKhau}
                      onChangeText={setXacNhanMatKhau}
                      secureTextEntry
                      placeholder="Nhập lại mật khẩu..."
                    />
                    <Text style={styles.label}>Giới tính (*)</Text>
                    <View style={styles.radioGroup}>
                      <RadioOption label="Nam" value="Nam" />
                      <RadioOption label="Nữ" value="Nữ" />
                      <RadioOption label="Khác" value="Khác" />
                    </View>
                    <Text style={styles.label}>Tuổi (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={soTuoi}
                      onChangeText={setSoTuoi}
                      keyboardType="numeric"
                      placeholder="Nhập tuổi..."
                    />
                    <Text style={styles.label}>Email (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      placeholder="Nhập email..."
                    />
                    <Text style={styles.label}>Số điện thoại (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                      placeholder="Nhập số điện thoại..."
                    />
                    <Text style={styles.label}>Địa chỉ (*)</Text>
                    <TextInput
                      style={styles.input}
                      value={diaChi}
                      onChangeText={setDiaChi}
                      placeholder="Nhập địa chỉ..."
                    />
                    <TouchableOpacity
                      style={[styles.submitBtn, { backgroundColor: "#007bff" }]}
                      onPress={handleRegister}
                    >
                      <Text style={styles.btnText}>Đăng ký</Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  //  VÙNG CHUNG TOÀN MÀN HÌNH
  safeArea: {
    flex: 1,
    backgroundColor: "#e0f7fa", // Màu nền nhẹ hơn
  },

  // CONTAINER CHÍNH TRUNG TÂM
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  // LOGO ỨNG DỤNG
  logo: {
    width: 180,
    height: 60,
    marginBottom: 20,
  },

  // FORM ĐĂNG NHẬP/ĐĂNG KÝ
  formBox: {
    width: "92%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4, // Android shadow
  },

  //  TAB ĐĂNG NHẬP / ĐĂNG KÝ
  tabs: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 30,
    backgroundColor: "#d3d3d3",
    marginHorizontal: 6,
  },
  tabActive: {
    backgroundColor: "#4A90E2",
  },
  tabText: {
    fontWeight: "600",
    fontSize: 14,
    color: "#444",
  },
  tabTextActive: {
    color: "#fff",
  },

  //  TIÊU ĐỀ PHẦN (reset/quên mật khẩu)
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },

  //  NHÃN INPUT
  label: {
    marginTop: 10,
    marginBottom: 4,
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },

  //  Ô NHẬP TEXT
  input: {
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 14,
    fontSize: 14,
  },

  //  NÚT SUBMIT (ĐĂNG NHẬP / ĐĂNG KÝ / RESET)
  submitBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#28a745",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  // LINK QUÊN MẬT KHẨU
  forgotLink: {
    color: "#007bff",
    fontSize: 14,
    marginTop: 10,
    alignSelf: "flex-end",
  },

  //  NHÓM RADIO GIỚI TÍNH
  radioGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingHorizontal: 10,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#007bff",
    marginRight: 8,
  },
  radioChecked: {
    backgroundColor: "#007bff",
  },
  radioLabel: {
    fontSize: 14,
    color: "#333",
  },
});

// Đã hoàn thành phần Account.js.
