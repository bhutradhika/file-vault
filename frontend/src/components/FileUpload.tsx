import { CloudArrowUpIcon } from "@heroicons/react/24/outline";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { fileService } from "../services/fileService";

interface FileUploadProps {
  onUploadSuccess: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<{ filename: string; error: string }[]>(
    [],
  );
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  // Fetch app configuration
  const { data: config } = useQuery({
    queryKey: ["config"],
    queryFn: fileService.getConfig,
    staleTime: Infinity, // Config rarely changes
  });

  const clearSelection = () => {
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) =>
      fileService.uploadFile(files, (progress) => {
        setUploadProgress(progress);
      }),
    onSuccess: (data) => {
      // Invalidate and refetch files query
      queryClient.invalidateQueries({ queryKey: ["files"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });

      // If there are errors in the response (partial success)
      if (data.errors && data.errors.length > 0) {
        setErrors(data.errors);
      } else {
        setErrors([]);
        setGeneralError(null);
      }

      // Always clear selection so user doesn't see "Upload (X)" for failed files
      clearSelection();
      onUploadSuccess();
      setUploadProgress(null);
    },
    onError: (error: any) => {
      // Handle 400 Bad Request which might contain partial errors
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
        // If some files were uploaded successfully despite the 400 status
        if (error.response.data.uploaded) {
          queryClient.invalidateQueries({ queryKey: ["files"] });
          queryClient.invalidateQueries({ queryKey: ["stats"] });
          onUploadSuccess();
        }
      } else {
        // Extract general error message
        const errorMessage =
          error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to upload files. Please try again.";
        setGeneralError(errorMessage);
      }

      // Always clear selection
      clearSelection();
      setUploadProgress(null);
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setSelectedFiles(Array.from(event.target.files));
      setErrors([]);
      setGeneralError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files));
      setErrors([]);
      setGeneralError(null);
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      setGeneralError("Please select files");
      return;
    }

    try {
      setErrors([]);
      setGeneralError(null);
      await uploadMutation.mutateAsync(selectedFiles);
    } catch (err) {
      // Error handling is done in onError callback
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center mb-4">
        <CloudArrowUpIcon className="h-6 w-6 text-primary-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900">Upload Files</h2>
      </div>
      <div className="mt-4 space-y-4">
        <div
          className={`flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors duration-200 ${
            isDragging
              ? "border-primary-500 bg-primary-50"
              : "border-gray-300 hover:border-gray-400"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="space-y-1 text-center">
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500"
              >
                <span>Upload files</span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={handleFileSelect}
                  disabled={uploadMutation.isPending}
                  ref={fileInputRef}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">
              Any files up to {config?.max_file_size_mb || 10}MB each
            </p>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="text-sm text-gray-600">
            <p className="font-medium mb-2">
              Selected {selectedFiles.length} file(s):
            </p>
            <ul className="list-disc pl-5 max-h-32 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <li key={index}>
                  {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </li>
              ))}
            </ul>
          </div>
        )}

        {errors.length > 0 && (
          <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
            <p className="font-medium mb-1">Errors:</p>
            <ul className="list-disc pl-5">
              {errors.map((err, index) => (
                <li key={index}>
                  <span className="font-medium">{err.filename}:</span>{" "}
                  {err.error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {uploadProgress !== null && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 my-4">
            <div
              className="bg-primary-600 h-2.5 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        {generalError && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
            {generalError}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || uploadMutation.isPending}
          className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
            selectedFiles.length === 0 || uploadMutation.isPending
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          }`}
        >
          {uploadMutation.isPending ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Uploading...
            </>
          ) : (
            `Upload ${selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}`
          )}
        </button>
      </div>
    </div>
  );
};
