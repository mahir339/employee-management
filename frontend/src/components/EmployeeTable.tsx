import { Search, X, MapPin, Pencil, Trash2, UserPlus } from 'lucide-react';
import type { Employee, EmployeeStatus } from '../types/employee';

interface EmployeeTableProps {
  employees: Employee[];
  search: string;
  onSearchChange: (val: string) => void;
  selectedDepartment: string;
  onDepartmentChange: (dept: string) => void;
  departments: string[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onAddNew: () => void;
}

const AVATAR_TONES = [
  'bg-indigo-50 text-indigo-600 ring-indigo-500/15',
  'bg-emerald-50 text-emerald-600 ring-emerald-500/15',
  'bg-amber-50 text-amber-700 ring-amber-500/15',
  'bg-sky-50 text-sky-600 ring-sky-500/15',
  'bg-rose-50 text-rose-600 ring-rose-500/15',
  'bg-violet-50 text-violet-600 ring-violet-500/15',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

const STATUS_STYLES: Record<EmployeeStatus, { pill: string; dot: string }> = {
  Active: {
    pill: 'bg-emerald-50/80 text-emerald-700 ring-emerald-600/15',
    dot: 'bg-emerald-500',
  },
  Onboarding: {
    pill: 'bg-sky-50/80 text-sky-700 ring-sky-600/15',
    dot: 'bg-sky-500',
  },
  'On Leave': {
    pill: 'bg-amber-50/80 text-amber-700 ring-amber-600/15',
    dot: 'bg-amber-500',
  },
};

export function EmployeeTable({
  employees,
  search,
  onSearchChange,
  selectedDepartment,
  onDepartmentChange,
  departments,
  onEdit,
  onDelete,
  onAddNew,
}: EmployeeTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, role, or email..."
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50/60 pr-8 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {departments.map((dept) => {
            const isActive = selectedDepartment === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => onDepartmentChange(dept)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>
      </div>

      {employees.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-sm font-medium text-zinc-900">No team members match your filters</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try clearing your search query or add a new employee to the directory.
          </p>
          <div className="mt-4 flex items-center gap-2">
            {(search || selectedDepartment !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onDepartmentChange('All');
                }}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Reset filters
              </button>
            )}
            <button
              type="button"
              onClick={onAddNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Employee
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-zinc-50/60 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                <th className="py-3 pr-4 pl-5">Employee</th>
                <th className="px-4 py-3">Role &amp; Department</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Joined</th>
                <th className="py-3 pr-5 pl-4 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 text-sm">
              {employees.map((emp) => {
                const statusStyle = STATUS_STYLES[emp.status] ?? STATUS_STYLES.Active;
                return (
                  <tr
                    key={emp.id}
                    onClick={() => onEdit(emp)}
                    className="group cursor-pointer transition-colors hover:bg-zinc-50/90"
                  >
                    <td className="py-3.5 pr-4 pl-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset ${getAvatarTone(
                            emp.full_name
                          )}`}
                        >
                          {getInitials(emp.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-zinc-900">{emp.full_name}</p>
                          <p className="truncate text-xs text-zinc-500">{emp.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-medium text-zinc-800">{emp.role}</p>
                      <span className="mt-0.5 inline-block rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                        {emp.department}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyle.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                        {emp.status}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
                        {emp.location}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-zinc-500 tabular-nums">
                      {emp.joined_date}
                    </td>

                    <td className="py-3.5 pr-5 pl-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(emp);
                          }}
                          title="Edit employee"
                          className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(emp);
                          }}
                          title="Remove employee"
                          className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
