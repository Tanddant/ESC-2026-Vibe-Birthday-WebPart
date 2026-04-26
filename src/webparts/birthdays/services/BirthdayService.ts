import { GraphFI } from "@pnp/graph";
import "@pnp/graph/users";
import "@pnp/graph/photos";
import { IBirthdayCachePayload, IBirthdayEntry, IGraphUser, IUserBirthday } from "../models/IBirthdayModels";

const CACHE_KEY = "spfx-birthday-webpart-v1";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CHUNK_SIZE = 10;
const GRAPH_EMPTY_BIRTHDAY = "0001-01-01";

export const OPTED_OUT_SENTINEL = "1900-01-01";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export class BirthdayService {
  private _graph: GraphFI;

  constructor(graph: GraphFI) {
    this._graph = graph;
  }

  // ---- Cache ----

  readCache(): IBirthdayCachePayload | undefined {
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (!raw) return undefined;
      const payload: IBirthdayCachePayload = JSON.parse(raw) as IBirthdayCachePayload;
      if (payload.version !== "v1") return undefined;
      if (Date.now() - payload.timestamp >= CACHE_TTL_MS) return undefined;
      return payload;
    } catch {
      return undefined;
    }
  }

  writeCache(users: IUserBirthday[]): void {
    try {
      const payload: IBirthdayCachePayload = {
        timestamp: Date.now(),
        version: "v1",
        users,
      };
      window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch {
      // localStorage may be blocked in some iframe contexts; silently ignore
    }
  }

  clearCache(): void {
    try {
      window.localStorage.removeItem(CACHE_KEY);
    } catch {
      // ignore
    }
  }

  // ---- Graph Fetching ----

  async getAllUsers(): Promise<IGraphUser[]> {
    const users = await this._graph.users.select("id", "displayName", "userPrincipalName")();
    return (users as IGraphUser[]).filter(u => u.id && u.displayName);
  }

  async fetchBirthdayForUser(userId: string): Promise<string | undefined> {
    try {
      const result = await this._graph.users.getById(userId).select("birthday")();
      const raw: string | undefined = (result as { birthday?: string }).birthday;
      if (!raw) return undefined;
      if (raw.startsWith(GRAPH_EMPTY_BIRTHDAY)) return undefined;
      return raw.substring(0, 10);
    } catch {
      return undefined;
    }
  }

  async fetchPhotoForUser(userId: string): Promise<string | undefined> {
    try {
      const blob: Blob = await this._graph.users.getById(userId).photo.getBlob();
      return await blobToDataUrl(blob);
    } catch {
      return undefined;
    }
  }

  async fetchAllUsersWithBirthdays(): Promise<IUserBirthday[]> {
    const users = await this.getAllUsers();
    const results: IUserBirthday[] = [];

    for (let i = 0; i < users.length; i += CHUNK_SIZE) {
      const chunk = users.slice(i, i + CHUNK_SIZE);
      const chunkResults = await Promise.all(
        chunk.map((user): Promise<IUserBirthday | undefined> =>
          Promise.all([
            this.fetchBirthdayForUser(user.id).catch((): undefined => undefined),
            this.fetchPhotoForUser(user.id).catch((): undefined => undefined),
          ])
            .then(([birthdayRaw, photoUrl]): IUserBirthday => ({
              userId: user.id,
              displayName: user.displayName,
              userPrincipalName: user.userPrincipalName,
              birthdayRaw,
              photoInitials: computeInitials(user.displayName),
              photoUrl,
            }))
            .catch((): undefined => undefined)
        )
      );
      chunkResults.forEach((r: IUserBirthday | undefined) => {
        if (r !== undefined) results.push(r);
      });
    }

    return results;
  }

  // ---- Current User ----

  async getMyBirthday(): Promise<string | undefined> {
    try {
      const result = await this._graph.me.select("birthday")();
      const raw: string | undefined = (result as { birthday?: string }).birthday;
      if (!raw) return undefined;
      if (raw.startsWith(GRAPH_EMPTY_BIRTHDAY)) return undefined;
      return raw.substring(0, 10);
    } catch {
      return undefined;
    }
  }

  async setMyBirthday(isoDate: string): Promise<void> {
    await this._graph.me.update({ birthday: isoDate });
    this.clearCache();
  }
}

// ---- Internal Helpers ----

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => { resolve(reader.result as string); };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// ---- Pure Utilities ----

export function computeInitials(displayName: string): string {
  if (!displayName) return "?";
  const parts = displayName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function computeNextBirthday(birthdayRaw: string, today: Date): Date {
  const d = new Date(birthdayRaw);
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  const thisYear = today.getFullYear();
  const todayMidnight = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const thisYearBirthday = Date.UTC(thisYear, month, day);
  return new Date(thisYearBirthday >= todayMidnight
    ? thisYearBirthday
    : Date.UTC(thisYear + 1, month, day));
}

export function computeDaysUntil(nextBirthday: Date, today: Date): number {
  const todayMidnight = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((nextBirthday.getTime() - todayMidnight) / 86400000);
}

export function formatDisplayDate(birthdayRaw: string): string {
  const d = new Date(birthdayRaw);
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function enrichAndSort(users: IUserBirthday[], today: Date): IBirthdayEntry[] {
  const entries: IBirthdayEntry[] = [];
  for (const user of users) {
    if (!user.birthdayRaw) continue;
    if (user.birthdayRaw.startsWith(OPTED_OUT_SENTINEL)) continue;
    const nextBirthdayDate = computeNextBirthday(user.birthdayRaw, today);
    const daysUntil = computeDaysUntil(nextBirthdayDate, today);
    entries.push({
      userId: user.userId,
      displayName: user.displayName,
      userPrincipalName: user.userPrincipalName,
      photoInitials: user.photoInitials,
      photoUrl: user.photoUrl,
      birthdayRaw: user.birthdayRaw,
      nextBirthdayDate,
      daysUntil,
      isToday: daysUntil === 0,
      displayDate: formatDisplayDate(user.birthdayRaw),
    });
  }
  return entries.sort((a, b) => a.daysUntil - b.daysUntil);
}
