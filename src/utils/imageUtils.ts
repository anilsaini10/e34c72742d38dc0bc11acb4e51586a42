import { launchImageLibrary, launchCamera, ImagePickerResponse } from 'react-native-image-picker';

export const pickImage = (source: 'gallery' | 'camera' = 'gallery'): Promise<string | null> => {
  const options = {
    mediaType: 'photo' as const,
    maxWidth: 300,
    maxHeight: 300,
    quality: 0.7 as const,
    includeBase64: true,
  };

  return new Promise((resolve) => {
    const callback = (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorCode) {
        resolve(null);
        return;
      }
      const asset = response.assets?.[0];
      if (asset?.base64) {
        resolve(asset.base64);
      } else {
        resolve(null);
      }
    };

    if (source === 'camera') {
      launchCamera(options, callback);
    } else {
      launchImageLibrary(options, callback);
    }
  });
};

export const getImageUri = (base64: string | undefined | null): string | undefined => {
  if (!base64) return undefined;
  return `data:image/jpeg;base64,${base64}`;
};
