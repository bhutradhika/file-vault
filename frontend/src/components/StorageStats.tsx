import React from "react";
import { StorageStats as StorageStatsType } from "../types/file";
import { buildStatsArray } from "../utils/file";

interface StorageStatsProps {
  stats: StorageStatsType;
}

export const StorageStats: React.FC<StorageStatsProps> = ({ stats }) => {
  const statsData = buildStatsArray(stats);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {statsData.map((stat) => (
        <div
          key={stat.name}
          className="bg-white overflow-hidden shadow rounded-lg"
        >
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon
                  className={`h-6 w-6 ${stat.iconColor}`}
                  aria-hidden="true"
                />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt
                    className={`text-sm font-medium ${stat.dtColor} truncate`}
                  >
                    {stat.name}
                  </dt>
                  <dd>
                    <div className={`text-lg font-medium ${stat.ddColor}`}>
                      {stat.value}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
