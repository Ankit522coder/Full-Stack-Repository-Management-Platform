const productionApiUrl = "https://apna-github-backend-zay6.onrender.com";
const localApiUrl = "http://localhost:3000";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? localApiUrl
    : productionApiUrl)
).replace(/\/$/, "");

export default API_BASE_URL;
