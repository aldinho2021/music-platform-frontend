import axios from "axios";

// Cliente para Quarkus (users)
export const usersHttp = axios.create({
  baseURL: import.meta.env.VITE_USERS_API_BASE, // /api-users
  headers: { "Content-Type": "application/json" },
});

// Cliente para Spring (catalog)
export const catalogHttp = axios.create({
  baseURL: import.meta.env.VITE_CATALOG_API_BASE, // /api-catalog
  headers: { "Content-Type": "application/json" },
});