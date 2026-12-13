/**
 * Parse `req.body` with a zod schema and replace it with the parsed value.
 * ZodErrors propagate to the error handler, which turns them into 400s.
 * @param {import("zod").ZodType} schema
 */
export const validateBody = (schema) => (req, _res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};
