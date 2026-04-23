import { catalogHttp } from "./http";

export type CatalogItem = {
  id?: number;
  title: string;
  author: string;
  genre: string;
  year: number;
};

export const catalogApi = {
  getCatalog: async (): Promise<CatalogItem[]> => {
    const { data } = await catalogHttp.get<CatalogItem[]>("/api/v1/catalog");
    return data;
  },

  getCatalogById: async (id: number): Promise<CatalogItem> => {
    const { data } = await catalogHttp.get<CatalogItem>(`/api/v1/catalog/${id}`);
    return data;
  },

  createCatalogItem: async (payload: Omit<CatalogItem, "id">): Promise<CatalogItem> => {
    const { data } = await catalogHttp.post<CatalogItem>("/api/v1/catalog", payload);
    return data;
  },

  updateCatalogItem: async (id: number, payload: Omit<CatalogItem, "id">): Promise<CatalogItem> => {
  const { data } = await catalogHttp.put<CatalogItem>(`/api/v1/catalog/${id}`, payload);
  return data;
    },

  deleteCatalogItem: async (id: number): Promise<void> => {
    await catalogHttp.delete(`/api/v1/catalog/${id}`);
  },
};