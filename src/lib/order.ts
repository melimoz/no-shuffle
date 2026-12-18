import type { Category } from "./content";

const RANK: Record<Category, number> = {
  review: 0,
  opinion: 1,
  essays: 2,
  listicles: 3,
};

export function byNewest<T extends { date: string; category: Category }>(items: T[]) {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return RANK[a.category] - RANK[b.category];
  });
}
