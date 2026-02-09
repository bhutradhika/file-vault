import React from "react";
import { FILE_TYPE_GROUPS } from "../../constants/file";
import { FileFilters } from "../../types/file";

interface FilterPanelProps {
  localFilters: FileFilters;
  onFilterChange: (key: keyof FileFilters, value: any) => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  localFilters,
  onFilterChange,
  onApplyFilters,
  onClearFilters,
}) => {
  return (
    <div className="bg-gray-50 p-4 rounded-md mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            File Type
          </label>
          <select
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            value={localFilters.file_type || ""}
            onChange={(e) => onFilterChange("file_type", e.target.value)}
          >
            <option value="">All Types</option>
            {FILE_TYPE_GROUPS.map((group) => (
              <optgroup label={group.label} key={group.label}>
                {group.options.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Min Size (bytes)
          </label>
          <input
            type="number"
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            value={localFilters.min_size || ""}
            onChange={(e) =>
              onFilterChange(
                "min_size",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Max Size (bytes)
          </label>
          <input
            type="number"
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            value={localFilters.max_size || ""}
            onChange={(e) =>
              onFilterChange(
                "max_size",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Start Date
          </label>
          <input
            type="date"
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            value={localFilters.start_date || ""}
            onChange={(e) => onFilterChange("start_date", e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            End Date
          </label>
          <input
            type="date"
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
            value={localFilters.end_date || ""}
            onChange={(e) => onFilterChange("end_date", e.target.value)}
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <button
          onClick={onClearFilters}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Clear
        </button>
        <button
          onClick={onApplyFilters}
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
};
