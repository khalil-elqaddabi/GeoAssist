import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`GeoAssist API is running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("GeoAssist API could not start:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("GeoAssist API startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
