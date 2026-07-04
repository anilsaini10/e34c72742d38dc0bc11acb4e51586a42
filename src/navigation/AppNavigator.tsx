import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector, selectIsLoggedIn, selectUserRole } from '../redux/hooks';
import { SCREEN_NAMES } from '../types';
import { OWNER_TABS, STAFF_TABS } from './tabConfig';
import BottomTabBar from './BottomTabBar';

import LoginScreen           from '../screens/Auth/Login/LoginScreen';
import RegisterScreen        from '../screens/Auth/Register/RegisterScreen';
import JoinWithCodeScreen    from '../screens/Auth/Register/JoinWithCodeScreen';
import OwnerDashboardScreen  from '../screens/Owner/Dashboard/OwnerDashboardScreen';
import AddMemberScreen       from '../screens/Owner/AddMember/AddMemberScreen';
import MarkAttendanceScreen  from '../screens/Owner/Attendance/MarkAttendanceScreen';
import SalaryReportScreen    from '../screens/Owner/Salary/SalaryReportScreen';
import StaffDashboardScreen  from '../screens/Staff/Dashboard/StaffDashboardScreen';
import MemberDetailScreen  from '../screens/Owner/MemberDetail';
import EditMemberScreen    from '../screens/Owner/MemberDetail/EditMemberDetails';
import OwnerProfileScreen   from '../screens/Owner/Profile';
import TeamsScreen          from '../screens/Owner/Teams';
import MyAttendanceScreen  from '../screens/Staff/Attendance';
import MySalaryScreen      from '../screens/Staff/Salary';
import StaffProfileScreen  from '../screens/Staff/Profile';
import {
  AttendanceListScreen, SitesScreen,
} from '../screens/placeholders';

const Stack      = createNativeStackNavigator();
const NO_HEADER  = { headerShown: false } as const;
const NO_ANIM    = { headerShown: false, animation: 'none' as const };

const OWNER_TAB_SET = new Set(OWNER_TABS.map(t => t.screenName));
const STAFF_TAB_SET = new Set(STAFF_TABS.map(t => t.screenName));

// Route keys are "ScreenName-uniqueId"; split to get just the name.
const routeNameFromKey = (key: string | undefined) => key?.split('-')[0] ?? '';

const AuthStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name={SCREEN_NAMES.Login}        component={LoginScreen} />
    <Stack.Screen name={SCREEN_NAMES.Register}     component={RegisterScreen} />
    <Stack.Screen name={SCREEN_NAMES.JoinWithCode} component={JoinWithCodeScreen} />
  </Stack.Navigator>
);

const OwnerStack = () => {
  const [active, setActive] = useState<string>(SCREEN_NAMES.OwnerDashboard);

  return (
    <View style={styles.flex}>
      <Stack.Navigator
        screenOptions={NO_HEADER}
        initialRouteName={SCREEN_NAMES.OwnerDashboard}
        screenListeners={{ focus: e => setActive(routeNameFromKey(e.target)) }}
      >
        <Stack.Screen name={SCREEN_NAMES.OwnerDashboard} component={OwnerDashboardScreen}  options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.MarkAttendance} component={MarkAttendanceScreen}  options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.SalaryReport}   component={SalaryReportScreen}    options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.Sites}          component={SitesScreen}           options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.Teams}          component={TeamsScreen}           options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.OwnerProfile}   component={OwnerProfileScreen}    options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.AddMember}      component={AddMemberScreen}       options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.MemberDetail}   component={MemberDetailScreen}    options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.EditMember}    component={EditMemberScreen}       options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.AttendanceList} component={AttendanceListScreen}  options={NO_HEADER} />
      </Stack.Navigator>
      {OWNER_TAB_SET.has(active) && <BottomTabBar tabs={OWNER_TABS} activeRoute={active} />}
    </View>
  );
};

const StaffStack = () => {
  const [active, setActive] = useState<string>(SCREEN_NAMES.StaffDashboard);

  return (
    <View style={styles.flex}>
      <Stack.Navigator
        screenOptions={NO_HEADER}
        initialRouteName={SCREEN_NAMES.StaffDashboard}
        screenListeners={{ focus: e => setActive(routeNameFromKey(e.target)) }}
      >
        <Stack.Screen name={SCREEN_NAMES.StaffDashboard} component={StaffDashboardScreen} options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.MyAttendance}   component={MyAttendanceScreen}   options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.MySalary}       component={MySalaryScreen}       options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.StaffProfile}   component={StaffProfileScreen}   options={NO_ANIM} />
      </Stack.Navigator>
      {STAFF_TAB_SET.has(active) && <BottomTabBar tabs={STAFF_TABS} activeRoute={active} />}
    </View>
  );
};

const RootNavigator = () => {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const userRole   = useAppSelector(selectUserRole);
  if (!isLoggedIn) return <AuthStack />;
  switch (userRole) {
    case 'owner': return <OwnerStack />;
    case 'staff': return <StaffStack />;
    default:      return <AuthStack />;
  }
};

const AppNavigator = () => (
  <NavigationContainer>
    <RootNavigator />
  </NavigationContainer>
);

const styles = StyleSheet.create({ flex: { flex: 1 } });
export default AppNavigator;
