import {
  CircleStackIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";
import { StorageStats } from "../types/file";

const formatSize = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export const buildStatsArray = (stats: StorageStats) => {
  return [
    {
      name: "Total Files",
      value: stats.total_files,
      icon: CircleStackIcon,
      iconColor: "text-gray-400",
      dtColor: "text-gray-500",
      ddColor: "text-gray-900",
    },
    {
      name: "Total Size",
      value: formatSize(stats.total_size),
      icon: CircleStackIcon,
      iconColor: "text-gray-400",
      dtColor: "text-gray-500",
      ddColor: "text-gray-900",
    },
    {
      name: "Physical Size",
      value: formatSize(stats.physical_size),
      icon: CircleStackIcon,
      iconColor: "text-gray-400",
      dtColor: "text-gray-500",
      ddColor: "text-gray-900",
    },
    {
      name: "Saved Space",
      value: formatSize(stats.saved_space),
      icon: DocumentDuplicateIcon,
      iconColor: "text-green-400",
      dtColor: "text-green-500",
      ddColor: "text-green-900",
    },
  ];
};
