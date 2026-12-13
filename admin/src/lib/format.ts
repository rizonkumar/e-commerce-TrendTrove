const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const count = new Intl.NumberFormat("en-IN");
const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export const formatPrice = (amount: number) => rupees.format(amount);
export const formatCount = (value: number) => count.format(value);
export const formatDate = (value: number | string | Date) => shortDate.format(new Date(value));
export const formatDateTime = (value: number | string | Date) => dateTime.format(new Date(value));

/** "1 item" / "3 items" */
export const plural = (n: number, singular: string, pluralForm = `${singular}s`) =>
  `${formatCount(n)} ${n === 1 ? singular : pluralForm}`;

/** "#E48341": the last six characters of a Mongo id, as shoppers see it. */
export const shortOrderId = (id: string) => `#${id.slice(-6).toUpperCase()}`;
