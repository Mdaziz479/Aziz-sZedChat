import axios from "axios";

// Determine API base URL based on environment
let BASE_URL;
if (import.meta.env.MODE === "development") {
  // Development: use tunnel API or localhost
  const tunnelAPI = import.meta.env.VITE_TUNNEL_API || "";
  BASE_URL = (tunnelAPI || "http://localhost:5002") + "/api";
} else {
  // Production: use env var or construct from GitHub Pages domain
  const prodAPI = import.meta.env.VITE_API_URL || "";
  if (prodAPI) {
    BASE_URL = prodAPI + "/api";
  } else {
    // Fallback: try to infer if running on a known domain
    BASE_URL = "/api";
  }
}

console.log("[axios] Using BASE_URL:", BASE_URL);

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // send cookies with the request
});
