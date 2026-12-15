import { prisma } from '../utils/prisma.js';

const USER_COLORS = [
  '#F472B6', '#34D399', '#60A5FA', '#FBBF24', '#A78BFA',
  '#F87171', '#2DD4BF', '#FB923C', '#818CF8', '#4ADE80',
];

function pickColor(index: number): string {
  return USER_COLORS[index % USER_COLORS.length];
}

export async function createUser(name: string, email: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;

  const count = await prisma.user.count();
  return prisma.user.create({
    data: { name, email, color: pickColor(count) },
  });
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}
