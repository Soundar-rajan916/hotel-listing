import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export const getBackendOrigin = () => {
  const explicitOrigin = import.meta.env.VITE_BACKEND_ORIGIN;
  if (explicitOrigin) {
    return explicitOrigin.replace(/\/+$/, "");
  }
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return API_BASE_URL.replace(/\/api\/?$/i, "").replace(/\/+$/, "");
  }
  return "";
};

export const FALLBACK_HOTEL_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
      <rect width="800" height="500" fill="#E2E8F0"/>
      <rect x="250" y="130" width="300" height="240" rx="12" fill="#CBD5E1"/>
      <rect x="290" y="170" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="375" y="170" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="460" y="170" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="290" y="240" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="375" y="240" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="460" y="240" width="50" height="45" rx="4" fill="#94A3B8"/>
      <rect x="365" y="310" width="70" height="60" rx="4" fill="#64748B"/>
      <text x="400" y="425" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#475569">Image Unavailable</text>
    </svg>`
  );

export const getHotelImageUrl = (imagePath) => {
  if (!imagePath) {
    return FALLBACK_HOTEL_IMAGE;
  }
  if (/^(https?:|data:|blob:)/i.test(imagePath)) {
    return imagePath;
  }
  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  const origin = getBackendOrigin();
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
};

const buildQueryParams = (params = {}) => {
  const cleanParams = {};

  if (typeof params.search === "string" && params.search.trim() !== "") {
    cleanParams.search = params.search.trim();
  }
  if (params.minPrice !== undefined && params.minPrice !== null && params.minPrice !== "") {
    cleanParams.minPrice = params.minPrice;
  }
  if (params.maxPrice !== undefined && params.maxPrice !== null && params.maxPrice !== "") {
    cleanParams.maxPrice = params.maxPrice;
  }
  if (params.page !== undefined && params.page !== null) {
    cleanParams.page = params.page;
  }
  if (params.limit !== undefined && params.limit !== null) {
    cleanParams.limit = params.limit;
  }

  return cleanParams;
};

export const fetchHotelsApi = async (params) => {
  const response = await apiClient.get("/hotels", {
    params: buildQueryParams(params),
  });
  return response.data;
};

export const fetchHotelByIdApi = async (id) => {
  const response = await apiClient.get(`/hotels/${id}`);
  return response.data;
};

export const createHotelApi = async (formData) => {
  const response = await apiClient.post("/hotels", formData);
  return response.data;
};

export const updateHotelApi = async (id, formData) => {
  const response = await apiClient.put(`/hotels/${id}`, formData);
  return response.data;
};

export const deleteHotelApi = async (id) => {
  const response = await apiClient.delete(`/hotels/${id}`);
  return response.data;
};

export default apiClient;
