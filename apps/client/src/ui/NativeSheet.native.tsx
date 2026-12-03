import { BottomSheet, RNHostView, type SnapPoint } from '@expo/ui';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, View, useColorScheme } from 'react-native';
import { palettes } from '../design';
import type { NativeSheetProps, SheetSize } from './NativeSheet';

export type { NativeSheetProps, SheetSize };

/** iOS and Android present editors and confirmations in their own sheets. */
export const nativeSheets = true;

const snapPoints: Record<SheetSize, SnapPoint[] | undefined> = {
  // No snap points: the sheet takes the height of what it holds.
  fit: undefined,
  half: ['half', 'full'],
  full: ['full'],
};

/**
 * A native sheet: SwiftUI's on iOS, Material's on Android, on the page color,
 * with the system's grabber, swipe to dismiss and dimmed screen behind it.
 * What it holds keeps showing while it slides away.
 */
export function NativeSheet(props: NativeSheetProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const background = palettes[scheme].background;
  const open = useRef(props.open);
  // Swiping away while busy is refused: the sheet comes back up.
  const [presentation, setPresentation] = useState(0);

  useEffect(() => { open.current = props.open; }, [props.open]);

  const keyboard = useAndroidKeyboardHeight(props.open && props.size !== 'fit');

  const dismiss = () => {
    // Closing from inside, as Cancel or Save does, also reports a dismissal.
    if (!open.current) return;

    if (props.busy) {
      setPresentation((count) => count + 1);

      return;
    }

    open.current = false;
    props.onDismiss();
  };

  const snap = snapPoints[props.size];

  return (
    <BottomSheet
      key={presentation}
      isPresented={props.open}
      onDismiss={dismiss}
      {...(snap ? { snapPoints: snap } : {})}
      contentPadding={0}
      containerColor={background}
      shouldDismissOnBackPress={!props.busy}
      shouldDismissOnClickOutside={!props.busy}
    >
      <RNHostView matchContents={props.size === 'fit' ? { vertical: true } : false}>
        <View style={[{ backgroundColor: background }, props.size === 'fit' ? null : { flex: 1, paddingBottom: keyboard }]}>{props.children}</View>
      </RNHostView>
    </BottomSheet>
  );
}

/**
 * Android's keyboard doesn't resize a tall Material sheet's window, so the
 * sheet's own bottom bar (Save) would sit behind it. Returns the height to
 * keep clear while the keyboard is up; fit sheets already rise above it.
 */
function useAndroidKeyboardHeight(active: boolean): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android' || !active) {
      setHeight(0);

      return;
    }

    const show = Keyboard.addListener('keyboardDidShow', (event) => { setHeight(event.endCoordinates.height); });
    const hide = Keyboard.addListener('keyboardDidHide', () => { setHeight(0); });

    return () => {
      show.remove();
      hide.remove();
    };
  }, [active]);

  return height;
}
