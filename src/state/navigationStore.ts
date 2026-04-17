import { create } from 'zustand';

export type Screen = 'landing' | 'details' | 'builder' | 'run';

interface NavigationStore {
  screen: Screen;
  selectedAutomationId: string | null;
  history: Screen[];

  navigate: (screen: Screen, automationId?: string) => void;
  goBack: () => void;

  // Legacy aliases kept so existing builder/run components don't break
  openRun: () => void;
  closeRun: () => void;
}

export const useNavigationStore = create<NavigationStore>((set, get) => ({
  screen: 'landing',
  selectedAutomationId: null,
  history: [],

  navigate: (screen, automationId) =>
    set((s) => ({
      history: [...s.history, s.screen],
      screen,
      selectedAutomationId: automationId ?? s.selectedAutomationId,
    })),

  goBack: () =>
    set((s) => {
      const prev = s.history[s.history.length - 1];
      if (!prev) return s;
      return {
        screen: prev,
        history: s.history.slice(0, -1),
        selectedAutomationId: prev === 'details' ? s.selectedAutomationId : null,
      };
    }),

  // Legacy — used by RunPage / BuilderHeader
  openRun: () => {
    const { navigate } = get();
    navigate('run');
  },
  closeRun: () => {
    const { goBack } = get();
    goBack();
  },
}));
