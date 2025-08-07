import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE from "../src/api";
import Pay from "./Pay";
import Ticket from "./Ticket";
import { Linking } from "react-native";

const fetchToken = async () => {
  try {
    const token = await AsyncStorage.getItem("token");
    return token;
  } catch (error) {
    console.error("Error fetching token:", error);
    return null;
  }
};
export default function EventRegister({
  route,
  username,
  isLoggedIn,
  addOrder,
}) {
  const { id } = route.params;
  const navigation = useNavigation();

  const [event, setEvent] = useState(null);
  const [eventLoading, setEventLoading] = useState(true);
  const [step, setStep] = useState(2);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [method, setMethod] = useState(null);
  const [countdown, setCountdown] = useState(600);
  const [paid, setPaid] = useState(false);
  const [maDangKy, setMaDangKy] = useState("");
  const [paymentUrl, setPaymentUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successToken, setSuccessToken] = useState("");
  const [cancelToken, setCancelToken] = useState("");
  const [existingRegistration, setExistingRegistration] = useState(null);

  // Hàm kiểm tra ghế đã được đặt (giống như file web)
  const isSeatBooked = useCallback(
    (seatNumber) => {
      return event?.occupiedSeat?.includes(seatNumber.toString()) ?? false;
    },
    [event?.occupiedSeat]
  );

  // Load event data - chỉ gọi một API như file web
  const loadEventData = useCallback(async () => {
    try {
      setEventLoading(true);
      const token = await fetchToken();

      // Gọi API chính để lấy thông tin sự kiện (bao gồm occupiedSeat)
      const eventResponse = await axios.get(`${API_BASE}/sukien/get/${id}`);

      if (eventResponse.data) {
        setEvent(eventResponse.data);

        // Kiểm tra đăng ký hiện tại nếu có
        try {
          const registrationResponse = await axios.get(
            `${API_BASE}/sukien/dangky/me/${id}`,
            {
              headers: { Cookie: `token=${token}` },
              withCredentials: true,
            }
          );

          if (registrationResponse.data?.hasRegistration) {
            const reg = registrationResponse.data;
            setExistingRegistration(reg);
            setSelectedSeat(parseInt(reg.viTriGhe));
            setMethod(reg.phuongThucThanhToan);
            setPaymentUrl(reg.paymentUrl || "");
            setSuccessToken(reg.successToken || "");
            setCancelToken(reg.cancelToken || "");
            setStep(4);

            Alert.alert(
              "Thông báo",
              "Bạn đã có một đăng ký đang chờ thanh toán.",
              [
                { text: "Hoàn tất thanh toán", onPress: () => setStep(4) },
                { text: "Hủy đăng ký", onPress: () => handlePaymentCancel() },
                { text: "OK", style: "cancel" },
              ]
            );
          }
        } catch (regError) {
          // Không có đăng ký hiện tại, tiếp tục bình thường
          console.log("No existing registration");
        }
      } else {
        Alert.alert("Lỗi", "Không tìm thấy thông tin sự kiện", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error("Error loading event:", error);
      Alert.alert("Lỗi", "Không thể tải thông tin sự kiện", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } finally {
      setEventLoading(false);
    }
  }, [id, navigation]);

  // Load event data lần đầu
  useEffect(() => {
    loadEventData();
  }, [loadEventData]);

  // Tự động refresh thông tin sự kiện (bao gồm occupiedSeat) mỗi 30s khi đang chọn ghế
  useEffect(() => {
    let interval;
    if (step === 2 && !paid) {
      interval = setInterval(async () => {
        try {
          const eventResponse = await axios.get(`${API_BASE}/sukien/get/${id}`);
          if (eventResponse.data) {
            const updatedEvent = eventResponse.data;
            setEvent(updatedEvent);

            // Nếu ghế đang chọn bị người khác đặt, tự động bỏ chọn
            if (
              selectedSeat &&
              updatedEvent.occupiedSeat?.includes(selectedSeat.toString())
            ) {
              setSelectedSeat(null);
              Alert.alert(
                "Thông báo",
                "Ghế bạn đang chọn đã được đặt bởi người khác. Vui lòng chọn ghế khác.",
                [{ text: "OK" }]
              );
            }
          }
        } catch (error) {
          console.error("Error refreshing event data:", error);
        }
      }, 30000); // Refresh mỗi 30 giây
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, paid, selectedSeat, id]);

  // Check event time
  useEffect(() => {
    if (!event) return;

    const now = new Date();
    const startTime = new Date(event.ngayBatDau);
    const endTime = new Date(event.ngayKetThuc);

    if (now > endTime || (now >= startTime && now <= endTime)) {
      const message =
        now > endTime
          ? "Sự kiện đã kết thúc."
          : "Sự kiện đang diễn ra, không thể đăng ký.";
      Alert.alert("Không thể đăng ký", message, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    }
  }, [event, navigation]);

  // Countdown timer
  useEffect(() => {
    let timer;
    if (step === 4 && countdown > 0 && !paid && paymentUrl) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0 && !paid && paymentUrl) {
      Alert.alert(
        "Hết thời gian thanh toán",
        "Phiên thanh toán đã hết hạn. Vui lòng đăng ký lại."
      );
      handlePaymentCancel();
    }
    return () => clearTimeout(timer);
  }, [step, countdown, paid, paymentUrl]);

  // Hàm xử lý click ghế (giống như file web)
  const handleSeatClick = useCallback(
    (seatNumber) => {
      if (isSeatBooked(seatNumber)) return;

      if (selectedSeat === seatNumber) {
        setSelectedSeat(null);
      } else {
        setSelectedSeat(seatNumber);
      }
    },
    [selectedSeat, isSeatBooked]
  );

  // Register for event
  const handleRegister = useCallback(async () => {
    if (!selectedSeat || !method) {
      Alert.alert("Lỗi", "Vui lòng chọn ghế và phương thức thanh toán");
      return;
    }

    // Kiểm tra lại ghế có còn trống không trước khi đăng ký (giống file web)
    if (isSeatBooked(selectedSeat)) {
      Alert.alert(
        "Lỗi",
        "Ghế đã được đặt bởi người khác. Vui lòng chọn ghế khác."
      );
      setSelectedSeat(null);
      return;
    }

    setIsLoading(true);
    try {
      const token = await fetchToken();
      if (!token) {
        Alert.alert("Lỗi", "Không tìm thấy token. Vui lòng đăng nhập lại");
        return;
      }

      const requestBody = {
        viTriGhe: selectedSeat.toString(),
        phuongThucThanhToan: method,
      };

      const response = await axios.post(
        `${API_BASE}/sukien/dangky/${id}`,
        requestBody,
        {
          headers: {
            "Content-Type": "application/json",
            Cookie: `token=${token}`,
          },
          withCredentials: true,
          timeout: 15000,
        }
      );

      if (response.data?.url) {
        const paymentUrl = response.data.url;
        setPaymentUrl(paymentUrl);

        // Extract tokens from URL
        const urlParts = paymentUrl.split("/");
        let extractedSuccessToken = "";
        let extractedCancelToken = "";

        for (let i = 0; i < urlParts.length; i++) {
          if (urlParts[i] === "success" && i > 0)
            extractedSuccessToken = urlParts[i - 1];
          if (urlParts[i] === "cancel" && i > 0)
            extractedCancelToken = urlParts[i - 1];
        }

        setSuccessToken(extractedSuccessToken);
        setCancelToken(extractedCancelToken);
        setStep(4);
        setCountdown(600);

        Linking.openURL(paymentUrl);
      } else {
        Alert.alert("Lỗi đăng ký", "Không nhận được URL thanh toán");
      }
    } catch (error) {
      console.error("Registration error:", error);

      let errorMessage = "Không thể kết nối đến server";
      let errorDetails = "";

      if (error.response) {
        const { status, data } = error.response;

        // Handle existing registration error
        if (status === 400 && data.error?.includes("already signed up")) {
          try {
            const token = await fetchToken();
            const regResponse = await axios.get(
              `${API_BASE}/sukien/dangky/me/${id}`,
              {
                headers: { Cookie: `token=${token}` },
                withCredentials: true,
              }
            );

            if (regResponse.data?.hasRegistration) {
              const reg = regResponse.data;
              setExistingRegistration(reg);
              setSelectedSeat(parseInt(reg.viTriGhe));
              setMethod(reg.phuongThucThanhToan);
              setPaymentUrl(reg.paymentUrl || "");
              setSuccessToken(reg.successToken || "");
              setCancelToken(reg.cancelToken || "");
              setStep(4);

              Alert.alert("Đăng ký đã tồn tại", "Bạn đã đăng ký sự kiện này.", [
                { text: "Hoàn tất thanh toán", onPress: () => setStep(4) },
                { text: "Hủy đăng ký", onPress: () => handlePaymentCancel() },
              ]);
              return;
            }
          } catch (regError) {
            console.error("Failed to fetch existing registration:", regError);
          }
        }

        // Handle seat already booked error
        if (
          status === 400 &&
          (data.error?.includes("đã được đặt") ||
            data.error?.includes("already booked"))
        ) {
          // Refresh event data để cập nhật occupiedSeat
          await loadEventData();
          Alert.alert(
            "Ghế đã được đặt",
            "Ghế này đã được đặt bởi người khác. Vui lòng chọn ghế khác."
          );
          setSelectedSeat(null);
          return;
        }

        // Handle other errors
        switch (status) {
          case 403:
            errorMessage = "Không có quyền truy cập";
            errorDetails = "Lỗi xác thực";
            break;
          case 401:
            errorMessage = "Phiên đăng nhập đã hết hạn";
            errorDetails = "Vui lòng đăng nhập lại";
            break;
          case 400:
            errorMessage = "Yêu cầu không hợp lệ";
            errorDetails = "Ghế có thể đã được đặt";
            break;
          case 409:
            errorMessage = "Xung đột dữ liệu";
            errorDetails = "Ghế đã được đặt bởi người khác";
            break;
          default:
            errorMessage = `Lỗi ${status}`;
            "Lỗi không xác định";
        }
      }

      Alert.alert(errorMessage, errorDetails);
    } finally {
      setIsLoading(false);
    }
  }, [selectedSeat, method, id, isSeatBooked, loadEventData]);

  // Confirm payment success
  const handlePaymentSuccess = useCallback(async () => {
    if (!successToken) {
      Alert.alert("Lỗi", "Không tìm thấy token thanh toán");
      return;
    }

    setIsLoading(true);
    try {
      const token = await fetchToken();
      if (!token) {
        Alert.alert("Lỗi", "Vui lòng đăng nhập lại");
        return;
      }

      const response = await axios.get(
        `${API_BASE}/sukien/dangky/${successToken}/success`,
        {
          headers: {
            Cookie: `token=${token}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
          timeout: 10000,
        }
      );

      if (response.data?.maDangKy) {
        setMaDangKy(response.data.maDangKy);
        setPaid(true);

        // Add order to history
        const order = {
          id: response.data.maDangKy,
          category: event.tenDanhMuc || "Sự kiện",
          title: event.tenSuKien,
          bookingTime: new Date().toLocaleString("vi-VN"),
          start: new Date(event.ngayBatDau).toLocaleString("vi-VN"),
          end: new Date(event.ngayKetThuc).toLocaleString("vi-VN"),
          location: event.diaDiem,
          price: parseInt(event.phiThamGia).toLocaleString() + "₫",
          description: event.moTa || "",
          totalSeats: event.luongChoNgoi,
          bookedSeats: (event.occupiedSeat?.length || 0) + 1,
          maGhe: selectedSeat,
          maVe: response.data.maDangKy,
          status: "Thành công",
        };

        if (addOrder) addOrder(order);

        // Refresh event data để cập nhật occupiedSeat
        await loadEventData();

        Alert.alert(
          "Thành công",
          "Thanh toán thành công! Vé của bạn đã được tạo."
        );
      } else {
        Alert.alert("Lỗi", "Không nhận được thông tin đăng ký");
      }
    } catch (error) {
      console.error("Payment confirmation error:", error);
      const errorMessage =
        error.response?.data?.error || "Không thể xác nhận thanh toán";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [successToken, event, selectedSeat, addOrder, loadEventData]);

  // Cancel payment
  const handlePaymentCancel = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await fetchToken();
      if (!token) {
        Alert.alert("Lỗi", "Vui lòng đăng nhập lại");
        return;
      }

      let endpoint = `${API_BASE}/sukien/dangky/me/${id}`;
      let method = "delete";

      if (cancelToken) {
        endpoint = `${API_BASE}/sukien/dangky/${cancelToken}/cancel`;
        method = "get";
      }

      await axios[method](endpoint, {
        headers: {
          Cookie: `token=${token}`,
          "Content-Type": "application/json",
        },
        withCredentials: true,
        timeout: 10000,
      });

      Alert.alert("Đã hủy", "Đăng ký đã được hủy. Bạn có thể đăng ký lại.");

      // Reset state
      setSelectedSeat(null);
      setMethod(null);
      setStep(2);
      setCountdown(600);
      setPaymentUrl("");
      setSuccessToken("");
      setCancelToken("");
      setExistingRegistration(null);

      // Refresh event data để cập nhật occupiedSeat
      await loadEventData();
    } catch (error) {
      console.error("Payment cancellation error:", error);
      const errorMessage =
        error.response?.data?.error || "Không thể hủy đăng ký";
      Alert.alert("Lỗi", errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [cancelToken, id, loadEventData]);

  // Function để refresh thông tin sự kiện thủ công
  const refreshEventData = useCallback(async () => {
    try {
      const eventResponse = await axios.get(`${API_BASE}/sukien/get/${id}`);
      if (eventResponse.data) {
        const updatedEvent = eventResponse.data;
        setEvent(updatedEvent);

        // Nếu ghế đang chọn bị người khác đặt, tự động bỏ chọn
        if (
          selectedSeat &&
          updatedEvent.occupiedSeat?.includes(selectedSeat.toString())
        ) {
          setSelectedSeat(null);
          Alert.alert(
            "Thông báo",
            "Ghế bạn đang chọn đã được đặt bởi người khác. Vui lòng chọn ghế khác.",
            [{ text: "OK" }]
          );
        }
      }
    } catch (error) {
      console.error("Error refreshing event data:", error);
    }
  }, [id, selectedSeat]);

  // Utility functions
  const toCurrency = (v) => parseInt(v).toLocaleString() + " ₫";
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (eventLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text>Đang tải thông tin sự kiện...</Text>
      </View>
    );
  }

  if (!event) return null;

  const seats = Array.from({ length: event.luongChoNgoi }, (_, i) => i + 1);
  const occupiedSeats = event.occupiedSeat || [];

  return (
    <ScrollView style={styles.container}>
      {!paid && (
        <View style={styles.box}>
          <Image
            source={{ uri: `${API_BASE}/sukien/get/img/${event.anhSuKien}` }}
            style={styles.eventBanner}
          />
          <Text style={styles.eventTitle}>{event.tenSuKien}</Text>
          <Text style={styles.eventInfo}>
            📅 Bắt đầu: {new Date(event.ngayBatDau).toLocaleString("vi-VN")}
          </Text>
          <Text style={styles.eventInfo}>
            📅 Kết thúc: {new Date(event.ngayKetThuc).toLocaleString("vi-VN")}
          </Text>
          <Text style={styles.eventInfo}>📍 Địa điểm: {event.diaDiem}</Text>
          <Text style={styles.eventInfo}>
            💰 Giá vé: {toCurrency(event.phiThamGia)}
          </Text>
          <Text style={styles.eventInfo}>
            🪑 Tổng ghế: {event.luongChoNgoi}
          </Text>
          <Text style={styles.eventInfo}>
            👥 Đã đăng ký: {occupiedSeats.length}
          </Text>
          <Text style={styles.eventInfo}>
            📊 Trạng thái: {event.trangThaiSuKien}
          </Text>
        </View>
      )}

      {step === 2 && (
        <View style={styles.box}>
          <View style={styles.seatHeaderContainer}>
            <Text style={styles.sectionTitle}>Sơ đồ chỗ ngồi</Text>
          </View>

          <View style={styles.legendContainer}>
            <View style={[styles.legendItem, { backgroundColor: "#4CAF50" }]} />
            <Text style={styles.legendText}>Trống</Text>
            <View style={[styles.legendItem, { backgroundColor: "#f44336" }]} />
            <Text style={styles.legendText}>Đã đặt</Text>
            <View style={[styles.legendItem, { backgroundColor: "#f0ad4e" }]} />
            <Text style={styles.legendText}>Đang chọn</Text>
          </View>

          <View style={styles.stage}>
            <Text style={styles.stageText}>SÂN KHẤU</Text>
          </View>

          <View style={styles.seatInfo}>
            <Text style={styles.seatInfoText}>
              Còn trống: {event.luongChoNgoi - occupiedSeats.length}/
              {event.luongChoNgoi}
            </Text>
            {selectedSeat && (
              <Text style={styles.selectedSeatText}>
                Ghế đã chọn: {selectedSeat}
              </Text>
            )}
          </View>

          <View style={styles.seatWrap}>
            {seats.map((seat) => {
              const isBooked = isSeatBooked(seat);
              const isSelected = selectedSeat === seat;
              const bgColor = isBooked
                ? "#f44336"
                : isSelected
                ? "#f0ad4e"
                : "#4CAF50";
              return (
                <TouchableOpacity
                  key={seat}
                  disabled={isBooked}
                  style={[styles.seat, { backgroundColor: bgColor }]}
                  onPress={() => handleSeatClick(seat)}
                >
                  <Text style={styles.seatText}>{seat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: selectedSeat ? "#28a745" : "#ccc",
                opacity: isLoading ? 0.6 : 1,
              },
            ]}
            disabled={!selectedSeat || isLoading}
            onPress={() => setStep(3)}
          >
            <Text style={styles.buttonText}>Tiếp tục</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 3 && (
        <Pay
          event={event}
          username={username}
          selectedSeat={selectedSeat}
          method={method}
          setMethod={setMethod}
          handleRegister={handleRegister}
          isLoading={isLoading}
          toCurrency={toCurrency}
        />
      )}

      {step === 4 && (
        <Ticket
          event={event}
          username={username}
          selectedSeat={selectedSeat}
          method={method}
          paid={paid}
          maDangKy={maDangKy}
          paymentUrl={paymentUrl}
          countdown={countdown}
          isLoading={isLoading}
          handlePaymentSuccess={handlePaymentSuccess}
          handlePaymentCancel={handlePaymentCancel}
          toCurrency={toCurrency}
          formatTime={formatTime}
          hasExistingRegistration={!!existingRegistration}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", padding: 16 },
  box: {
    backgroundColor: "white",
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventBanner: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
    textAlign: "center",
  },
  eventInfo: { fontSize: 14, marginBottom: 6, color: "#555" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  legendContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    flexWrap: "wrap",
  },
  legendItem: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 8,
    marginLeft: 16,
  },
  legendText: { marginRight: 16, fontSize: 12 },
  stage: {
    backgroundColor: "#ddd",
    padding: 12,
    marginBottom: 16,
    borderRadius: 4,
    alignItems: "center",
  },
  stageText: { fontWeight: "bold", color: "#666" },
  seatWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 16,
  },
  seat: {
    width: 40,
    height: 40,
    margin: 4,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  seatText: { color: "white", fontWeight: "bold", fontSize: 12 },
  button: { padding: 12, borderRadius: 6, alignItems: "center", marginTop: 8 },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
