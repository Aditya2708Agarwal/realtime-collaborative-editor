export interface User {
  id: string;
  name: string;
  email: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
}

export interface PresenceUser {
  id: string;
  name: string;
  color: string;
  cursor?: { anchor: number; head: number } | null;
}
