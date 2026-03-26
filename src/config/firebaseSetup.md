# Firebase setup for React Native (direct Firestore)

1. Create a Firebase project and add Android + iOS apps.
2. Download `google-services.json` into `android/app/`.
3. Download `GoogleService-Info.plist` into `ios/Stockmate/`.
4. Run iOS pods:
   - `cd ios && pod install && cd ..`
5. Enable Cloud Firestore in Firebase Console.
6. Deploy rules and indexes:
   - `firebase deploy --only firestore:rules,firestore:indexes`

This app uses `@react-native-firebase/app` + `@react-native-firebase/firestore`,
so config is loaded from native platform files (no Expo, no web SDK).
