import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "node:path";


import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";
import userdataRoutes from "./routes/userdata.route.js";

import { connectDB } from "./lib/db.js";

const app = express();
const PORT = process.env.PORT || 5002;

const __dirname = path.resolve();

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:5002",
  "https://k2lt3mlh-5173.inc1.devtunnels.ms",
  "https://k2lt3mlh-5002.inc1.devtunnels.ms",
]);

// Function to check if origin is allowed
const isOriginAllowed = (origin) => {
  if (!origin) return true; // allow no-origin requests (curl, etc.)
  
  // Check explicit list
  if (allowedOrigins.has(origin)) return true;
  
  // Allow dev tunnel domains
  if (origin.endsWith(".inc1.devtunnels.ms")) return true;
  
  // Allow GitHub Pages
  if (origin.endsWith(".github.io")) return true;
  
  // Allow Railway and other production domains
  if (origin.endsWith(".railway.app") || origin.endsWith(".up.railway.app")) return true;
  
  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Fallback explicit CORS headers for tunneled requests (ensures header present)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin) return next();
  if (isOriginAllowed(origin)) {
    console.log("CORS allowed origin:", origin);
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization"
    );
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  next();
});

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/userdata", userdataRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
});
