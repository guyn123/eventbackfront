// 1.Import các thư viện cần thiết từ React và React Native
import React from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import YoutubeIframe from "react-native-youtube-iframe";

//2.Màn hình giới thiệu
export default function AboutA() {
  const navigation = useNavigation();

  const teamMembers = [
    {
      name: "Lê Anh Quân",
      title: "Giám đốc sáng tạo \nnhiều kinh nghiệm\n tổ chức sự kiện.",
      image: require("./assets/img/avt1.jpg"),
    },
    {
      name: "Bá Duy Anh",
      title: "Trưởng phòng tổ chức\nChuyên gia logistics sự kiện.",
      image: require("./assets/img/avt2.jpg"),
    },
    {
      name: "Lê Quang Minh",
      title: "Chuyên gia thiết kế\nthiết kế sự kiện\n độc đáo.",
      image: require("./assets/img/avt3.jpg"),
    },
    {
      name: "Tạ Quang Minh",
      title: "Quản lý khách hàng\nChăm sóc khách hàng tận tâm.",
      image: require("./assets/img/avt4.jpg"),
    },
  ];

  const coreValues = [
    {
      icon: "💡",
      title: "Sáng Tạo",
      desc: "Luôn đổi mới và sáng tạo trong tổ chức sự kiện",
    },
    {
      icon: "🛡️",
      title: "Chuyên Nghiệp",
      desc: "Quy trình làm việc rõ ràng, hiệu quả và nghiêm túc",
    },
    {
      icon: "❤️",
      title: "Tận Tâm",
      desc: "Đặt khách hàng làm trọng tâm mọi quyết định",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        <ScrollView horizontal pagingEnabled style={styles.slider}>
          <Image
            source={require("./assets/img/bannergioithiru.jpg")}
            style={styles.sliderImage}
          />
        </ScrollView>

        <View style={styles.sectionRow}>
          <View style={styles.rowTop}>
            <View style={styles.textBlock}>
              <Text style={styles.title}>Giới Thiệu</Text>
              <Text style={styles.desc}>
                Với 20 năm kinh nghiệm tổ chức sự kiện, chúng tôi tự hào vì đã
                thành công trong nhiều sự kiện hiện nay.
              </Text>

              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate("Contact")}
              >
                <Text style={styles.ctaText}>Liên Hệ Tôi</Text>
              </TouchableOpacity>
            </View>

            <Image
              source={require("./assets/img/about.jpg")}
              style={styles.aboutImage}
              resizeMode="cover"
            />
          </View>

          <View style={styles.statsRow}>
            <Text style={styles.stat}>500+ Sự kiện</Text>
            <Text style={styles.stat}>50+ Đối tác</Text>
            <Text style={styles.stat}>98% Hài lòng</Text>
          </View>

          <View style={styles.videoContainer}>
            <Text style={styles.sectionTitle}></Text>
            <YoutubeIframe height={200} play={false} videoId={"1mpVYOFG4YA"} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Đội Ngũ Chuyên Gia</Text>
          <Text style={styles.sectionSubtitle}>
            Đội ngũ giàu kinh nghiệm sáng tạo trong hệ thống.
          </Text>
          <View style={styles.cardList}>
            {teamMembers.map((member, idx) => (
              <View style={styles.card} key={idx}>
                <Image source={member.image} style={styles.avatar} />
                <Text style={styles.cardName}>{member.name}</Text>
                <Text style={styles.cardTitle}>{member.title}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Giá Trị Cốt Lõi</Text>
          <Text style={styles.sectionSubtitle}>
            Những giá trị cốt lõi định hình của chúng tôi.
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.coreValueRow}
          >
            {coreValues.map((value, idx) => (
              <View style={styles.coreCard} key={idx}>
                <Text style={styles.valueIcon}>{value.icon}</Text>
                <Text style={styles.cardName}>{value.title}</Text>
                <Text style={styles.cardTitle}>{value.desc}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#e0f7fa",
  },

  // Slider hình ảnh ở đầu trang
  slider: {
    height: 225,
    backgroundColor: "#cef3f8ff",
  },
  sliderImage: {
    width: 450,
    height: 225,
    resizeMode: "contain",
  },

  // Vùng chứa phần giới thiệu
  sectionRow: {
    padding: 40,
    backgroundColor: "#ccf0f5ff",
  },

  // Dòng đầu trong phần giới thiệu
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  // Khối chứa phần văn bản giới thiệu
  textBlock: {
    flex: 1,
    maxWidth: "55%",
    paddingRight: 10,
  },

  // Tiêu đề lớn "Giới Thiệu"
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00796b",
    marginBottom: 10,
  },

  // Đoạn mô tả giới thiệu
  desc: {
    fontSize: 15,
    color: "#333",
    marginBottom: 8,
    lineHeight: 22,
  },

  // Nút "Liên hệ tôi"
  ctaButton: {
    backgroundColor: "#f8d5adff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 12,
    borderRadius: 20,
    alignSelf: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
    transition: "background-color 0.3s ease",
  },

  // Chữ trong nút "
  ctaText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },

  // Ảnh giới thiệu
  aboutImage: {
    width: 180,
    height: 270,
    borderRadius: 16,
    marginTop: 5,
  },

  // Hàng hiển thị thống kê
  statsRow: {
    flexDirection: "row",
    marginTop: 24,
    marginBottom: 12,
    justifyContent: "space-between",
  },

  // Từng phần tử thống kê
  stat: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginHorizontal: 2,
    borderRadius: 10,
    fontSize: 13,
    color: "#004d40",
    fontWeight: "600",
  },

  // Phần dùng chung cho các section
  section: {
    padding: 20,
    backgroundColor: "#e0f7fa",
  },

  // Tiêu đề section
  sectionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#00796b",
    marginBottom: 6,
  },

  // Phụ đề
  sectionSubtitle: {
    textAlign: "center",
    fontSize: 14,
    color: "#555",
    marginBottom: 16,
  },

  // Danh sách các thẻ đội ngũ
  cardList: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  // Từng thẻ card
  card: {
    width: "47%",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    transition: "transform 0.2s ease",
  },

  // Ảnh đại diện
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#00796b",
  },

  // Tên thành viên
  cardName: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    color: "#00796b",
  },

  // Tiêu đề chức danh
  cardTitle: {
    fontSize: 13,
    textAlign: "center",
    color: "#666",
    marginTop: 4,
  },

  // Hàng giá trị cốt lõi
  coreValueRow: {
    flexDirection: "row",
    paddingVertical: 8,
  },

  // Thẻ giá trị cốt lõi
  coreCard: {
    width: 160,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginRight: 16,
    elevation: 3,
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    transition: "transform 0.2s ease",
  },
  // Icon biểu tượng
  valueIcon: {
    fontSize: 32,
    marginBottom: 8,
  },

  // Container  video
  videoContainer: {
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000",
  },
});
