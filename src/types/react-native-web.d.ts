// react-native-web adds hover and focus to the Pressable state on the web.
import 'react-native';

declare module 'react-native' {
  interface PressableStateCallbackType {
    hovered?: boolean;
    focused?: boolean;
  }
}
