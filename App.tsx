import './src/i18n';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthLocalStorage } from './src/services/local/mmkvStorage';
import { loginSuccess } from './src/redux/slices/authSlice';

// ── Restore session on app start ──────────────────────────────
const AppWithSession = () => {
  useEffect(() => {
    const user = AuthLocalStorage?.getUser();
    const role = AuthLocalStorage?.getRole();
    if (user && role && AuthLocalStorage.isLoggedIn()) {
      store.dispatch(loginSuccess(user as any));
    }
  }, []);

  return <AppNavigator />;
};

const App = () => (
  <Provider store={store}>
    <SafeAreaProvider>
      <AppWithSession />
    </SafeAreaProvider>
  </Provider>
);

export default App;
