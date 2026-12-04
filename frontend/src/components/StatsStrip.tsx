import { Users, UserCheck, Layers } from 'lucide-react';
import type { Employee } from '../types/employee';

interface StatsStripProps {
  employees: Employee[];
}

export function StatsStrip({ employees }: StatsStripProps) {
  const total = employees.length;
  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const departmentCount = new Set(employees.map((e) => e.department)).size;

  const cards = [
    {
      label: 'Total Team Members',
      value: total,
      sub: 'Across all locations',
      icon: Users,
      iconBg: 'bg-zinc-100 text-zinc-700',
    },
    {
      label: 'Active Status',
      value: activeCount,
      sub: total > 0 ? `${Math.round((activeCount / total) * 100)}% of workforce` : '0% of workforce',
      icon: UserCheck,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Departments',
      value: departmentCount,
      sub: 'Active functional units',
      icon: Layers,
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="flex items-start justify-between rounded-xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div>
              <p className="text-xs font-medium text-zinc-500">{card.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{card.sub}</p>
            </div>
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconBg}`}>
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
