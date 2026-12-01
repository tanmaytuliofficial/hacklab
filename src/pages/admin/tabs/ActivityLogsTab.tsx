import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { ActivityLog } from '../../../types';
import {
  Activity,
  Search,
  Filter,
  Shield,
  Clock,
  RotateCcw,
} from 'lucide-react';

export const ActivityLogsTab: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>(() => DataService.getActivityLogs());
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      search === '' ||
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase());

    const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;

    return matchesSearch && matchesModule;
  });

  const modules = ['all', ...Array.from(new Set(logs.map((l) => l.module)))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Security & Activity Audit Logs</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Immutable log of administrative decisions, permission modifications, and system events.
          </p>
        </div>

        <button
          onClick={() => setLogs(DataService.getActivityLogs())}
          className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/10 text-white border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Refresh Audit Trail</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by admin name, action, details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none cursor-pointer"
          >
            {modules.map((m) => (
              <option key={m} value={m} className="bg-[#0B0B0E]">
                Module: {m.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Operator / User</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Module</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-white/90">
            {filteredLogs.map((l) => (
              <tr key={l.id} className="hover:bg-white/[0.02] transition-colors font-mono">
                <td className="py-3 px-4 text-[#9CA3AF] text-[11px] whitespace-nowrap">
                  {new Date(l.timestamp).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </td>
                <td className="py-3 px-4 font-bold text-white font-sans">{l.userName}</td>
                <td className="py-3 px-4">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] text-white/70">
                    {l.userRole}
                  </span>
                </td>
                <td className="py-3 px-4 text-[#FFFFFF] text-[11px]">{l.module}</td>
                <td className="py-3 px-4 font-bold text-white/80">{l.action}</td>
                <td className="py-3 px-4 text-[#9CA3AF] font-sans text-xs max-w-md truncate">
                  {l.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
