export interface Document {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentWithUsers extends Document {
  users: { userId: string; role: string; user: { name: string; color: string } }[];
}

export interface Revision {
  id: string;
  documentId: string;
  userId: string;
  createdAt: string;
  user?: { name: string; color: string };
}
