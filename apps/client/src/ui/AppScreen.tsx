import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { View } from 'react-native';
import { clientErrorKind, parseInviteLink } from '@splitnext/client';
import { AppController } from '../model/controller';
import { createDispatcher } from '../model/actions';
import { defaultSubstrate } from './platform';
import { ViewTransition } from './ViewTransition';
import { SyncStatus } from './ConnectionStatus';
import { Frame } from './Frame';
import { ScreenMorph } from './ScreenMorph';
import { NativeSheet, nativeSheets } from './NativeSheet';
import { ExpenseControls, ExpenseEditor, ExpenseEditorFooter, ExpenseEditorHeader } from './ExpenseEditor';
import { AddExpenseButton } from './ExpenseList';
import { ActivityHeader, ActivityPanel } from './ActivityPanel';
import { PersonDetails, PersonHeader } from './PersonView';
import { SettleUpPlan } from './SettleUp';
import { GroupSettings, GroupSettingsFooter } from './GroupSettings';
import { GroupsFooter, GroupsHeader, GroupsView } from './GroupsView';
import { Toast } from './Toast';
import { useActivityFeed } from './useActivityFeed';
import { SettlementsFooter, SettlementsHeader, SettlementsPanel } from './SettlementsPanel';
import { GroupHeader, GroupView } from './GroupView';
import { CompactProgressContext, createCompactProgress } from './pageScroll';
import { InPlaceEditContext, createInPlaceEditStore, useEditingInPlace } from './inPlaceEdit';
import { JoinGroup, JoinGroupFooter, type JoinCalls } from './JoinGroup';
import { type NavigationEntry } from './navigation';
import { Devtools } from '../devtools/Devtools';
import { ActionsProvider, useActionCall, useActions, useUiState } from './useActionCall';
import { useCompactLayout } from './useVisibleViewport';
import { useDismissKeyboard } from './screenHost';
import { Button, ErrorMessage, Row, Skeleton, Stack, Text, colors, rules } from '../design';
import { errorMessage, useAction } from './errors';
import { BackButton, ScreenHeader } from './ScreenHeader';
import type { AppSubstrate } from './substrate';
import type { UiState } from '../model/uiState';

/** An invite link opened the app: a long link names its group, a short one only its code. */
type ScreenProps = { incomingGroupId?: string; invite?: boolean; substrate?: AppSubstrate };

type AppProps = { controller: AppController; invite?: boolean; substrate: AppSubstrate };

/** What a screen shows: a fixed header, its content, and at most one main action. */
type Screen = { header?: ReactNode; body: ReactNode; footer?: ReactNode };

type ViewName = UiState['view'];

/** The screens iOS and Android present in a sheet over the one they opened from. */
const sheetViews: readonly ViewName[] = ['expense', 'settlements', 'settle'];

function isSheetView(view: ViewName): boolean {
  return sheetViews.includes(view);
}

export function AppScreen(props: ScreenProps) {
  const substrate = props.substrate ?? defaultSubstrate;
  const [controller, setController] = useState<AppController | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [incomingInvite, setIncomingInvite] = useState(false);

  useEffect(() => {
    let current: AppController | null = null;
    let cancelled = false;

    const initialize = async () => {
      try {
        current = await substrate.createApp();

        if (cancelled) {
          current.dispose();

          return;
        }

        await current.start(substrate.lifecycle.online());
        const incoming = parseInviteLink(substrate.navigation.url());

        if (!cancelled) setIncomingInvite(Boolean(incoming));

        const code = incoming?.token;
        const joined = props.incomingGroupId ?? (code ? await current.groupWithInvite(code) : null);

        if (!cancelled && joined && (await current.openJoinedGroup(joined))) {
          substrate.navigation.enterApp();
          setController(current);

          return;
        }

        if (cancelled) current.dispose();
        else setController(current);
      } catch (cause) {
        // The screen shows a general message for unknown causes; keep the real one in the device log.
        console.error('Startup failed', cause);

        if (!cancelled)
          setError(
            errorMessage(
              cause instanceof Error ? cause : new Error('storage_unavailable'),
            ),
          );
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      current?.dispose();
    };
  }, [attempt, props.incomingGroupId, props.invite, substrate]);

  if (!controller) {
    return (
      <Frame>
        {error ? (
          <Stack gap={16} paddingTop={32}>
            <Text variant="heading">Let’s try that again</Text>
            <ErrorMessage message={error} />
            <Button
              onPress={() => {
                setError(null);
                setAttempt(attempt + 1);
              }}
            >
              Try again
            </Button>
          </Stack>
        ) : (
          <LoadingGroups />
        )}
      </Frame>
    );
  }

  return <ReadyApp controller={controller} {...props} invite={Boolean(props.invite || incomingInvite)} substrate={substrate} />;
}

/** A placeholder shaped like the groups list while local storage opens. */
export function LoadingGroups() {
  return (
    <Stack accessibilityLabel="Opening your groups…" accessibilityLiveRegion="polite" aria-busy gap={12}>
      <Row gap={12} paddingTop={24} paddingBottom={8}>
        <Skeleton width={32} height={32} radius={9} />
        <Skeleton width={110} height={22} />
      </Row>
      <View style={{ marginTop: 24, marginBottom: 8 }}>
        <Skeleton width={210} height={36} />
      </View>
      {[0, 1, 2].map((row) => (
        <Stack key={row} gap={12} paddingY={16} style={rules.above}>
          <Skeleton width="60%" height={16} />
          <Skeleton width="35%" height={12} />
        </Stack>
      ))}
    </Stack>
  );
}

/** The join screen's body and pinned button share these two calls' progress and errors. */
function WithJoinCalls(props: { children: (calls: JoinCalls) => ReactNode }) {
  const previewing = useActionCall();
  const joining = useActionCall();

  return <>{props.children({ previewing, joining })}</>;
}



/** Where the browser history entry for a screen leads back to. */
function historyEntry(ui: UiState, groupId: string | null): NavigationEntry {
  return { splitnext: true, view: ui.view, trail: ui.trail, person: ui.person, groupId };
}

/** A brief confirmation that a member was removed on this device. */
function RemovalToast() {
  const ui = useUiState();
  const removal = ui.removal;
  const actions = useActions();

  useEffect(() => {
    if (!removal) return;
    const timer = setTimeout(() => { void actions.dispatch('dismissRemoval', {}, { origin: 'timer' }); }, 8000);

    return () => clearTimeout(timer);
  }, [removal?.id]);

  return (
    <Toast
      message={removal ? `${removal.name} ${removal.hidden ? 'hidden' : 'removed'}.` : null}
    />
  );
}

function ReadyApp(props: AppProps) {
  const substrate = props.substrate;
  const mobile = useCompactLayout();
  const dismissKeyboard = useDismissKeyboard();
  const app = props.controller;
  const state = useSyncExternalStore(app.subscribe, app.snapshot, app.snapshot);

  const actions = useMemo(
    () =>
      createDispatcher(app, {
        ...substrate.actions(),
        initialLink: props.invite ? substrate.navigation.url() : '',
        seenStorage: substrate.seenStorage,
      }),
    [app],
  );

  const ui = useSyncExternalStore(
    actions.ui.subscribe,
    actions.ui.snapshot,
    actions.ui.snapshot,
  );

  // Availability also changes when a running action finishes, without any UI
  // state change, so the header's navigation must follow executions too.
  useSyncExternalStore(
    actions.executions.subscribe,
    actions.executions.snapshot,
    actions.executions.snapshot,
  );

  useEffect(() => substrate.observe?.(app, actions), [app, actions, substrate]);
  useActivityFeed(app, state);
  const initialLink = ui.join.link;

  const action = useAction();
  const connection = useAction();

  useEffect(() => {
    const online = () => {
      void app.setOnline(substrate.lifecycle.online()).catch((error) => app.reportSyncError(error));
    };

    const foreground = () => {
      if (substrate.lifecycle.online())
        void app.refresh().catch((error) => app.reportSyncError(error));
    };

    return substrate.lifecycle.subscribe(online, foreground);
  }, [app]);

  useEffect(() => {
    substrate.navigation.write(historyEntry(ui, app.snapshot().group?.group_id ?? null), 'replace');

    const back = (next: NavigationEntry) => {
      dismissKeyboard();



      void action.run(async () => {
        const outcome = await actions.dispatch(
          'restoreNavigation',
          { view: next.view, trail: next.trail, person: next.person ?? undefined, groupId: next.groupId ?? undefined },
          { origin: 'history' },
        );

        if (outcome.status === 'failed') throw new Error(outcome.error);
      });
    };

    return substrate.navigation.subscribe(back);
  }, [app]);

  useEffect(() => {
    dismissKeyboard();

    const entry = historyEntry(ui, app.snapshot().group?.group_id ?? null);

    substrate.navigation.write(entry, ui.navigation.mode === 'push' ? 'push' : 'replace');

    // Leaving the join page for a group or the groups list drops the invite URL.
    if (props.invite && ui.view === 'home') substrate.navigation.enterApp();
  }, [ui.navigation.revision]);

  const compact = useMemo(createCompactProgress, []);
  const inPlaceEdit = useMemo(createInPlaceEditStore, []);
  // While a field is edited in place, the keyboard or the field's own action finishes it.
  const editingInPlace = useEditingInPlace(inPlaceEdit);

  const group = state.group;
  const open = Boolean(group?.projected_snapshot);
  // iOS and Android present editors and Settle up in a sheet; the screen below
  // stays the one they opened from, the nearest view under them.
  const sheetView = nativeSheets && open && group && isSheetView(ui.view) ? ui.view : null;
  const view: ViewName = sheetView ? ([...ui.trail].reverse().find((entry) => !isSheetView(entry)) ?? 'home') : ui.view;
  // The sheet keeps showing what it held, as it was, while it slides away.
  const sheetHeld = useRef<{ view: ViewName; ui: UiState } | null>(null);

  if (sheetView) sheetHeld.current = { view: sheetView, ui };

  const held = sheetHeld.current;

  const sheetActions = useMemo(
    () => (held && !sheetView ? { ...actions, ui: { snapshot: () => held.ui, subscribe: () => () => {} } } : actions),
    [actions, sheetView, held],
  );

  const sheetCompact = useMemo(createCompactProgress, []);

  const pending = state.groups.reduce(
    (count, entry) => count + entry.pending_commands,
    0,
  );

  // Connection failures belong to the header icon. Keep other background and
  // navigation failures visible, including storage and protocol errors.
  const backgroundError =
    action.error ?? (state.syncError && !['network', 'offline'].includes(clientErrorKind(state.syncError)) ? errorMessage(state.syncError) : null);

  const onGroupScreen = open && (view === 'home' || view === 'invite');
  const joined = Boolean(group && !group.hidden);
  const addsExpenses = onGroupScreen && joined;

  function retry(): void {
    void connection.run(async () => {
      const outcome = await actions.dispatch('refreshGroups', {}, { origin: 'ui' });

      if (outcome.status === 'failed') throw new Error(outcome.error);
    });
  }

  function dispatch(name: 'closePanel' | 'showGroups'): void {
    void actions.dispatch(name, {}, { origin: 'ui' });
  }

  // Each screen has a fixed header, its content, and at most one main action.
  function screenFor(join: JoinCalls, view: ViewName): Screen {
    if (view === 'create')
      return {
        // New group opens upward from its button over the groups list, without leaving it.
        header: <GroupsHeader />,
        body: <GroupsView app={app} />,
        footer: <GroupsFooter app={app} />,
      };

    if (view === 'join' || view === 'rejoin') {
      const joinProps = { app, initialLink, rejoining: view === 'rejoin', ...join };

      return {
        header: <ScreenHeader start={<BackButton label="Back" disabled={!actions.availability('closePanel', {}).available} onPress={() => dispatch('closePanel')} />} />,
        body: <JoinGroup {...joinProps} />,
        footer: <JoinGroupFooter {...joinProps} />,
      };
    }

    if (!open || !group)
      return {
        header: <GroupsHeader />,
        body: <GroupsView app={app} />,
        footer: <GroupsFooter app={app} />,
      };

    switch (view) {
      case 'expense':
        return {
          header: (
            <>
              <ExpenseEditorHeader app={app} />
              <ExpenseControls />
            </>
          ),
          body: <ExpenseEditor app={app} />,
          footer: <ExpenseEditorFooter />,
        };
      case 'settlements':
        return { header: <SettlementsHeader />, body: <SettlementsPanel app={app} replica={group} />, footer: <SettlementsFooter /> };
      case 'person':
        return { header: <PersonHeader app={app} />, body: <PersonDetails app={app} />, footer: undefined };
      case 'settle':
        return {
          header: <ScreenHeader title="Settle up" start={<BackButton label="Back to group" disabled={!actions.availability('closePanel', {}).available} onPress={() => dispatch('closePanel')} />} />,
          body: <SettleUpPlan app={app} />,
        };
      case 'activity':
        return { header: <ActivityHeader app={app} />, body: <ActivityPanel replica={group} /> };
      case 'settings':
        return {
          header: <ScreenHeader title="Group settings" start={<BackButton label="Back to group" disabled={!actions.availability('closePanel', {}).available} onPress={() => dispatch('closePanel')} />} />,
          body: <GroupSettings app={app} />,
          footer: <GroupSettingsFooter />,
        };
      default:
        return {
          header: <GroupHeader app={app} />,
          body: <GroupView app={app} />,
          footer: addsExpenses ? <AddExpenseButton /> : undefined,
        };
    }
  }

  // A new expense rises as a sheet, and stays one when switched to a payment and back.
  const sheet = view === 'expense' ? !ui.expense.expenseId && ui.entryStart !== 'repayment' : view === 'settlements' && ui.entryStart === 'expense';
  // New group opens on the groups list itself, so it is the same screen.
  const screenView = view === 'create' ? 'home' : view;
  const pageKey = onGroupScreen ? `group:${group?.group_id}` : `${screenView}:${group?.group_id ?? ''}:${ui.person ?? ''}`;
  // How deep the screen is, so moving deeper slides forward and returning slides back.
  const depth = !open ? (screenView === 'home' ? 0 : 1) : onGroupScreen ? 1 : 1 + Math.max(1, ui.trail.length);

  return (
    <ActionsProvider value={actions}>
      <CompactProgressContext.Provider value={compact}>
      <InPlaceEditContext.Provider value={inPlaceEdit}>
        <WithJoinCalls>
          {(join) => {
            const screen = screenFor(join, view);
            const sheetScreen = held ? screenFor(join, held.view) : null;

            return (
              <View style={{ flex: 1, backgroundColor: colors.background }}>
                <ScreenMorph screen={pageKey} depth={depth} sheet={sheet}>
                <Frame
                  status={<SyncStatus online={state.online} reachable={state.reachable} pending={pending} busy={connection.busy} onRetry={retry} retryError={connection.error} />}
                  header={screen.header}
                  footer={editingInPlace ? undefined : screen.footer}
                  scrollKey={pageKey}
                  navigationDepth={depth}
                  restoreScroll={ui.navigation.mode === 'restore'}
                  onCompactChange={(next, instant) => compact.set(next ? 1 : 0, instant)}
                >
                  <ViewTransition key={pageKey} mobile={mobile}>
                    <ErrorMessage message={backgroundError} />
                    {screen.body}
                  </ViewTransition>
                </Frame>
                </ScreenMorph>
                {nativeSheets ? (
                  <NativeSheet
                    open={Boolean(sheetView)}
                    size={held?.view === 'settle' ? 'half' : 'full'}
                    busy={!actions.availability('closePanel', {}).available}
                    onDismiss={() => dispatch('closePanel')}
                  >
                    {sheetScreen ? (
                      <ActionsProvider value={sheetActions}>
                        <CompactProgressContext.Provider value={sheetCompact}>
                          <Frame
                            header={sheetScreen.header}
                            footer={editingInPlace ? undefined : sheetScreen.footer}
                            scrollKey={held?.view ?? 'sheet'}
                            onCompactChange={(next, instant) => sheetCompact.set(next ? 1 : 0, instant)}
                          >
                            <ViewTransition mobile={mobile}>
                              {sheetScreen.body}
                            </ViewTransition>
                          </Frame>
                        </CompactProgressContext.Provider>
                      </ActionsProvider>
                    ) : null}
                  </NativeSheet>
                ) : null}
                <RemovalToast />
                <Devtools />
              </View>
            );
          }}
        </WithJoinCalls>
      </InPlaceEditContext.Provider>
      </CompactProgressContext.Provider>
    </ActionsProvider>
  );
}

