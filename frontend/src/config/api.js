const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://apna-github-backend-zay6.onrender.com"
).replace(/\/$/, "");

export default API_BASE_URL;
