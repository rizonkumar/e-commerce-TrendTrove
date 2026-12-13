import { z } from "zod";

const required = (label: string, max = 80) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

/** Mirrors the API's address rules so errors show before the request. */
export const addressSchema = z.object({
  firstName: required("First name", 40),
  lastName: required("Last name", 40),
  email: z.email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{10,15}$/, "Enter a 10-digit mobile number"),
  street: required("Street address", 120),
  city: required("City", 60),
  state: required("State", 60),
  zipcode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN code must be 6 digits"),
  country: required("Country", 60),
});

export type AddressValues = z.infer<typeof addressSchema>;
