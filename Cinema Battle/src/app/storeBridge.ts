import { createStore } from "../game-engine/store.js";
import type { PlayerState } from "../types/game";

interface StoreInstance {
  getState: () => Record<string, unknown>;
  update: (
    updater:
      | Record<string, unknown>
      | ((prev: Record<string, unknown>) => Record<string, unknown>)
  ) => Record<string, unknown>;
}

export const FALLBACK_PLAYER_STATE: PlayerState = {
  nickname: "Player_01",
  avatar: "🎬",
  tickets: 0,
  ratingPoints: 0,
  leagueId: "viewer",
  dailyEmojiLeft: 3,
  campaignProgress: {},
  leaderboardScope: "world"
};

let storeSingleton: StoreInstance | null = null;
const listeners = new Set<(state: PlayerState) => void>();

function normalizePlayerState(raw: Record<string, unknown> | undefined | null): PlayerState {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    ...FALLBACK_PLAYER_STATE,
    ...(src as PlayerState),
    nickname: String(src.nickname ?? FALLBACK_PLAYER_STATE.nickname),
    avatar: String(src.avatar ?? FALLBACK_PLAYER_STATE.avatar),
    tickets: Math.max(
      0,
      Number(src.tickets ?? src.ticketBalance ?? src.onlineTickets ?? 0) || 0
    ),
    ratingPoints: Math.max(0, Number(src.ratingPoints) || 0),
    leagueId: String(src.leagueId ?? FALLBACK_PLAYER_STATE.leagueId),
    dailyEmojiLeft: Math.max(
      0,
      Math.min(
        3,
        Math.floor(
          Number(src.dailyEmojiLeft ?? src.dailyRiddlesLeft ?? 3) || 3
        )
      )
    ),
    leaderboardScope: src.leaderboardScope === "league" ? "league" : "world"
  };
}

function getOrCreateStore(): StoreInstance {
  if (!storeSingleton) {
    storeSingleton = createStore() as StoreInstance;
  }
  return storeSingleton;
}

function notifyListeners(): void {
  const current = normalizePlayerState(getOrCreateStore().getState());
  listeners.forEach((fn) => fn(current));
}

export function readStorePlayerState(): PlayerState {
  return normalizePlayerState(getOrCreateStore().getState());
}

export function updateStoreState(
  updater:
    | Record<string, unknown>
    | ((prev: Record<string, unknown>) => Record<string, unknown>)
): PlayerState {
  const nextRaw = getOrCreateStore().update(updater);
  const normalized = normalizePlayerState(nextRaw);
  notifyListeners();
  return normalized;
}

export function subscribeStoreState(onUpdate: (state: PlayerState) => void): () => void {
  listeners.add(onUpdate);
  onUpdate(readStorePlayerState());

  const onStorage = (event: StorageEvent) => {
    if (event.key === "cinema_battle_state_v1") {
      notifyListeners();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onUpdate);
    window.removeEventListener("storage", onStorage);
  };
}