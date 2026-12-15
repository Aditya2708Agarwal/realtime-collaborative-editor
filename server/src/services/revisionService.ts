import { prisma } from '../utils/prisma.js';

export async function getRevisions(documentId: string) {
  return prisma.revision.findMany({
    where: { documentId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      documentId: true,
      userId: true,
      createdAt: true,
      snapshot: false,
      yjsUpdate: false,
      user: { select: { name: true, color: true } },
    },
    take: 50,
  });
}

export async function getRevisionById(id: string) {
  return prisma.revision.findUnique({ where: { id } });
}

export async function createRevision(
  documentId: string,
  userId: string,
  yjsUpdate: Buffer,
  snapshot?: Buffer
) {
  return prisma.revision.create({
    data: { documentId, userId, yjsUpdate, snapshot },
  });
}
