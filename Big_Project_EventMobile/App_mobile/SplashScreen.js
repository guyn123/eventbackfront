// SplashScreen.js
import React, { useEffect } from "react";
import { View, Image, StyleSheet } from "react-native";

export default function SplashScreen({ navigation }) {
  // === useEffect chạy khi component mount ===
  // Tạo timer delay 2.5s rồi chuyển sang màn hình "Quaylai"
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("Quaylai"); // chuyển sang trang chính sau 2.5s
    }, 2500);

    // Cleanup timer khi component unmount hoặc effect chạy lại
    return () => clearTimeout(timer);
  }, []);

  return (
    // === Giao diện splash screen ===
    <View style={styles.container}>
      <Image
        source={require("./assets/img/banners/original.png")} // đổi path nếu cần
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Container chính full màn hình, nền xanh nhạt, căn giữa logo
  container: {
    flex: 1,
    backgroundColor: "#e0f7fa", // Xanh nước biển nhạt
    justifyContent: "center",
    alignItems: "center",
  },

  // Kích thước logo splash
  logo: {
    width: 220,
    height: 220,
  },
});
