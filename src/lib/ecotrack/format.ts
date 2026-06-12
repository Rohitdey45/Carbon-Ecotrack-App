export function formatKg(value: number) {
  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
    minimumFractionDigits: 0,
  }).format(value)} kg CO2e`;
}
