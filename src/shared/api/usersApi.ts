import { usersHttp } from "./http";

export type User = {
  id?: number;
  username: string;
  email: string;
};

export const usersApi = {
  getUsers: async (): Promise<User[]> => {
    const { data } = await usersHttp.get<User[]>("/api/v1/users");
    return data;
  },

  getUserById: async (id: number): Promise<User> => {
    const { data } = await usersHttp.get<User>(`/api/v1/users/${id}`);
    return data;
  },

  createUser: async (payload: Omit<User, "id">): Promise<User> => {
    const { data } = await usersHttp.post<User>("/api/v1/users", payload);
    return data;
  },

  updateUser: async (id: number, payload: Omit<User, "id">): Promise<User> => {
    const { data } = await usersHttp.put<User>(`/api/v1/users/${id}`, payload);
    return data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await usersHttp.delete(`/api/v1/users/${id}`);
  },
};