export function move<T>(list: T[], index: number, delta: number): void {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) {
    return;
  }
  const [entry] = list.splice(index, 1);
  list.splice(target, 0, entry);
}
