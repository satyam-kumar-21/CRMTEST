'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, ShieldOff, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { superAdminService } from '@/services/superAdminService';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function CompaniesManagementPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['companies', page, search],
    queryFn: () => superAdminService.getCompanies(page, search),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED' }) =>
      superAdminService.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Company status updated successfully');
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });

  return (
    <ProtectedRoute type="super-admin" roles={['SUPER_ADMIN']}>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Companies Management</h1>
          <p className="text-slate-400 text-sm mt-1">Provision and govern enterprise tenants</p>
        </div>
        <button
          onClick={() => toast.info('Provisioning modal interface ready')}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
        >
          <Plus className="h-4 w-4" /> Provision Company
        </button>
      </div>

      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 w-72">
        <Search className="h-4 w-4 text-slate-500 mr-2" />
        <input
          type="text"
          placeholder="Search tenant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent text-sm text-slate-200 focus:outline-none w-full"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-xs">
            <tr>
              <th className="p-4">Company</th>
              <th className="p-4">Code</th>
              <th className="p-4">Plan</th>
              <th className="p-4">Status</th>
              <th className="p-4">Employees</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  Loading tenants...
                </td>
              </tr>
            ) : (
              data?.map((company: any) => (
                <tr key={company._id} className="hover:bg-slate-800/50">
                  <td className="p-4 font-medium text-slate-100">{company.name}</td>
                  <td className="p-4 text-indigo-400 font-mono">{company.companyCode}</td>
                  <td className="p-4">{company.plan}</td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs rounded-full font-semibold ${
                        company.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {company.status}
                    </span>
                  </td>
                  <td className="p-4">{company.employeeLimit} max</td>
                  <td className="p-4 text-right">
                    {company.status === 'ACTIVE' ? (
                      <button
                        onClick={() => statusMutation.mutate({ id: company._id, status: 'SUSPENDED' })}
                        className="text-rose-400 hover:text-rose-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ShieldOff className="h-3.5 w-3.5" /> Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => statusMutation.mutate({ id: company._id, status: 'ACTIVE' })}
                        className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
    </ProtectedRoute>
  );
}