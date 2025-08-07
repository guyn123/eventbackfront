import React, { useCallback } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  Text,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function ThongtinProfile({
  onLogout,
  username = "Nguyễn Duy Anh",
  externalOrders = [],
}) {
  const navigation = useNavigation();

  // Component con: Một mục trong danh sách profile (icon + label + nút mũi tên)
  const ProfileListItem = useCallback(
    ({ icon, label, onPress }) => (
      <TouchableOpacity style={styles.profileItem} onPress={onPress}>
        <View style={styles.profileItemLeft}>
          <Ionicons
            name={icon}
            size={24}
            color="#007bff"
            style={styles.profileItemIcon}
          />
          <Text style={styles.profileItemText}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#ccc" />
      </TouchableOpacity>
    ),
    []
  );

  return (
    // Bao ngoài hỗ trợ tránh bị bàn phím che khi nhập liệu
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
    >
      <View style={styles.container}>
        <View style={styles.defaultContentContainer}>
          <View style={styles.profileHeader}>
            <Image
              source={require("../assets/img/avt5.jpg")}
              style={styles.avatar}
            />
            <Text style={styles.profileName}>{username}</Text>
          </View>

          <ProfileListItem
            icon="person-circle-outline"
            label="Thông tin cá nhân"
            onPress={() =>
              navigation.navigate("PersonalInfo", { username, externalOrders })
            }
          />
          <ProfileListItem
            icon="key-outline"
            label="Đổi mật khẩu"
            onPress={() => navigation.navigate("ChangePassword")}
          />
          <ProfileListItem
            icon="receipt-outline"
            label="Lịch sử giao dịch"
            onPress={() =>
              navigation.navigate("OrderHistory", { externalOrders })
            }
          />

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn đăng xuất?", [
                { text: "Hủy", style: "cancel" },
                { text: "Đăng xuất", style: "destructive", onPress: onLogout },
              ]);
            }}
          >
            <Text style={styles.logoutBtnText}>Đăng xuất</Text>
            <Ionicons name="log-out-outline" size={24} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f8",
  },

  defaultContentContainer: {
    paddingTop: 0,
  },

  profileHeader: {
    backgroundColor: "#aeeef8ff",
    paddingVertical: 40,
    alignItems: "center",
    marginBottom: 50,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
    shadowColor: "#2a65c7",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: "#fff",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },

  profileName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.6,
  },

  profileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    shadowColor: "#00000022",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  profileItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  profileItemIcon: {
    marginRight: 14,
  },

  profileItemText: {
    fontSize: 17,
    color: "#222",
    fontWeight: "600",
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    margin: 20,
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderColor: "#e74c3c",
    borderWidth: 1.5,
    shadowColor: "#e74c3c44",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },

  logoutBtnText: {
    color: "#e74c3c",
    fontWeight: "700",
    fontSize: 18,
    marginRight: 12,
  },
});
