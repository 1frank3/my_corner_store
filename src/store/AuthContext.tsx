import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  DEFAULT_OWNER_NAME,
  DEFAULT_OWNER_PIN,
  getRolePermissions,
  type RolePermissions,
} from '@/constants/employees';
import {
  createEmployee,
  getActiveEmployee,
  listEmployees,
  setActiveEmployeeId,
  updateEmployee,
  verifyOwnerPin,
} from '@/services/employees/employeesService';
import { EmployeesDomainError } from '@/services/employees/errors';
import type { Employee, EmployeeInput, OperatorRef } from '@/types/employees';

const FALLBACK_OWNER: Employee = {
  id: 1,
  name: DEFAULT_OWNER_NAME,
  phone: '',
  role: 'owner',
  pin: DEFAULT_OWNER_PIN,
  isActive: true,
  createdAt: '',
  updatedAt: '',
};

export interface AuthContextValue {
  activeEmployee: Employee;
  operatorRef: OperatorRef;
  permissions: RolePermissions;
  employees: Employee[];
  loading: boolean;
  switchModalVisible: boolean;
  openSwitchModal: () => void;
  closeSwitchModal: () => void;
  refreshEmployees: () => Promise<void>;
  switchEmployee: (employeeId: number, pin: string) => Promise<void>;
  authorizeOwnerPin: (pin: string) => Promise<boolean>;
  saveEmployee: (input: EmployeeInput, employeeId?: number) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const db = useSQLiteContext();

  const [activeEmployee, setActiveEmployee] = useState<Employee>(FALLBACK_OWNER);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [switchModalVisible, setSwitchModalVisible] = useState(false);

  const refreshEmployees = useCallback(async () => {
    const [allEmployees, currentActive] = await Promise.all([
      listEmployees(db),
      getActiveEmployee(db),
    ]);
    setEmployees(allEmployees);
    setActiveEmployee(currentActive);
  }, [db]);

  useEffect(() => {
    let cancelled = false;

    async function initAuth() {
      try {
        const [allEmployees, currentActive] = await Promise.all([
          listEmployees(db),
          getActiveEmployee(db),
        ]);
        if (!cancelled) {
          setEmployees(allEmployees);
          setActiveEmployee(currentActive);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initAuth();

    return () => {
      cancelled = true;
    };
  }, [db]);

  const openSwitchModal = useCallback(() => {
    setSwitchModalVisible(true);
  }, []);

  const closeSwitchModal = useCallback(() => {
    setSwitchModalVisible(false);
  }, []);

  const switchEmployee = useCallback(
    async (employeeId: number, pin: string) => {
      const target = employees.find((item) => item.id === employeeId);
      if (!target || !target.isActive) {
        throw new EmployeesDomainError('El empleado seleccionado no está activo.');
      }
      if (target.pin !== pin.trim()) {
        throw new EmployeesDomainError('PIN incorrecto.');
      }

      await setActiveEmployeeId(db, target.id);
      setActiveEmployee(target);
      setSwitchModalVisible(false);
    },
    [db, employees]
  );

  const authorizeOwnerPin = useCallback(
    async (pin: string) => verifyOwnerPin(db, pin),
    [db]
  );

  const saveEmployee = useCallback(
    async (input: EmployeeInput, employeeId?: number) => {
      if (employeeId !== undefined) {
        await updateEmployee(db, employeeId, input);
      } else {
        await createEmployee(db, input);
      }
      await refreshEmployees();
    },
    [db, refreshEmployees]
  );

  const permissions = useMemo(
    () => getRolePermissions(activeEmployee.role),
    [activeEmployee.role]
  );

  const operatorRef = useMemo<OperatorRef>(
    () => ({ id: activeEmployee.id, name: activeEmployee.name }),
    [activeEmployee.id, activeEmployee.name]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      activeEmployee,
      operatorRef,
      permissions,
      employees,
      loading,
      switchModalVisible,
      openSwitchModal,
      closeSwitchModal,
      refreshEmployees,
      switchEmployee,
      authorizeOwnerPin,
      saveEmployee,
    }),
    [
      activeEmployee,
      operatorRef,
      permissions,
      employees,
      loading,
      switchModalVisible,
      openSwitchModal,
      closeSwitchModal,
      refreshEmployees,
      switchEmployee,
      authorizeOwnerPin,
      saveEmployee,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
