import apiClient from "./client";
import {
  ApiResponse,
  PaginatedApiResponse,
  ClassSchedule,
  Occurrence,
  CreateClassScheduleInput,
  OccurrenceQueryParams,
} from "@/types";

interface GetAllParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const schedulesApi = {
  getAll: async (
    params?: GetAllParams,
  ): Promise<PaginatedApiResponse<ClassSchedule>> => {
    const { data } = await apiClient.get("/schedules", { params });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<ClassSchedule>> => {
    const { data } = await apiClient.get(`/schedules/${id}`);
    return data;
  },

  getOccurrences: async (
    params: OccurrenceQueryParams,
  ): Promise<ApiResponse<Occurrence[]>> => {
    const { data } = await apiClient.get("/schedules/occurrences", { params });
    return data;
  },

  create: async (
    payload: CreateClassScheduleInput,
  ): Promise<ApiResponse<ClassSchedule>> => {
    const { data } = await apiClient.post("/schedules", payload);
    return data;
  },

  update: async (
    id: string,
    payload: Partial<CreateClassScheduleInput>,
  ): Promise<ApiResponse<ClassSchedule>> => {
    const { data } = await apiClient.patch(`/schedules/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.delete(`/schedules/${id}`);
    return data;
  },
};
