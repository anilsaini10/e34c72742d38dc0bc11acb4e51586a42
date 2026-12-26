import './src/i18n';
import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import mobileAds from 'react-native-google-mobile-ads';
import { store } from './src/redux/store';
import { ToastProvider } from './src/components/common/Toast';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  useEffect(() => {
    mobileAds().initialize();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ToastProvider>
          <AppNavigator />
        </ToastProvider>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
