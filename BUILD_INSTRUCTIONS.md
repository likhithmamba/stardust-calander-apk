# Build & Preview Instructions

You have two main ways to see your app: **Development Preview** (for testing) and **Production Build** (final APK).

## 1. Development Preview (Fastest)
Use this to test changes instantly.

### Option A: On your real Android phone
1.  Download **Expo Go** from the Google Play Store on your Android device.
2.  In your terminal, run:
    ```bash
    npx expo start
    ```
3.  Scan the QR code shown in the terminal using the Expo Go app.

### Option B: On an Emulator (PC)
1.  Ensure you have **Android Studio** installed and a virtual device running.
2.  In your terminal, run:
    ```bash
    npx expo start --android
    ```

---

## 2. Generate Standalone APK (for installing)
If you want the actual `.apk` file to install or share without Expo Go.

### Method: Prebuild & Run (Local)
This generates the native Android project and builds it locally. **Requires Android Studio & Java SDK**.

1.  **Generate Native Code**:
    ```bash
    npx expo prebuild
    ```
2.  **Build and Run on Emulator/Device**:
    ```bash
    npx expo run:android
    ```
3.  **Build Release APK** (Advanced):
    To get the actual `.apk` file output:
    ```bash
    cd android
    ./gradlew assembleRelease
    ```
    The APK will be located at: `android/app/build/outputs/apk/release/app-release.apk`

---

### Troubleshooting
- **"SDK not found"**: Make sure Android Studio is installed and the `ANDROID_HOME` environment variable is set.
- **"Networking error"**: Ensure your phone and PC are on the same Wi-Fi.
