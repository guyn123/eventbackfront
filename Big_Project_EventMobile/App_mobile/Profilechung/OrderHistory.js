import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import API_BASE from "../src/api";

const MAX_QUESTION_LENGTH = 500;
const DEBOUNCE_DELAY = 300;

export default function OrderHistory() {
  const navigation = useNavigation();
  const debounceTimerRef = useRef(null);

  // Consolidated state
  const [state, setState] = useState({
    orders: [],
    expanded: null,
    page: 0,
    totalPages: 0,
    questions: {},
    questionCache: {},
    tickets: {},
    ticketCache: {},
    loading: true,
    refreshing: false,
    token: "",
    showQuestionForm: {},
    questionText: {},
    submittingQuestion: {},
    showConfirmModal: false,
    confirmData: null,
    loadingTickets: {},
  });

  // Helper function to update state
  const updateState = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const fetchToken = useCallback(async () => {
    try {
      const storedToken = await AsyncStorage.getItem("token");
      if (!storedToken) {
        Alert.alert("Lỗi", "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
        return null;
      }
      updateState({ token: storedToken });
      return storedToken;
    } catch (err) {
      console.error("Error reading token:", err);
      return null;
    }
  }, []);

  const fetchOrders = useCallback(
    async (pageNum = 0, isRefresh = false) => {
      const currentToken = state.token || (await fetchToken());
      if (!currentToken) return;

      try {
        updateState(isRefresh ? { refreshing: true } : { loading: true });

        const res = await axios.get(
          `${API_BASE}/hoadon/get/all?page=${pageNum}&size=5`,
          {
            headers: {
              Cookie: `token=${currentToken}`,
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );

        const data = res.data;

        console.log("Dữ liệu hóa đơn trả về:", JSON.stringify(data, null, 2));

        if (data.content && Array.isArray(data.content)) {
          data.content.forEach((order, index) => {
            console.log(` Order ${index + 1}:`, {
              maHoaDon: order.maHoaDon,
              tenSuKien: order.tenSuKien,
              maDangKy: order.maDangKy,
              maDiemDanh: order.maDiemDanh,
              trangThaiHoaDon: order.trangThaiHoaDon,
              allFields: Object.keys(order),
            });
          });
        }

        updateState({
          orders: data.content || [],
          totalPages: data.totalPages || 0,
          page: data.number || 0,
          loading: false,
          refreshing: false,
        });
      } catch (err) {
        console.error("Lỗi khi gọi API lấy hóa đơn:", err);

        const message =
          err.response?.status === 403
            ? "Bạn không có quyền xem dữ liệu."
            : "Không thể tải danh sách hóa đơn.";

        Alert.alert("Lỗi", message);
        updateState({ loading: false, refreshing: false });
      }
    },
    [state.token, fetchToken]
  );

  // Thêm function fetch thông tin vé
  const fetchTicketInfo = useCallback(
    async (maDiemDanh, maHoaDon, forceRefresh = false) => {
      console.log("Bắt đầu fetch ticket info:", { maDiemDanh, maHoaDon });

      // Lấy token mới từ AsyncStorage mỗi lần gọi API (như fetchOrders)
      let currentToken = state.token;
      if (!currentToken) {
        try {
          const storedToken = await AsyncStorage.getItem("token");
          if (!storedToken) {
            Alert.alert(
              "Lỗi",
              "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại."
            );
            return;
          }
          currentToken = storedToken;
          updateState({ token: storedToken });
        } catch (err) {
          console.error(" Error reading token for ticket:", err);
          return;
        }
      }

      // Kiểm tra maDiemDanh có tồn tại không
      if (!maDiemDanh) {
        console.warn(" Không có mã điểm danh cho hóa đơn:", maHoaDon);
        updateState({
          tickets: {
            ...state.tickets,
            [maHoaDon]: {
              error: true,
              message: "Không có mã điểm danh",
            },
          },
        });
        return;
      }

      const cacheKey = `${maDiemDanh}_${maHoaDon}`;

      // Check cache trước
      if (!forceRefresh && state.ticketCache[cacheKey]) {
        console.log("📦 Sử dụng cache cho ticket:", cacheKey);
        updateState({
          tickets: {
            ...state.tickets,
            [maHoaDon]: state.ticketCache[cacheKey],
          },
        });
        return;
      }

      try {
        // Set loading state cho vé cụ thể
        updateState({
          loadingTickets: { ...state.loadingTickets, [maHoaDon]: true },
        });

        console.log(
          " Gọi API lấy thông tin vé:",
          `${API_BASE}/diemdanh/get/${maDiemDanh}`
        );
        console.log(
          " Token sử dụng:",
          currentToken ? "có token" : "không có token"
        );
        console.log(" Headers:", {
          Cookie: `token=${currentToken}`,
          "Content-Type": "application/json",
        });

        // Thử format tương tự fetchCauHoi
        const res = await axios.get(`${API_BASE}/diemdanh/get/${maDiemDanh}`, {
          headers: {
            Cookie: `token=${currentToken}`,
            "Content-Type": "application/json",
          },
          withCredentials: true,
        });

        const ticketData = res.data;
        console.log(" Dữ liệu vé trả về:", JSON.stringify(ticketData, null, 2));

        updateState({
          ticketCache: { ...state.ticketCache, [cacheKey]: ticketData },
          tickets: { ...state.tickets, [maHoaDon]: ticketData },
          loadingTickets: { ...state.loadingTickets, [maHoaDon]: false },
        });
      } catch (err) {
        console.error(" Lỗi khi gọi API lấy thông tin vé:", err);
        console.error(" Chi tiết lỗi:", {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          maDiemDanh: maDiemDanh,
          url: `${API_BASE}/diemdanh/get/${maDiemDanh}`,
          tokenExists: !!currentToken,
        });

        // Nếu lỗi 403, thử refresh token và gọi lại
        if (err.response?.status === 403) {
          console.log(" Thử refresh token và gọi lại API...");
          try {
            const freshToken = await AsyncStorage.getItem("token");
            if (freshToken && freshToken !== currentToken) {
              console.log("Có token mới, thử gọi lại API");
              updateState({ token: freshToken });
              // Gọi lại function với token mới
              setTimeout(
                () => fetchTicketInfo(maDiemDanh, maHoaDon, true),
                100
              );
              return;
            }
          } catch (tokenErr) {
            console.error(" Lỗi khi refresh token:", tokenErr);
          }
        }

        // Xử lý lỗi tương tự như fetchCauHoi
        const errorText =
          err.response?.status === 404
            ? "Không tìm thấy thông tin điểm danh"
            : err.response?.status === 403
            ? "Không có quyền truy cập thông tin điểm danh. Vui lòng đăng nhập lại."
            : "Lỗi khi tải thông tin điểm danh";

        const errorData = {
          error: true,
          message: errorText,
        };

        updateState({
          ticketCache: { ...state.ticketCache, [cacheKey]: errorData },
          tickets: { ...state.tickets, [maHoaDon]: errorData },
          loadingTickets: { ...state.loadingTickets, [maHoaDon]: false },
        });
      }
    },
    [state.token, state.ticketCache, state.tickets, state.loadingTickets]
  );

  const fetchCauHoi = useCallback(
    async (maSuKien, maHoaDon, forceRefresh = false) => {
      const currentToken = state.token || (await fetchToken());
      if (!currentToken) return;

      const cacheKey = `${maSuKien}_${maHoaDon}`;

      if (!forceRefresh && state.questionCache[cacheKey]) {
        updateState({
          questions: {
            ...state.questions,
            [maHoaDon]: state.questionCache[cacheKey],
          },
        });
        return;
      }

      try {
        const res = await axios.get(
          `${API_BASE}/cauhoi/get/sukien/${maSuKien}`,
          {
            headers: {
              Cookie: `token=${currentToken}`,
              "Content-Type": "application/json",
            },
            withCredentials: true,
          }
        );

        const questionText = res.data?.noiDungCauHoi
          ? "Câu hỏi của bạn: " + res.data.noiDungCauHoi
          : "Bạn đã không đặt câu hỏi cho sự kiện này";

        updateState({
          questionCache: { ...state.questionCache, [cacheKey]: questionText },
          questions: { ...state.questions, [maHoaDon]: questionText },
        });
      } catch (err) {
        const noQuestionText =
          err.response?.status === 404
            ? "Chưa có câu hỏi cho sự kiện này"
            : "Lỗi khi tải câu hỏi.";

        updateState({
          questionCache: { ...state.questionCache, [cacheKey]: noQuestionText },
          questions: { ...state.questions, [maHoaDon]: noQuestionText },
        });
      }
    },
    [state.token, state.questionCache, state.questions, fetchToken]
  );

  const debouncedValidation = useCallback((text) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(() => {
      if (text.length > MAX_QUESTION_LENGTH) {
        Alert.alert(
          "Cảnh báo",
          `Câu hỏi không được vượt quá ${MAX_QUESTION_LENGTH} ký tự.`
        );
      }
    }, DEBOUNCE_DELAY);
  }, []);

  const handleQuestionTextChange = useCallback(
    (text, maHoaDon) => {
      const trimmedText = text.slice(0, MAX_QUESTION_LENGTH);
      updateState({
        questionText: { ...state.questionText, [maHoaDon]: trimmedText },
      });
      debouncedValidation(text);
    },
    [state.questionText, debouncedValidation]
  );

  const showConfirmSubmit = useCallback(
    (maDangKy, maHoaDon) => {
      const content = state.questionText[maHoaDon];

      if (!content?.trim()) {
        Alert.alert("Lỗi", "Vui lòng nhập nội dung câu hỏi.");
        return;
      }

      updateState({
        confirmData: { maDangKy, maHoaDon, content: content.trim() },
        showConfirmModal: true,
      });
    },
    [state.questionText]
  );

  const handleSubmitQuestion = useCallback(async () => {
    if (!state.confirmData) return;

    const { maDangKy, maHoaDon, content } = state.confirmData;
    const currentToken = state.token || (await fetchToken());
    if (!currentToken) return;

    updateState({
      submittingQuestion: { ...state.submittingQuestion, [maHoaDon]: true },
      showConfirmModal: false,
    });

    try {
      const res = await axios.post(
        `${API_BASE}/cauhoi/${maDangKy}/add`,
        { cauHoi: content },
        {
          headers: {
            "Content-Type": "application/json",
            Cookie: `token=${currentToken}`,
          },
          withCredentials: true,
        }
      );

      Alert.alert("Thành công", "Câu hỏi đã gửi thành công.");

      const newQuestionText = "Câu hỏi của bạn: " + content;
      const cacheKey = `${maDangKy}_${maHoaDon}`;

      updateState({
        questionCache: { ...state.questionCache, [cacheKey]: newQuestionText },
        questions: { ...state.questions, [maHoaDon]: newQuestionText },
        showQuestionForm: { ...state.showQuestionForm, [maHoaDon]: false },
        questionText: { ...state.questionText, [maHoaDon]: "" },
      });
    } catch (err) {
      const errorMessages = {
        404: "Không tìm thấy sự kiện để gửi câu hỏi.",
        400: "Sự kiện đang diễn ra hoặc đã kết thúc không thể đặt câu hỏi.",
        429: "Bạn đang gửi câu hỏi quá nhanh. Vui lòng thử lại sau.",
      };

      const message =
        errorMessages[err.response?.status] || "Không thể gửi câu hỏi.";
      Alert.alert("Lỗi", message);
    } finally {
      updateState({
        submittingQuestion: { ...state.submittingQuestion, [maHoaDon]: false },
        confirmData: null,
      });
    }
  }, [
    state.token,
    state.confirmData,
    state.submittingQuestion,
    state.questionCache,
    state.questions,
    state.showQuestionForm,
    state.questionText,
    fetchToken,
  ]);

  const toggleDropdown = useCallback(
    (order) => {
      console.log("🔽 Toggle dropdown cho order:", {
        maHoaDon: order.maHoaDon,
        tenSuKien: order.tenSuKien,
        maDiemDanh: order.maDiemDanh,
        trangThaiHoaDon: order.trangThaiHoaDon,
      });

      const isExpanding = state.expanded !== order.maHoaDon;
      updateState({ expanded: isExpanding ? order.maHoaDon : null });

      if (isExpanding && order.trangThaiHoaDon === "Đã thanh toán") {
        // Fetch câu hỏi nếu chưa có
        if (!state.questions[order.maHoaDon]) {
          console.log(" Fetch câu hỏi cho order:", order.maHoaDon);
          fetchCauHoi(order.maSuKien, order.maHoaDon);
        }

        // Fetch thông tin vé nếu có maDiemDanh và chưa có thông tin vé
        if (order.maDiemDanh && !state.tickets[order.maHoaDon]) {
          console.log(
            " Fetch thông tin vé cho order:",
            order.maHoaDon,
            "với maDiemDanh:",
            order.maDiemDanh
          );
          fetchTicketInfo(order.maDiemDanh, order.maHoaDon);
        } else if (!order.maDiemDanh) {
          console.warn(" Order không đơn hàng:", order.maHoaDon);
        }
      }
    },
    [
      state.expanded,
      state.questions,
      state.tickets,
      fetchCauHoi,
      fetchTicketInfo,
    ]
  );

  const handlePageChange = useCallback(
    (newPage) => {
      if (newPage >= 0 && newPage < state.totalPages) {
        fetchOrders(newPage);
      }
    },
    [state.totalPages, fetchOrders]
  );

  const onRefresh = useCallback(() => {
    updateState({
      questionCache: {},
      questions: {},
      ticketCache: {}, // Clear ticket cache khi refresh
      tickets: {},
      loadingTickets: {},
    });
    fetchOrders(0, true);
  }, [fetchOrders]);

  const toggleQuestionForm = useCallback(
    (maHoaDon, show) => {
      const updates = {
        showQuestionForm: { ...state.showQuestionForm, [maHoaDon]: show },
      };

      if (!show) {
        updates.questionText = { ...state.questionText, [maHoaDon]: "" };
      }

      updateState(updates);
    },
    [state.showQuestionForm, state.questionText]
  );

  const closeModal = useCallback(() => {
    updateState({ showConfirmModal: false, confirmData: null });
  }, []);

  // Initialize
  useEffect(() => {
    const initialize = async () => {
      const currentToken = await fetchToken();
      if (currentToken) fetchOrders(0);
    };

    initialize();

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  // Utility functions
  const formatCurrency = (amount) => amount.toLocaleString("vi-VN") + " VND";
  const formatDate = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleString("vi-VN") : "N/A";

  const getBadgeStyle = (status) => {
    const badgeStyles = {
      "Chưa thanh toán": [styles.badge, styles.badgePending],
      "Đã thanh toán": [styles.badge, styles.badgePaid],
      "Đã hủy": [styles.badge, styles.badgeCancelled],
    };
    return badgeStyles[status] || [styles.badge];
  };

  const getCharacterCount = (maHoaDon) => {
    const text = state.questionText[maHoaDon] || "";
    return `${text.length}/${MAX_QUESTION_LENGTH}`;
  };

  const isCharacterLimitNear = (maHoaDon) => {
    const text = state.questionText[maHoaDon] || "";
    return text.length > MAX_QUESTION_LENGTH * 0.8;
  };

  const hasExistingQuestion = (maHoaDon) => {
    const question = state.questions[maHoaDon];
    return (
      question &&
      !question.includes("không đặt câu hỏi") &&
      !question.includes("Chưa có câu hỏi")
    );
  };

  // Component hiển thị thông tin vé
  const renderTicketInfo = (order) => {
    const ticket = state.tickets[order.maHoaDon];
    const isLoading = state.loadingTickets[order.maHoaDon];

    // Debug log
    console.log("Render ticket info:", {
      maHoaDon: order.maHoaDon,
      maDiemDanh: order.maDiemDanh,
      isLoading,
      ticket: ticket ? "có dữ liệu" : "không có dữ liệu",
    });

    if (isLoading) {
      return (
        <View style={styles.ticketContainer}>
          <Text style={styles.ticketTitle}>Thông tin vé</Text>
          <View style={styles.ticketLoading}>
            <ActivityIndicator size="small" color="#007bff" />
            <Text style={styles.ticketLoadingText}>
              Đang tải thông tin vé...
            </Text>
          </View>
        </View>
      );
    }

    if (!ticket) {
      return (
        <View style={styles.ticketContainer}>
          <Text style={styles.ticketTitle}>Thông tin vé</Text>
          <Text style={styles.ticketNoData}>
            {order.maDiemDanh
              ? "Đang tải thông tin vé..."
              : "Không có mã điểm danh"}
          </Text>
        </View>
      );
    }

    if (ticket.error) {
      return (
        <View style={styles.ticketContainer}>
          <Text style={styles.ticketTitle}>Thông tin vé</Text>
          <Text style={styles.ticketError}>{ticket.message}</Text>
        </View>
      );
    }

    return (
      <View style={styles.ticketContainer}>
        <Text style={styles.ticketTitle}>Vé tham dự</Text>
        <View style={styles.ticketDetails}>
          <Text style={styles.ticketInfo}>
            <Text>Sự kiện: {order.tenSuKien}</Text>
          </Text>
          <Text style={styles.ticketInfo}>
            Họ tên khách hàng: {ticket.tenKhachHang || "N/A"}
          </Text>
          <Text style={styles.ticketInfo}>
            Ngày đặt: {formatDate(ticket.ngayTaoVe)}
          </Text>
          <Text style={styles.ticketInfo}>
            Vị trí ghế ngồi: {ticket.viTriGheNgoi || "N/A"}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={state.refreshing} onRefresh={onRefresh} />
      }
    >
      {state.loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : state.orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Bạn chưa có hóa đơn nào.</Text>
        </View>
      ) : (
        <View style={styles.ordersList}>
          {state.orders.map((order) => (
            <View key={order.maHoaDon} style={styles.orderCard}>
              <TouchableOpacity
                style={styles.orderHeader}
                onPress={() => toggleDropdown(order)}
                activeOpacity={0.7}
              >
                <View style={styles.orderSummary}>
                  <Text style={styles.orderTitle}>{order.tenSuKien}</Text>
                  <Text style={styles.orderInfo}>
                    Tổng tiền: {formatCurrency(order.tongTien)}
                  </Text>
                  <Text style={styles.orderInfo}>
                    Khách hàng: {order.tenKhachHang}
                  </Text>
                  {order.thoiGianThanhCong && (
                    <Text style={styles.orderInfo}>
                      Thanh toán: {formatDate(order.thoiGianThanhCong)}
                    </Text>
                  )}
                  <View style={getBadgeStyle(order.trangThaiHoaDon)}>
                    <Text style={styles.badgeText}>
                      {order.trangThaiHoaDon}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderToggle}>
                  {state.expanded === order.maHoaDon ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>

              {state.expanded === order.maHoaDon && (
                <View style={styles.orderDetails}>
                  {order.trangThaiHoaDon === "Đã thanh toán" ? (
                    <View>
                      {order.maDiemDanh ? (
                        renderTicketInfo(order)
                      ) : (
                        <View style={styles.ticketContainer}>
                          <Text style={styles.ticketTitle}>Thông tin vé</Text>
                          <Text style={styles.ticketNoData}>
                            Hóa đơn này không có thông tin điểm danh
                          </Text>
                        </View>
                      )}

                      {/* Phần câu hỏi */}
                      <View style={styles.questionSection}>
                        {hasExistingQuestion(order.maHoaDon) ? (
                          <View style={styles.existingQuestionContainer}>
                            <Text style={styles.existingQuestion}>
                              {state.questions[order.maHoaDon]}
                            </Text>
                          </View>
                        ) : (
                          <View>
                            {!state.showQuestionForm[order.maHoaDon] ? (
                              <TouchableOpacity
                                style={styles.askQuestionButton}
                                onPress={() =>
                                  toggleQuestionForm(order.maHoaDon, true)
                                }
                              >
                                <Text style={styles.askQuestionButtonText}>
                                  Đặt câu hỏi cho sự kiện này
                                </Text>
                              </TouchableOpacity>
                            ) : (
                              <View style={styles.questionForm}>
                                <Text style={styles.questionFormTitle}>
                                  Gửi câu hỏi cho sự kiện:
                                </Text>
                                <TextInput
                                  style={styles.questionInput}
                                  multiline
                                  numberOfLines={4}
                                  placeholder="Hãy đặt câu hỏi của bạn về sự kiện..."
                                  value={
                                    state.questionText[order.maHoaDon] || ""
                                  }
                                  onChangeText={(text) =>
                                    handleQuestionTextChange(
                                      text,
                                      order.maHoaDon
                                    )
                                  }
                                  editable={
                                    !state.submittingQuestion[order.maHoaDon]
                                  }
                                  maxLength={MAX_QUESTION_LENGTH}
                                />
                                <Text
                                  style={[
                                    styles.characterCount,
                                    isCharacterLimitNear(order.maHoaDon) &&
                                      styles.characterCountWarning,
                                  ]}
                                >
                                  {getCharacterCount(order.maHoaDon)}
                                </Text>
                                <View style={styles.questionActions}>
                                  <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={() =>
                                      toggleQuestionForm(order.maHoaDon, false)
                                    }
                                    disabled={
                                      state.submittingQuestion[order.maHoaDon]
                                    }
                                  >
                                    <Text style={styles.cancelButtonText}>
                                      Hủy
                                    </Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    style={[
                                      styles.submitButton,
                                      state.submittingQuestion[
                                        order.maHoaDon
                                      ] && styles.submitButtonDisabled,
                                    ]}
                                    onPress={() =>
                                      showConfirmSubmit(
                                        order.maDangKy,
                                        order.maHoaDon
                                      )
                                    }
                                    disabled={
                                      state.submittingQuestion[order.maHoaDon]
                                    }
                                  >
                                    <Text style={styles.submitButtonText}>
                                      {state.submittingQuestion[order.maHoaDon]
                                        ? "Đang gửi..."
                                        : "Gửi câu hỏi"}
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.noQuestionText}>
                      Chỉ có thể xem thông tin vé và đặt câu hỏi cho hóa đơn đã
                      thanh toán
                    </Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      {/* Pagination */}
      {state.totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[
              styles.pageButton,
              state.page === 0 && styles.pageButtonDisabled,
            ]}
            onPress={() => handlePageChange(state.page - 1)}
            disabled={state.page === 0}
          >
            <Text
              style={[
                styles.pageButtonText,
                state.page === 0 && styles.pageButtonTextDisabled,
              ]}
            >
              Trang trước
            </Text>
          </TouchableOpacity>

          <Text style={styles.currentPage}>
            Trang {state.page + 1} / {state.totalPages}
          </Text>

          <TouchableOpacity
            style={[
              styles.pageButton,
              state.page >= state.totalPages - 1 && styles.pageButtonDisabled,
            ]}
            onPress={() => handlePageChange(state.page + 1)}
            disabled={state.page >= state.totalPages - 1}
          >
            <Text
              style={[
                styles.pageButtonText,
                state.page >= state.totalPages - 1 &&
                  styles.pageButtonTextDisabled,
              ]}
            >
              Trang sau
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Confirmation Modal */}
      <Modal
        visible={state.showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Xác nhận gửi câu hỏi</Text>
            <Text style={styles.modalText}>
              Bạn có chắc chắn muốn gửi câu hỏi này không?
            </Text>
            {state.confirmData && (
              <Text style={styles.modalQuestionPreview}>
                "{state.confirmData.content}"
              </Text>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={closeModal}
              >
                <Text style={styles.modalCancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmButton}
                onPress={handleSubmitQuestion}
              >
                <Text style={styles.modalConfirmButtonText}>Xác nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingVertical: 100,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    backgroundColor: "#007bff",
    padding: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  ordersList: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  orderSummary: {
    flex: 1,
  },
  orderTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  orderInfo: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  badgePending: {
    backgroundColor: "#ffc107",
  },
  badgePaid: {
    backgroundColor: "#28a745",
  },
  badgeCancelled: {
    backgroundColor: "#dc3545",
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  orderToggle: {
    fontSize: 16,
    color: "#007bff",
    marginLeft: 16,
  },
  orderDetails: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    padding: 16,
  },
  questionSection: {
    minHeight: 50,
  },
  existingQuestionContainer: {
    position: "relative",
  },
  existingQuestion: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
  },
  refreshButton: {
    backgroundColor: "#6c757d",
    padding: 8,
    borderRadius: 6,
    alignSelf: "flex-end",
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  askQuestionButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  askQuestionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  questionForm: {
    marginTop: 8,
  },
  questionFormTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  questionInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
    minHeight: 100,
    backgroundColor: "#fff",
  },
  characterCount: {
    fontSize: 12,
    color: "#666",
    textAlign: "right",
    marginTop: 4,
    marginBottom: 8,
  },
  characterCountWarning: {
    color: "#dc3545",
    fontWeight: "bold",
  },
  questionActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#6c757d",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  submitButton: {
    flex: 1,
    backgroundColor: "#28a745",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  noQuestionText: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
    textAlign: "center",
    padding: 12,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pageButton: {
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  pageButtonDisabled: {
    backgroundColor: "#ccc",
  },
  pageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  pageButtonTextDisabled: {
    color: "#999",
  },
  currentPage: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "85%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  modalText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 12,
    textAlign: "center",
  },
  modalQuestionPreview: {
    fontSize: 14,
    color: "#333",
    fontStyle: "italic",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: "#6c757d",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  modalCancelButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: "#28a745", // Màu xanh xác nhận
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 8,
  },
  modalConfirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  // Styles cho phần hiển thị vé
  ticketContainer: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderLeft: 4,
    borderLeftColor: "#28a745",
  },

  ticketTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
    paddingBottom: 5,
  },

  ticketDetails: {
    paddingLeft: 5,
  },

  ticketInfo: {
    fontSize: 14,
    color: "#555",
    marginBottom: 6,
    lineHeight: 20,
  },

  ticketLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
  },

  ticketLoadingText: {
    marginLeft: 10,
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },

  ticketNoData: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 10,
  },

  ticketError: {
    fontSize: 14,
    color: "#dc3545",
    textAlign: "center",
    paddingVertical: 10,
    backgroundColor: "#f8d7da",
    borderRadius: 4,
    paddingHorizontal: 10,
  },

  // Cập nhật style cho questionSection để có khoảng cách phù hợp
  questionSection: {
    marginTop: 10, // Thêm margin-top để tách biệt với phần vé
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#e9ecef",
  },
});
