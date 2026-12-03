export const money = (value: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
