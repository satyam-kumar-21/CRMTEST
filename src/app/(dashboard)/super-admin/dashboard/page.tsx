'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Users,
  HardDrive,
  TrendingUp,
  ShieldAlert,
  DollarSign,
  Plus,
  Search,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Ban,
  CheckCircle2,
  Trash2,
  X,
  Sparkles,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { superAdminService, ICompany } from '@/services/superAdminService';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

const growthData = [
  { month: 'Jan', revenue: 12000, tenants: 4 },
  { month: 'Feb', revenue: 15000, tenants: 6 },
  { month: 'Mar', revenue: 18000, tenants: 8 },
  { month: 'Apr', revenue: 24500, tenants: 10 },
];

export default function SuperAdminDashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'companies'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State for New Company
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    password: string;
    plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE';
    storageLimitMB: number;
    employeeLimit: number;
    branchLimit: number;
  }>({
    name: '',
    email: '',
    phone: '',
    password: '',
    plan: 'PROFESSIONAL',
    storageLimitMB: 5120,
    employeeLimit: 25,
    branchLimit: 1,
  });

  // Data Queries
  const { data: stats } = useQuery({
    queryKey: ['superAdminStats'],
    queryFn: superAdminService.getDashboardStats,
  });

  const { data: companies = [] } = useQuery<ICompany[]>({
    queryKey: ['companies'],
    queryFn: () => superAdminService.getCompanies(),
  });

  // Mutations with explicit typing
  const createCompanyMutation = useMutation({
    mutationFn: (data: { name: string; email: string; phone: string; password: string; plan: 'BASIC' | 'PROFESSIONAL' | 'ENTERPRISE'; storageLimitMB: number; employeeLimit: number; branchLimit: number }) =>
      superAdminService.createCompany(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['superAdminStats'] });
      setIsModalOpen(false);
      setFormData({ name: '', email: '', phone: '', password: '', plan: 'PROFESSIONAL', storageLimitMB: 5120, employeeLimit: 25, branchLimit: 1 });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED' }) =>
      superAdminService.updateCompanyStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['superAdminStats'] });
    },
  });

  const deleteCompanyMutation = useMutation({
    mutationFn: (id: string) => superAdminService.deleteCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['superAdminStats'] });
    },
  });

  const handleLogout = async () => {
    try {
      await superAdminService.logout();
    } finally {
      window.location.href = '/super-admin/login';
    }
  };

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    createCompanyMutation.mutate(formData);
  };

  const filteredCompanies = companies.filter(
    (c: ICompany) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyCode?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cards = [
    { title: 'Total Companies', value: stats?.totalCompanies ?? 0, icon: Building2, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { title: 'Active Tenants', value: stats?.activeCompanies ?? 0, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { title: 'Suspended/Blocked', value: stats?.suspendedCompanies ?? 0, icon: ShieldAlert, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { title: 'Total Employees', value: stats?.totalEmployees ?? 0, icon: Users, color: 'text-sky-400', bg: 'bg-sky-500/10' },
    { title: 'Storage Used', value: `${((stats?.totalStorageUsedMB || 0) / 1024).toFixed(2)} GB`, icon: HardDrive, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { title: 'Est. Revenue', value: `$${stats?.revenueEstimate?.toLocaleString() ?? 0}`, icon: DollarSign, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  return (
    <ProtectedRoute type="super-admin" roles={['SUPER_ADMIN']}>
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-hidden">
      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex flex-col justify-between p-4 z-20">
        <div className="space-y-8">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="font-extrabold tracking-tight text-white text-base">NEXUS CRM</h2>
              <p className="text-[10px] font-semibold tracking-widest text-indigo-400 uppercase">Super Admin</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'overview'
                  ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              System Overview
            </button>

            <button
              onClick={() => setActiveTab('companies')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'companies'
                  ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4" />
                Company Directory
              </div>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                {companies.length}
              </span>
            </button>
          </nav>
        </div>

        {/* User Profile & Logout */}
        <div className="border-t border-slate-800/80 pt-4 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="h-9 w-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 text-xs">
              SA
            </div>
            <div className="flex-1 truncate">
              <p className="text-xs font-semibold text-slate-200 truncate">Platform Admin</p>
              <p className="text-[11px] text-slate-500 truncate">admin@gmail.com</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-lg transition-all"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Console
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
        {/* Header */}
        <header className="h-16 border-b border-slate-800/80 px-8 flex items-center justify-between bg-slate-900/40 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-white tracking-tight">
              {activeTab === 'overview' ? 'Platform Control Center' : 'Tenant Management'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-xs px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-500/20 transition-all border border-indigo-400/30 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Provision Company
            </button>
          </div>
        </header>

        {/* Scrollable View */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {activeTab === 'overview' && (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {cards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 hover:border-slate-700 transition-all shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {card.title}
                        </span>
                        <div className={`p-2 rounded-lg ${card.bg}`}>
                          <Icon className={`h-4 w-4 ${card.color}`} />
                        </div>
                      </div>
                      <div className="mt-3 text-2xl font-black text-white tracking-tight">{card.value}</div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Chart */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-base font-bold text-white">Platform Growth & Revenue</h2>
                    <p className="text-xs text-slate-400">Monthly aggregate subscription analytics</p>
                  </div>
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={growthData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '8px',
                          color: '#f8fafc',
                        }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* Companies Directory View */}
          {(activeTab === 'companies' || activeTab === 'overview') && (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">Registered Companies</h2>
                  <p className="text-xs text-slate-400">Active tenants and platform provisioning status</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search company name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-lg border border-slate-800/80">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3.5">Company</th>
                      <th className="p-3.5">Code</th>
                      <th className="p-3.5">Plan</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredCompanies.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-500">
                          No registered companies found.
                        </td>
                      </tr>
                    ) : (
                      filteredCompanies.map((company: ICompany) => (
                        <tr key={company._id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="p-3.5 font-medium text-white">
                            <div>{company.name}</div>
                            <div className="text-[11px] text-slate-500 font-normal">{company.email}</div>
                          </td>
                          <td className="p-3.5 font-mono text-indigo-400 font-semibold">{company.companyCode}</td>
                          <td className="p-3.5">
                            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px] font-semibold">
                              {company.plan}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                company.status === 'ACTIVE'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : company.status === 'SUSPENDED'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {company.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right space-x-2">
                            {company.status === 'ACTIVE' ? (
                              <button
                                onClick={() => updateStatusMutation.mutate({ id: company._id, status: 'SUSPENDED' })}
                                title="Suspend Tenant"
                                className="p-1.5 hover:bg-amber-500/10 text-amber-400 rounded transition-colors"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => updateStatusMutation.mutate({ id: company._id, status: 'ACTIVE' })}
                                title="Activate Tenant"
                                className="p-1.5 hover:bg-emerald-500/10 text-emerald-400 rounded transition-colors"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${company.name}?`)) {
                                  deleteCompanyMutation.mutate(company._id);
                                }
                              }}
                              title="Delete Tenant"
                              className="p-1.5 hover:bg-rose-500/10 text-rose-400 rounded transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= PROVISION COMPANY MODAL ================= */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Provision New Company Tenant</h3>
                  <p className="text-xs text-slate-400">Create an organization workspace and auto-assign credentials</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCompany} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Acme Corp"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Owner Email</label>
                    <input
                      type="email"
                      required
                      placeholder="admin@acme.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
                    <input
                      type="text"
                      required
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Password</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Create company admin password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Subscription Plan</label>
                    <select
                      value={formData.plan}
                      onChange={(e) => setFormData({ ...formData, plan: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="BASIC">BASIC</option>
                      <option value="PROFESSIONAL">PROFESSIONAL</option>
                      <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Storage (MB)</label>
                    <input
                      type="number"
                      required
                      value={formData.storageLimitMB}
                      onChange={(e) => setFormData({ ...formData, storageLimitMB: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Employee Cap</label>
                    <input
                      type="number"
                      required
                      value={formData.employeeLimit}
                      onChange={(e) => setFormData({ ...formData, employeeLimit: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createCompanyMutation.isPending}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-all shadow-md"
                  >
                    {createCompanyMutation.isPending ? 'Provisioning...' : 'Provision Tenant'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
    </ProtectedRoute>
  );
}