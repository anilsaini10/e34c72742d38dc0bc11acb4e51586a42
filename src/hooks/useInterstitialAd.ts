import { useEffect, useState, useCallback } from 'react';
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const adUnitId = TestIds.INTERSTITIAL;

const interstitial = InterstitialAd.createForAdRequest(adUnitId);

export const useInterstitialAd = () => {
  const [loaded, setLoaded] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setLoaded(true);
    });

    const onClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      setShown(true);
    });

    interstitial.load();

    return () => {
      onLoaded();
      onClosed();
    };
  }, []);

  const showAd = useCallback(() => {
    if (loaded && !shown) {
      interstitial.show();
    }
  }, [loaded, shown]);

  return { loaded, shown, showAd };
};
