import apiClient from "./client";
import {
  ApiResponse,
  PaginatedApiResponse,
  Room,
  CreateRoomInput,
} from "@/types";

interface GetAllParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const roomsApi = {
  getAll: async (
    params?: GetAllParams,
  ): Promise<PaginatedApiResponse<Room>> => {
    const { data } = await apiClient.get("/rooms", { params });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Room>> => {
    const { data } = await apiClient.get(`/rooms/${id}`);
    return data;
  },

  create: async (payload: CreateRoomInput): Promise<ApiResponse<Room>> => {
    const { data } = await apiClient.post("/rooms", payload);
    return data;
  },

  update: async (
    id: string,
    payload: Partial<CreateRoomInput>,
  ): Promise<ApiResponse<Room>> => {
    const { data } = await apiClient.patch(`/rooms/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.delete(`/rooms/${id}`);
    return data;
  },
};
