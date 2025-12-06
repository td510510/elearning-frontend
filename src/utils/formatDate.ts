export function formatDate(input: string | number | Date) {
  const d = new Date(input);
  return d.toLocaleDateString();
}
