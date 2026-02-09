import { DocumentIcon } from "@heroicons/react/24/outline";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { fileService } from "../services/fileService";
import { FileFilters } from "../types/file";
import { StorageStats } from "./StorageStats";
import { FileListHeader } from "./filelist/FileListHeader";
import { FileListItem } from "./filelist/FileListItem";
import { FilterPanel } from "./filelist/FilterPanel";
import { Pagination } from "./filelist/Pagination";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export const FileList: React.FC = () => {
  const queryClient = useQueryClient();
  const [appliedFilters, setAppliedFilters] = useState<FileFilters>({});
  const [localFilters, setLocalFilters] = useState<FileFilters>({});
  const [searchInput, setSearchInput] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedFilters((prev) => ({
        ...prev,
        search: searchInput || undefined,
      }));
      setPage(1); // Reset to first page on search
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Query for fetching files
  const {
    data: paginatedFiles,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["files", page, pageSize, appliedFilters],
    queryFn: () => fileService.getFiles(page, appliedFilters, pageSize),
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
  });

  // Query for stats
  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: fileService.getStats,
  });

  // Mutation for deleting files
  const deleteMutation = useMutation({
    mutationFn: fileService.deleteFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["files"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });

  // Mutation for downloading files
  const downloadMutation = useMutation({
    mutationFn: ({
      fileUrl,
      filename,
    }: {
      fileUrl: string;
      filename: string;
    }) => fileService.downloadFile(fileUrl, filename),
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {}
  };

  const handleDownload = async (fileUrl: string, filename: string) => {
    try {
      await downloadMutation.mutateAsync({ fileUrl, filename });
    } catch (err) {}
  };

  const handleLocalFilterChange = (key: keyof FileFilters, value: any) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setAppliedFilters((prev) => ({ ...prev, ...localFilters }));
    setPage(1); // Reset to first page on filter apply
  };

  const handleClearFilters = () => {
    setLocalFilters({});
    setAppliedFilters((prev) => ({ search: prev.search })); // Keep search, clear filters
    setPage(1); // Reset to first page on clear
  };

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(e.target.value));
    setPage(1); // Reset to first page when changing page size
  };

  if (isLoading && !paginatedFiles) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Failed to load files. Please try again.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const files = paginatedFiles?.results || [];
  const totalCount = paginatedFiles?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="p-6">
      {stats && <StorageStats stats={stats} />}

      <FileListHeader
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
      />

      {showFilters && (
        <FilterPanel
          localFilters={localFilters}
          onFilterChange={handleLocalFilterChange}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
        />
      )}

      {!files || files.length === 0 ? (
        <div className="text-center py-12">
          <DocumentIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No files found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 flow-root">
            <ul className="-my-5 divide-y divide-gray-200">
              {files.map((file) => (
                <FileListItem
                  key={file.id}
                  file={file}
                  onDownload={handleDownload}
                  onDelete={handleDelete}
                  isDownloading={downloadMutation.isPending}
                  isDeleting={deleteMutation.isPending}
                />
              ))}
            </ul>
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            totalPages={totalPages}
            setPage={setPage}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
          />
        </>
      )}
    </div>
  );
};
