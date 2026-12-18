import type { Category } from "./content";

const RANK: Record<Category, number> = {
  review: 0,
  live: 1,
  opinion: 2,
  essays: 3,
  listicles: 4,
};

export function byNewest<T extends { date: string; category: Category }>(items: T[]) {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return RANK[a.category] - RANK[b.category];
  });
}
