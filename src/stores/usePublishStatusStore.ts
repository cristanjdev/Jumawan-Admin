import { create } from 'zustand';

const STORAGE_KEY = 'portfolio_admin_publish_status';

interface PersistedPublishStatus {
  hasUnpublishedChanges: boolean;
  lastPublishedAt: number | null;
  lastEditedAt: number | null;
}

function readPersisted(): PersistedPublishStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { hasUnpublishedChanges: false, lastPublishedAt: null, lastEditedAt: null };
    const parsed = JSON.parse(raw) as Partial<PersistedPublishStatus>;
    return {
      hasUnpublishedChanges: Boolean(parsed.hasUnpublishedChanges),
      lastPublishedAt: typeof parsed.lastPublishedAt === 'number' ? parsed.lastPublishedAt : null,
      lastEditedAt: typeof parsed.lastEditedAt === 'number' ? parsed.lastEditedAt : null,
    };
  } catch {
    return { hasUnpublishedChanges: false, lastPublishedAt: null, lastEditedAt: null };
  }
}

function persist(status: PersistedPublishStatus) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(status));
  } catch {
    // Ignore storage quota errors
  }
}

interface PublishStatusState extends PersistedPublishStatus {
  markDirty: () => void;
  markPublished: (timestamp?: number) => void;
}

const initial = readPersisted();

export const usePublishStatusStore = create<PublishStatusState>((set, get) => ({
  ...initial,

  markDirty: () => {
    const next: PersistedPublishStatus = {
      hasUnpublishedChanges: true,
      lastPublishedAt: get().lastPublishedAt,
      lastEditedAt: Date.now(),
    };
    persist(next);
    set(next);
  },

  markPublished: (timestamp = Date.now()) => {
    const next: PersistedPublishStatus = {
      hasUnpublishedChanges: false,
      lastPublishedAt: timestamp,
      lastEditedAt: get().lastEditedAt,
    };
    persist(next);
    set(next);
  },
}));
