import { prisma } from '../utils/prisma.js';

export async function createDocument(title: string, userId: string) {
  return prisma.document.create({
    data: {
      title,
      users: {
        create: { userId, role: 'owner' },
      },
    },
    include: {
      users: { include: { user: { select: { name: true, color: true } } } },
    },
  });
}

export async function getDocuments(userId: string) {
  return prisma.document.findMany({
    where: { users: { some: { userId } } },
    include: {
      users: { include: { user: { select: { name: true, color: true } } } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getDocumentById(id: string) {
  return prisma.document.findUnique({
    where: { id },
    include: {
      users: { include: { user: { select: { name: true, color: true } } } },
    },
  });
}

export async function updateDocumentTitle(id: string, title: string) {
  return prisma.document.update({
    where: { id },
    data: { title },
  });
}

export async function deleteDocument(id: string) {
  return prisma.document.delete({ where: { id } });
}

export async function addUserToDocument(documentId: string, userId: string) {
  return prisma.documentUser.upsert({
    where: { documentId_userId: { documentId, userId } },
    create: { documentId, userId, role: 'editor' },
    update: { lastSeenAt: new Date() },
  });
}
