import axios from "axios";
import {
  AppConfig,
  FileFilters,
  File as FileModel,
  PaginatedResponse,
  StorageStats,
} from "../types/file";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

export const fileService = {
  getFiles: async (
    page: number = 1,
    filters?: FileFilters,
    pageSize: number = 10,
  ): Promise<PaginatedResponse<FileModel>> => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("page_size", pageSize.toString());

    if (filters?.search) params.append("search", filters.search);
    if (filters?.file_type) params.append("file_type", filters.file_type);
    if (filters?.min_size)
      params.append("size__gte", filters.min_size.toString());
    if (filters?.max_size)
      params.append("size__lte", filters.max_size.toString());
    if (filters?.start_date)
      params.append("uploaded_at__gte", filters.start_date);
    if (filters?.end_date) params.append("uploaded_at__lte", filters.end_date);

    const response = await axios.get(`${API_URL}/files/`, { params });
    return response.data;
  },

  uploadFile: async (
    files: File[],
    onUploadProgress: (progress: number) => void,
  ): Promise<{
    uploaded: FileModel[];
    errors: { filename: string; error: string }[];
  }> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("file", file);
    });

    const response = await axios.post(`${API_URL}/files/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1),
        );
        onUploadProgress(percentCompleted);
      },
    });
    return response.data;
  },

  deleteFile: async (id: string): Promise<void> => {
    await axios.delete(`${API_URL}/files/${id}/`);
  },

  downloadFile: async (fileUrl: string, filename: string): Promise<void> => {
    const response = await axios.get(fileUrl, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  getStats: async (): Promise<StorageStats> => {
    const response = await axios.get(`${API_URL}/files/stats/`);
    return response.data;
  },

  getConfig: async (): Promise<AppConfig> => {
    const response = await axios.get(`${API_URL}/files/config/`);
    return response.data;
  },
};
