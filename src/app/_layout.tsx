import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "../global.css";
import { Slot, Tabs } from "expo-router";
import { Icon } from 'react-native-paper'
import { Text } from "react-native";
import { SQLiteProvider } from "expo-sqlite";
import { initTable } from "@/db";

export default function Layout() {
  return (
    <SQLiteProvider databaseName="dafds.db" onInit={(db) => initTable(db)}>
      <SafeAreaProvider>
        <SafeAreaView className="flex flex-1">
          <Text className="text-3xl text-center font-bold">EXPENSE TRACKER</Text>
          <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: "purple" }} >
            <Tabs.Screen name="index" options={{
              headerTitle: "home",
              tabBarIcon: ({ color, focused }) => (
                <Icon size={24} color={color} source={focused ? "home" : "home-outline"}
                />)
            }} />
            <Tabs.Screen name="form" options={{
              tabBarIcon: ({ color, focused }) => (
                <Icon size={24} color={color} source={focused ? "home" : "home-outline"}
                />)
            }} />
            <Tabs.Screen name="trash" options={{
              tabBarIcon: ({ color, focused }) => (
                <Icon size={24} color={color} source={focused ? "home" : "home-outline"}
                />)
            }} />
            <Tabs.Screen name="syns" options={{
              tabBarIcon: ({ color, focused }) => (
                <Icon size={24} color={color} source={focused ? "home" : "home-outline"}
                />)
            }} />
            <Tabs.Screen name="static" options={{
              tabBarLabel: "Thống kê",
              tabBarIcon: ({ color, focused }) => (
                <Icon size={24} color={color} source={focused ? "chart-bar" : "chart-bar"}
                />)
            }} />
          </Tabs>
        </SafeAreaView>
      </SafeAreaProvider>
    </SQLiteProvider>
  )
}
