export function swapById<T extends { id: string }>(items: T[], activeId: string, overId: string): T[] {
  if (activeId === overId) return items;

  const activeIndex = items.findIndex((item) => item.id === activeId);
  const overIndex = items.findIndex((item) => item.id === overId);
  if (activeIndex === -1 || overIndex === -1) return items;

  const nextItems = [...items];
  [nextItems[activeIndex], nextItems[overIndex]] = [nextItems[overIndex], nextItems[activeIndex]];
  return nextItems;
}

export function removeById<T extends { id: string }>(items: T[], id: string): T[] {
  if (!items.some((item) => item.id === id)) return items;
  return items.filter((item) => item.id !== id);
}
