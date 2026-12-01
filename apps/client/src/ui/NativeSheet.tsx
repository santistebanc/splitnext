import type { ReactNode } from 'react';

/** How tall a native sheet rests: as tall as what it holds, half the screen and up, or the whole screen. */
export type SheetSize = 'fit' | 'half' | 'full';

export type NativeSheetProps = {
  open: boolean;
  size: SheetSize;
  /** Keeps it up when swiped away, as while what it holds is being saved. */
  busy?: boolean | undefined;
  /** The person swiped it away or tapped outside it. */
  onDismiss: () => void;
  children: ReactNode;
};

/** The web draws its own drawers and pages; only iOS and Android present native sheets. */
export const nativeSheets = false;

export function NativeSheet(_props: NativeSheetProps): ReactNode {
  return null;
}
