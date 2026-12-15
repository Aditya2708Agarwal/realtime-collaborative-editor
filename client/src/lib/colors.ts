const USER_COLORS = [
  '#F472B6', '#34D399', '#60A5FA', '#FBBF24', '#A78BFA',
  '#F87171', '#2DD4BF', '#FB923C', '#818CF8', '#4ADE80',
];

export function getRandomColor(): string {
  return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
