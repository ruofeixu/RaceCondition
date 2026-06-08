import { create } from 'zustand';
import { loadMeta, saveMeta, type PersistedMeta } from '@/utils/persist';

interface MetaStore extends PersistedMeta {
  recordPlay: () => void;
  recordEnding: (endingId: string) => void;
}

export const useMetaStore = create<MetaStore>((set, get) => {
  const initial = loadMeta();

  const persist = () => {
    const { totalPlays, endingsAchieved, lastPlayed } = get();
    saveMeta({ totalPlays, endingsAchieved, lastPlayed });
  };

  return {
    ...initial,
    recordPlay: () => {
      set((s) => ({ totalPlays: s.totalPlays + 1, lastPlayed: Date.now() }));
      persist();
    },
    recordEnding: (endingId) => {
      set((s) => ({
        endingsAchieved: s.endingsAchieved.includes(endingId)
          ? s.endingsAchieved
          : [...s.endingsAchieved, endingId],
      }));
      persist();
    },
  };
});
