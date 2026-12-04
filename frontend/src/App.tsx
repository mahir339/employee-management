import { useEffect, useMemo, useState } from 'react';
import { Plus, Building2, CheckCircle2 } from 'lucide-react';
import type { Employee, EmployeePayload } from './types/employee';
import {
  fetchEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from './api/employees';
import { StatsStrip } from './components/StatsStrip';
import { EmployeeTable } from './components/EmployeeTable';
import { EmployeeDrawer } from './components/EmployeeDrawer';

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 2600);
  }

  async function loadDirectory() {
    try {
      const data = await fetchEmployees();
      setEmployees(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDirectory();
  }, []);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(employees.map((e) => e.department)));
    return ['All', ...unique];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesDept =
        selectedDepartment === 'All' || emp.department === selectedDepartment;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        emp.full_name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [employees, search, selectedDepartment]);

  function openAddDrawer() {
    setEditingEmployee(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(employee: Employee) {
    setEditingEmployee(employee);
    setDrawerOpen(true);
  }

  async function handleSave(payload: EmployeePayload, existingId?: number) {
    if (existingId) {
      const updated = await updateEmployee(existingId, payload);
      setEmployees((prev) => prev.map((e) => (e.id === existingId ? updated : e)));
      showToast(`Updated ${updated.full_name}`);
    } else {
      const created = await createEmployee(payload);
      setEmployees((prev) => [created, ...prev]);
      showToast(`Added ${created.full_name} to directory`);
    }
  }

  async function handleDelete(employee: Employee) {
    await deleteEmployee(employee.id);
    setEmployees((prev) => prev.filter((e) => e.id !== employee.id));
    showToast(`Removed ${employee.full_name}`);
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-xs">
              <Building2 className="h-4 w-4" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-zinc-900">
                People Directory
              </h1>
              <p className="text-[11px] text-zinc-500">Organization &amp; Team Workspace</p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddDrawer}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 text-xs font-medium text-white shadow-xs transition-all hover:bg-zinc-800 active:scale-[0.99]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
            Add Employee
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <StatsStrip employees={employees} />

        {loading ? (
          <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-white p-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
            ))}
          </div>
        ) : (
          <EmployeeTable
            employees={filteredEmployees}
            search={search}
            onSearchChange={setSearch}
            selectedDepartment={selectedDepartment}
            onDepartmentChange={setSelectedDepartment}
            departments={departments}
            onEdit={openEditDrawer}
            onDelete={handleDelete}
            onAddNew={openAddDrawer}
          />
        )}
      </main>

      <EmployeeDrawer
        isOpen={drawerOpen}
        employee={editingEmployee}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
      />

      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
