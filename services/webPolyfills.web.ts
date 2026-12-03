import { Alert, type AlertButton } from 'react-native';

/**
 * react-native-web's Alert.alert does nothing, which would silently swallow
 * confirmations ("Delete this book?"). Map it onto the browser's own dialogs.
 */
export function installWebPolyfills(): void {
  Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = message ? `${title}\n\n${message}` : title;
    const list = buttons ?? [];
    if (list.length <= 1) {
      window.alert(text);
      list[0]?.onPress?.();
      return;
    }
    const cancel = list.find((b) => b.style === 'cancel');
    const actions = list.filter((b) => b !== cancel);
    // ask about each action in turn; the first one confirmed wins
    for (const action of actions) {
      const question = actions.length > 1 ? `${text}\n\n→ ${action.text ?? ''}` : text;
      if (window.confirm(question)) {
        action.onPress?.();
        return;
      }
    }
    cancel?.onPress?.();
  };
}
