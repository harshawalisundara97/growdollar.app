import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import ImpactScreen from '../screens/ImpactScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AiScanScreen from '../screens/AiScanScreen';
import BottomNavigation from '../components/navigation/BottomNavigation';

const Tab = createBottomTabNavigator();

// Route names are unchanged (Home / Impact / Scan / Profile) so existing
// navigation calls keep working; labels and icons live in BottomNavigation.
export default function AppTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Impact" component={ImpactScreen} />
      <Tab.Screen name="Scan" component={AiScanScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
