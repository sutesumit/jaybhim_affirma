import type { User } from "./auth-types";

export type ClientUser = Omit<User, "accessToken">;

export function toClientUser(user: User): ClientUser {
  const { accessToken, ...clientUser } = user;
  return clientUser;
}
