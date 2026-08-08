import { api } from '@/lib/api';

export interface ICompany {
  _id: string;
  companyIdString?: string;
  companyCode: string;
  name: string;
  email: string;
  phone?: string;
  plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
  status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';
  storageLimitMB?: number;
  employeeLimit?: number;
  branchLimit?: number;
  createdAt?: string;
}

export interface ISuperAdminStats {
  totalCompanies: number;
  activeCompanies: number;
  blockedCompanies: number;
  suspendedCompanies: number;
  totalEmployees: number;
  totalCompanyAdmins: number;
  totalStorageUsedMB: number;
  monthlyGrowthPercentage?: number;
  revenueEstimate?: number;
}

export const superAdminService = {
  login: async (credentials: { email: string; password: string }) => {
    const res = await api.post('/super-admin/login', credentials);
    return res.data;
  },

  getDashboardStats: async (): Promise<ISuperAdminStats> => {
    const res = await api.get('/super-admin/dashboard');
    return res.data.data;
  },

  getCompanies: async (page = 1, search = ''): Promise<ICompany[]> => {
    const query = new URLSearchParams({ page: String(page), search });
    const res = await api.get(`/super-admin/companies?${query.toString()}`);
    return res.data.data;
  },

  updateStatus: async (id: string, status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED'): Promise<ICompany> => {
    const res = await api.patch(`/super-admin/companies/${id}/status`, { status });
    return res.data.data;
  },

  createCompany: async (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
    plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    storageLimitMB: number;
    employeeLimit: number;
    branchLimit: number;
  }): Promise<ICompany> => {
    const res = await api.post('/super-admin/companies', data);
    return res.data.data;
  },

  updateCompanyStatus: async (
    id: string,
    status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED'
  ): Promise<ICompany> => {
    const res = await api.patch(`/super-admin/companies/${id}/status`, { status });
    return res.data.data;
  },

  deleteCompany: async (id: string): Promise<void> => {
    await api.delete(`/super-admin/companies/${id}`);
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};