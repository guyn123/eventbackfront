// IMPORT CÁC THƯ VIỆN CẦN THIẾT
import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

//  IMPORT CÁC MÀN HÌNH CHÍNH
import HomeS from "./Home";
import EventE from "./Event";
import AboutA from "./About";
import ContactCC from "./Contact";
import ProfilePP from "./Profilechung/Profile";
import AccountA from "./Account";
import EventDetail from "./EventDetail";
import DKEvent from "./DKEvent/EventRegister";
import SplashScreen from "./SplashScreen";

//  IMPORT CÁC MÀN HÌNH PHỤ TRONG PROFILE
import PersonalInfo from "./Profilechung/PersonalInfo";
import ChangePassword from "./Profilechung/ChangePassword";
import OrderHistory from "./Profilechung/OrderHistory";

// TẠO CÁC NAVIGATOR
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

export default function App() {
  //  STATE CHUNG CỦA ỨNG DỤNG
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([
    { username: "admin", password: "123456" },
  ]);

  const addOrder = (order) => {
    setOrders((prev) => [...prev, order]);
  };

  //TABS CHÍNH CỦA ỨNG DỤNG
  const QuayLai = () => (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#007bff",
        tabBarInactiveTintColor: "#888",
        tabBarIcon: ({ color, size }) => {
          let iconName;
          switch (route.name) {
            case "Home":
              iconName = "home";
              break;
            case "Event":
              iconName = "calendar";
              break;
            case "About":
              iconName = "information-circle";
              break;
            case "Contact":
              iconName = "call";
              break;
            case "Profile":
              iconName = "person";
              break;
            default:
              iconName = "help";
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      {/* Màn hình Trang chủ */}
      <Tab.Screen
        name="Home"
        children={() => <HomeS isLoggedIn={isLoggedIn} username={username} />}
        options={{ title: "Trang chủ" }}
      />

      {/* Màn hình Sự kiện */}
      <Tab.Screen
        name="Event"
        children={() => <EventE isLoggedIn={isLoggedIn} username={username} />}
        options={{ title: "Sự kiện" }}
      />

      {/* Màn hình Giới thiệu */}
      <Tab.Screen
        name="About"
        component={AboutA}
        options={{ title: "Giới thiệu" }}
      />

      {/* Màn hình Liên hệ */}
      <Tab.Screen
        name="Contact"
        component={ContactCC}
        options={{ title: "Liên hệ" }}
      />

      {/* Màn hình Tôi (Profile / Đăng nhập) */}
      <Tab.Screen
        name="Profile"
        children={() =>
          isLoggedIn ? (
            <ProfilePP
              username={username}
              onLogout={() => {
                setIsLoggedIn(false);
                setUsername("");
              }}
              externalOrders={orders}
            />
          ) : (
            <AccountA
              setIsLoggedIn={setIsLoggedIn}
              setUsername={setUsername}
              users={users}
              setUsers={setUsers}
            />
          )
        }
        options={{ title: "Tôi" }}
      />
    </Tab.Navigator>
  );

  // STACK CHÍNH GỒM SPLASH + TABS + CÁC MÀN HÌNH PHỤ =
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* Màn hình Splash */}
        <Stack.Screen name="Splash" component={SplashScreen} />

        {/* Tabs chính */}
        <Stack.Screen name="Quaylai" component={QuayLai} />

        {/* Màn hình Đăng nhập */}
        <Stack.Screen name="Account">
          {() => (
            <AccountA
              setIsLoggedIn={setIsLoggedIn}
              setUsername={setUsername}
              users={users}
              setUsers={setUsers}
            />
          )}
        </Stack.Screen>

        {/* Màn hình Chi tiết sự kiện */}
        <Stack.Screen
          name="EventDetail"
          children={({ route }) => (
            <EventDetail route={route} username={username} />
          )}
          options={{ headerShown: true, title: "Chi tiết sự kiện" }}
        />

        {/* Màn hình Đăng ký sự kiện */}
        <Stack.Screen
          name="DKEvent"
          children={({ route }) => (
            <DKEvent
              route={route}
              username={username}
              isLoggedIn={isLoggedIn}
              addOrder={addOrder}
            />
          )}
          options={{ headerShown: true, title: "Đăng ký sự kiện" }}
        />

        {/* Màn hình Thông tin cá nhân */}
        <Stack.Screen
          name="PersonalInfo"
          component={PersonalInfo}
          options={{ headerShown: true, title: "Thông tin cá nhân" }}
        />

        {/* Màn hình Đổi mật khẩu */}
        <Stack.Screen
          name="ChangePassword"
          component={ChangePassword}
          options={{ headerShown: true, title: "Đổi mật khẩu" }}
        />

        {/* Màn hình Lịch sử giao dịch */}
        <Stack.Screen
          name="OrderHistory"
          component={OrderHistory}
          options={{ headerShown: true, title: "Lịch sử giao dịch" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
// KẾT THÚC MÃ ỨNG DỤNG
