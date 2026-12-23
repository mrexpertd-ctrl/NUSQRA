// Seller levels, based on completed projects as the professional.
export const sellerLevels = [
  {orders: 0, tier: 'new', names: ['New', 'مبتدئ']},
  {orders: 5, tier: 'level1', names: ['Level 1', 'المستوى 1']},
  {orders: 20, tier: 'level2', names: ['Level 2', 'المستوى 2']},
  {orders: 50, tier: 'top', names: ['Top Rated', 'النخبة']},
];

export function profileProgress(completedProjects) {
  const orders = Number(completedProjects);
  if (completedProjects == null || !Number.isSafeInteger(orders) || orders < 0) return null;
  const index = sellerLevels.findLastIndex(level => orders >= level.orders);
  return {orders, level: sellerLevels[index], next: sellerLevels[index + 1] ?? null};
}

// Frames awarded by staff are stored under the older tier names.
export const staffFrameTiers = {bronze: 'new', silver: 'level1', gold: 'level2', diamond: 'top', emerald: 'top'};
