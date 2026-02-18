import apiClient from "./client";
import {
  ApiResponse,
  PaginatedApiResponse,
  Instructor,
  CreateInstructorInput,
} from "@/types";

interface GetAllParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const instructorsApi = {
  getAll: async (
    params?: GetAllParams,
  ): Promise<PaginatedApiResponse<Instructor>> => {
    const { data } = await apiClient.get("/instructors", { params });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Instructor>> => {
    const { data } = await apiClient.get(`/instructors/${id}`);
    return data;
  },

  create: async (
    payload: CreateInstructorInput,
  ): Promise<ApiResponse<Instructor>> => {
    const { data } = await apiClient.post("/instructors", payload);
    return data;
  },

  update: async (
    id: string,
    payload: Partial<CreateInstructorInput>,
  ): Promise<ApiResponse<Instructor>> => {
    const { data } = await apiClient.patch(`/instructors/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.delete(`/instructors/${id}`);
    return data;
  },
};
