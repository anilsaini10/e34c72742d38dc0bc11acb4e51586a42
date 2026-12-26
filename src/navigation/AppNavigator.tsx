import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector, useAppDispatch, selectIsLoggedIn } from '../redux/hooks';
import { restoreSession } from '../redux/slices/authSlice';
import { OwnerDB, seedLocalData } from '../services/local/database';
import { SCREEN_NAMES } from '../types';
import { OWNER_TABS } from './tabConfig';
import BottomTabBar from './BottomTabBar';

import SetupScreen              from '../screens/Setup/SetupScreen';
import OwnerDashboardScreen     from '../screens/Owner/Dashboard/OwnerDashboardScreen';
import AddMemberScreen          from '../screens/Owner/AddMember/AddMemberScreen';
import MarkAttendanceScreen     from '../screens/Owner/Attendance/MarkAttendanceScreen';
import SalaryReportScreen       from '../screens/Owner/Salary/SalaryReportScreen';
import MemberDetailScreen       from '../screens/Owner/MemberDetail';
import EditMemberScreen         from '../screens/Owner/MemberDetail/EditMemberDetails';
import OwnerProfileScreen       from '../screens/Owner/Profile';
import TeamsScreen              from '../screens/Owner/Teams';
import ManageMemberTypesScreen  from '../screens/Owner/MemberTypes/ManageMemberTypesScreen';
import {
  AttendanceListScreen, SitesScreen,
} from '../screens/placeholders';

const Stack      = createNativeStackNavigator();
const NO_HEADER  = { headerShown: false } as const;
const NO_ANIM    = { headerShown: false, animation: 'none' as const };

const OWNER_TAB_SET = new Set(OWNER_TABS.map(t => t.screenName));

const routeNameFromKey = (key: string | undefined) => key?.split('-')[0] ?? '';

const OwnerStack = () => {
  const [active, setActive] = useState<string>(SCREEN_NAMES.OwnerDashboard);

  return (
    <View style={styles.flex}>
      <Stack.Navigator
        screenOptions={NO_HEADER}
        initialRouteName={SCREEN_NAMES.OwnerDashboard}
        screenListeners={{ focus: e => setActive(routeNameFromKey(e.target)) }}
      >
        <Stack.Screen name={SCREEN_NAMES.OwnerDashboard}    component={OwnerDashboardScreen}    options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.MarkAttendance}    component={MarkAttendanceScreen}    options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.SalaryReport}      component={SalaryReportScreen}      options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.Sites}             component={SitesScreen}             options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.Teams}             component={TeamsScreen}             options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.OwnerProfile}      component={OwnerProfileScreen}      options={NO_ANIM} />
        <Stack.Screen name={SCREEN_NAMES.AddMember}         component={AddMemberScreen}         options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.MemberDetail}      component={MemberDetailScreen}      options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.EditMember}        component={EditMemberScreen}        options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.AttendanceList}    component={AttendanceListScreen}    options={NO_HEADER} />
        <Stack.Screen name={SCREEN_NAMES.ManageMemberTypes} component={ManageMemberTypesScreen} options={NO_HEADER} />
      </Stack.Navigator>
      {OWNER_TAB_SET.has(active) && <BottomTabBar tabs={OWNER_TABS} activeRoute={active} />}
    </View>
  );
};

const RootNavigator = () => {
  const dispatch   = useAppDispatch();
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const owner = OwnerDB.get();
    if (owner) {
      dispatch(restoreSession(owner));
      seedLocalData(owner.id);
    }
    setChecked(true);
  }, []);

  if (!checked) return null;
  if (!isLoggedIn) {
    return (
      <Stack.Navigator screenOptions={NO_HEADER}>
        <Stack.Screen name={SCREEN_NAMES.Setup} component={SetupScreen} />
      </Stack.Navigator>
    );
  }
  return <OwnerStack />;
};

const AppNavigator = () => (
  <NavigationContainer>
    <RootNavigator />
  </NavigationContainer>
);

const styles = StyleSheet.create({ flex: { flex: 1 } });
export default AppNavigator;
