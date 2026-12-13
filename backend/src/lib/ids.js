/** A 24-character hex ObjectId string (stricter than mongoose.isValidObjectId, which also takes any 12-char string). */
export const isObjectId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
