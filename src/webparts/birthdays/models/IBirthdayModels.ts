import { GraphFI } from "@pnp/graph";

export interface IBirthdaysWebPartProps {
  numberOfBirthdays: number;
}

export interface IBirthdaysProps {
  graph: GraphFI;
  numberOfBirthdays: number;
  isDarkTheme: boolean;
  currentUserId: string;
}

export interface IGraphUser {
  id: string;
  displayName: string;
  userPrincipalName: string;
}

export interface IUserBirthday {
  userId: string;
  displayName: string;
  userPrincipalName: string;
  birthdayRaw: string | undefined;
  photoInitials: string;
  photoUrl: string | undefined;
}

export interface IBirthdayEntry {
  userId: string;
  displayName: string;
  userPrincipalName: string;
  photoInitials: string;
  photoUrl: string | undefined;
  birthdayRaw: string;
  nextBirthdayDate: Date;
  daysUntil: number;
  isToday: boolean;
  displayDate: string;
}

export interface IBirthdayCachePayload {
  timestamp: number;
  version: string;
  users: IUserBirthday[];
}
