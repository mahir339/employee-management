export type EmployeeStatus = 'Active' | 'Onboarding' | 'On Leave';

export interface Employee {
  id: number;
  full_name: string;
  email: string;
  role: string;
  department: string;
  status: EmployeeStatus;
  location: string;
  joined_date: string;
}

export type EmployeePayload = Omit<Employee, 'id'>;
