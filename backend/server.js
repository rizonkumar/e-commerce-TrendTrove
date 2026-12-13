import { createApp } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";

const app = createApp();

// Make sure the database is reachable before a request touches a model.
// On serverless the connection is reused across warm invocations.
const withDatabase = async (req, res) => {
  try {
    await connectDB();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.statusCode = 503;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ success: false, message: "The store is temporarily unavailable" }));
    return;
  }
  app(req, res);
};

if (!process.env.VERCEL) {
  await connectDB();
  app.listen(env.PORT, () => console.log(`TrendTrove API listening on http://localhost:${env.PORT}`));
}

export default withDatabase;
