const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export const formatPrice = (amount: number) => rupees.format(amount);
export const formatDate = (value: number | string | Date) => shortDate.format(new Date(value));
export const formatDateTime = (value: number | string | Date) => dateTime.format(new Date(value));

/** "No. 007": the lookbook catalogue number shown on every product. */
export const formatCatalogueNo = (no: number) => `No. ${String(no).padStart(3, "0")}`;

/** "1 item" / "3 items" */
export const plural = (count: number, singular: string, pluralForm = `${singular}s`) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

export const shortOrderId = (id: string) => `#${id.slice(-6).toUpperCase()}`;
