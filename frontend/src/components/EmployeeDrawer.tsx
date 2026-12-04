import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Employee, EmployeePayload, EmployeeStatus } from '../types/employee';

interface EmployeeDrawerProps {
  isOpen: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSave: (payload: EmployeePayload, existingId?: number) => Promise<void>;
}

const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Operations', 'Marketing'];
const STATUSES: EmployeeStatus[] = ['Active', 'Onboarding', 'On Leave'];

const EMPTY_FORM: EmployeePayload = {
  full_name: '',
  email: '',
  role: '',
  department: 'Engineering',
  status: 'Active',
  location: 'Remote',
  joined_date: new Date().toISOString().split('T')[0],
};

export function EmployeeDrawer({ isOpen, employee, onClose, onSave }: EmployeeDrawerProps) {
  const [form, setForm] = useState<EmployeePayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (employee) {
      setForm({
        full_name: employee.full_name,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        status: employee.status,
        location: employee.location,
        joined_date: employee.joined_date,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [employee, isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form, employee?.id);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const previewInitials = form.full_name.trim()
    ? form.full_name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'NE';

  return (
    <div
      className={`fixed inset-0 z-50 transition-visibility duration-200 ${
        isOpen ? 'visible' : 'invisible pointer-events-none'
      }`}
    >
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-zinc-950/25 backdrop-blur-[2px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-zinc-200/80 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-900">
              {employee ? 'Edit Team Member' : 'Add Team Member'}
            </h2>
            <p className="text-xs text-zinc-500">
              {employee ? `Employee ID #${employee.id}` : 'Create a new profile in the directory'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-zinc-200/60 bg-zinc-50/70 px-6 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
              {previewInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-900">
                {form.full_name || 'New Employee'}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {form.role || 'Role title'} · {form.department}
              </p>
            </div>
          </div>
        </div>

        <form id="employee-form" onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Full Name</label>
            <input
              required
              type="text"
              placeholder="e.g. Vikram Sharma"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Work Email</label>
            <input
              required
              type="email"
              placeholder="vikram@company.io"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">Location</label>
              <input
                required
                type="text"
                placeholder="Bengaluru / Remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Job Role</label>
            <input
              required
              type="text"
              placeholder="e.g. Senior Backend Engineer"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Employment Status</label>
            <div className="grid grid-cols-3 gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-1">
              {STATUSES.map((st) => {
                const active = form.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setForm({ ...form, status: st })}
                    className={`rounded-md py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200/80'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">Joining Date</label>
            <input
              required
              type="date"
              value={form.joined_date}
              onChange={(e) => setForm({ ...form, joined_date: e.target.value })}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 tabular-nums focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200/80 bg-zinc-50/60 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="employee-form"
            disabled={saving}
            className="h-9 rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : employee ? 'Save Changes' : 'Create Profile'}
          </button>
        </div>
      </aside>
    </div>
  );
}
