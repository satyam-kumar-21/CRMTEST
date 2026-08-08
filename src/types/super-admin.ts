export interface ICompany {
  _id: string;
  companyIdString: string;
  companyCode: string;
  name: string;
  email: string;
  phone: string;
  logo?: string;
  status: 'ACTIVE' | 'BLOCKED' | 'SUSPENDED' | 'DELETED';
  plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE' | 'UNLIMITED';
  storageLimitMB: number;
  storageUsedMB: number;
  employeeLimit: number;
  branchLimit: number;
  planExpiryDate: string;
  createdAt: string;
}

export interface ISuperAdminStats {
  totalCompanies: number;
  activeCompanies: number;
  blockedCompanies: number;
  suspendedCompanies: number;
  totalEmployees: number;
  totalCompanyAdmins: number;
  totalStorageUsedMB: number;
  monthlyGrowthPercentage: number;
  revenueEstimate: number;
}