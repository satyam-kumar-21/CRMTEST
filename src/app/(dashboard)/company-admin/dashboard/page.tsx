'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, CreditCard, Hash, Layers, MessageSquare, Settings, TrendingUp, UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { companyService, ICompanyDashboard, ICompanyEmployee } from '@/services/companyService';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { CompanyAdminSidebar, type CompanyAdminNavItem } from './components/CompanyAdminSidebar';
import { AddEmployeeModal } from './components/AddEmployeeModal';
import { BillingSection } from './components/BillingSection';
import { ChatSection } from './components/workspaceChat';
import { CreateGroupModal } from './components/CreateGroupModal';
import { DepartmentsSection } from './components/DepartmentsSection';
import { EmployeesSection } from './components/EmployeesSection';
import { GroupsSection } from './components/GroupsSection';
import { LeadsSection, SalesSection } from './components/SalesLeadsSections';
import { OverviewSection } from './components/OverviewSection';
import { SalesAnalyticsModal } from './components/SalesAnalyticsModal';
import { SettingsSection } from './components/SettingsSection';
import { mapCompanyEmployee } from './employeeMapper';
import { INITIAL_DEPARTMENTS } from './components/DepartmentsSection';
import { INITIAL_GROUPS } from './components/GroupsSection';
import type { ChatFilter, IEmployee, IGroupChannel, IDepartment, NavSection, TimeframeFilter } from './types';

export default function CompanyAdminDashboardPage() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [employeesList, setEmployeesList] = useState<IEmployee[]>([]);
  const [groupsList, setGroupsList] = useState<IGroupChannel[]>(INITIAL_GROUPS);
  const [departmentsList] = useState<IDepartment[]>(INITIAL_DEPARTMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [employeeRoleFilter, setEmployeeRoleFilter] = useState('all');
  const [selectedEmployeeForSales, setSelectedEmployeeForSales] = useState<IEmployee | null>(null);
  const [salesTimeframeFilter, setSalesTimeframeFilter] = useState<TimeframeFilter>('month');
  const [activeChatFilter, setActiveChatFilter] = useState<ChatFilter>('all');
  const [selectedChatId, setSelectedChatId] = useState('grp-1');
  const [chatMessageInput, setChatMessageInput] = useState('');
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpUsername, setNewEmpUsername] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPassword, setNewEmpPassword] = useState('');
  const [newEmpPhone, setNewEmpPhone] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('EMPLOYEE');
  const [newEmpDept, setNewEmpDept] = useState('Engineering');
  const [newEmpTarget, setNewEmpTarget] = useState(40000);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupPrivacy, setNewGroupPrivacy] = useState<'public' | 'private'>('public');

  const { data: dashboard, isLoading } = useQuery<ICompanyDashboard>({ queryKey: ['companyDashboard'], queryFn: companyService?.getDashboard ? companyService.getDashboard : async () => ({ company: { name: 'Techno Sky Solutions', companyCode: 'TSS-8890' } } as any), retry: false });
  const { data: companyEmployees } = useQuery<ICompanyEmployee[]>({ queryKey: ['companyEmployees'], queryFn: companyService.getEmployees, retry: false });

  useEffect(() => {
    if (companyEmployees) {
      const sortedEmployees = [...companyEmployees].sort((left, right) => new Date(right.latestChatAt || 0).getTime() - new Date(left.latestChatAt || 0).getTime());
      setEmployeesList(sortedEmployees.map(mapCompanyEmployee));
    }
  }, [companyEmployees]);
  useEffect(() => {
    if (dashboard?.groups?.length) {
      setGroupsList(dashboard.groups.map((group) => ({ id: group._id, name: group.name, description: group.description, membersCount: 0, privacy: 'public', createdDate: new Date(group.createdAt).toLocaleDateString() })));
    }
  }, [dashboard]);

  const filteredEmployees = useMemo(() => employeesList.filter((employee) => {
    const query = searchQuery.toLowerCase();
    return (employee.name.toLowerCase().includes(query) || employee.email.toLowerCase().includes(query)) && (employeeRoleFilter === 'all' || employee.department.toLowerCase() === employeeRoleFilter.toLowerCase());
  }), [employeesList, searchQuery, employeeRoleFilter]);

  const navigationMenu: CompanyAdminNavItem[] = [
    { id: 'overview', label: 'Overview', icon: Activity }, { id: 'chat', label: 'Workspace Chat', icon: MessageSquare, badge: 'Live' },
    { id: 'employees', label: 'Employees Directory', icon: Users, count: employeesList.length }, { id: 'groups', label: 'Channels & Groups', icon: Hash, count: groupsList.length },
    { id: 'sales', label: 'Sales', icon: TrendingUp }, { id: 'leads', label: 'Leads', icon: UserPlus }, { id: 'departments', label: 'Departments', icon: Layers },
    { id: 'billing', label: 'Billing & Plan', icon: CreditCard }, { id: 'settings', label: 'Company Settings', icon: Settings },
  ];

  const handleSendChatMessage = async () => {
    if (!chatMessageInput.trim()) return;
    await companyService.postConversationMessage(selectedChatId, { content: chatMessageInput.trim() });
    setChatMessageInput('');
  };

  const handleAddEmployeeSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const createdEmployee = await companyService.createEmployee({ employeeId: newEmpId.trim(), username: newEmpUsername.trim(), name: newEmpName.trim(), email: newEmpEmail.trim(), password: newEmpPassword, phone: newEmpPhone.trim(), role: newEmpRole, monthlySalesTarget: Number(newEmpTarget) || 0 });
      setEmployeesList((current) => [mapCompanyEmployee({ ...createdEmployee, _id: createdEmployee.id, employeeId: createdEmployee.employeeId, username: createdEmployee.username, phone: newEmpPhone, monthlySalesTarget: Number(newEmpTarget) || 0, monthlySalesAchieved: 0, leadsAssigned: 0, leadsConverted: 0, isSuspended: false, createdAt: new Date().toISOString() }), ...current]);
      setNewEmpId(''); setNewEmpUsername(''); setNewEmpName(''); setNewEmpEmail(''); setNewEmpPassword(''); setNewEmpPhone(''); setNewEmpTarget(40000); setShowAddEmployeeModal(false); toast.success('Employee account created');
    } catch (error: any) { toast.error(error.response?.data?.message || 'Unable to create employee account'); }
  };

  const handleCreateGroupSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newGroupName.trim()) return;
    setGroupsList((current) => [{ id: `grp-${Date.now()}`, name: newGroupName.trim(), description: newGroupDesc.trim() || 'General channel for enterprise discussions', membersCount: 1, privacy: newGroupPrivacy, createdDate: 'Just Now' }, ...current]);
    setNewGroupName(''); setNewGroupDesc(''); setShowCreateGroupModal(false);
  };

  const handleToggleEmployeeBlock = async (employee: IEmployee) => {
    try {
      await companyService.updateEmployeeStatus(employee.id, !employee.isSuspended);
      setEmployeesList((current) => current.map((item) => item.id === employee.id ? { ...item, isSuspended: !employee.isSuspended, status: !employee.isSuspended ? 'offline' : 'active' } : item));
      toast.success(`${employee.name} ${employee.isSuspended ? 'unblocked' : 'blocked'}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to update employee status');
    }
  };

  const handleDeleteEmployee = async (employee: IEmployee) => {
    if (!window.confirm(`Delete ${employee.name}? This action cannot be undone.`)) return;
    try {
      await companyService.deleteEmployee(employee.id);
      setEmployeesList((current) => current.filter((item) => item.id !== employee.id));
      setSelectedEmployeeForSales((current) => current?.id === employee.id ? null : current);
      toast.success(`${employee.name} deleted`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Unable to delete employee');
    }
  };

  const calculateSalesAnalytics = (employee: IEmployee, timeframe: TimeframeFilter) => {
    let target = employee.salesTarget.monthlyTarget;
    let achieved = employee.salesTarget.monthlyAchieved;
    if (timeframe === 'today') { target = Math.round(employee.salesTarget.monthlyTarget / 20); achieved = employee.salesTarget.hourlyAchievedToday; }
    if (timeframe === 'year') { target = employee.salesTarget.yearlyTarget; achieved = employee.salesTarget.yearlyAchieved; }
    if (timeframe === 'all') { target = employee.salesTarget.yearlyTarget * 2; achieved = employee.salesTarget.yearlyAchieved + 150000; }
    const history = timeframe === 'today' ? employee.salesHistory.filter((sale) => sale.timeframe === 'today') : timeframe === 'month' ? employee.salesHistory.filter((sale) => sale.timeframe === 'today' || sale.timeframe === 'month') : employee.salesHistory;
    return { target, achieved, remaining: Math.max(0, target - achieved), progressPercent: Math.min(100, Math.round((achieved / (target || 1)) * 100)), history };
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center bg-slate-950 text-slate-100"><p className="text-sm text-slate-400">Loading Enterprise Dashboard...</p></div>;

  return <ProtectedRoute type="company" roles={['COMPANY_ADMIN']}><div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased"><div className="grid min-h-screen lg:grid-cols-[280px_1fr]"><CompanyAdminSidebar companyName={dashboard?.company?.name} companyCode={dashboard?.company?.companyCode} navigationMenu={navigationMenu} activeSection={activeSection} setActiveSection={setActiveSection} /><main className="flex flex-col h-screen overflow-hidden bg-slate-950">
    {activeSection === 'overview' && <OverviewSection employees={employeesList} setActiveSection={setActiveSection} onAddEmployee={() => setShowAddEmployeeModal(true)} />}
    {activeSection === 'chat' && <ChatSection groups={groupsList} employees={employeesList} activeFilter={activeChatFilter} setActiveFilter={setActiveChatFilter} selectedChatId={selectedChatId} setSelectedChatId={setSelectedChatId} messageInput={chatMessageInput} setMessageInput={setChatMessageInput} onSendMessage={handleSendChatMessage} onCreateGroup={() => setShowCreateGroupModal(true)} />}
    {activeSection === 'employees' && <EmployeesSection employees={employeesList} filteredEmployees={filteredEmployees} searchQuery={searchQuery} setSearchQuery={setSearchQuery} employeeRoleFilter={employeeRoleFilter} setEmployeeRoleFilter={setEmployeeRoleFilter} onSelectEmployee={setSelectedEmployeeForSales} onAddEmployee={() => setShowAddEmployeeModal(true)} onToggleBlock={handleToggleEmployeeBlock} onDeleteEmployee={handleDeleteEmployee} />}
    {activeSection === 'sales' && <SalesSection />}
    {activeSection === 'leads' && <LeadsSection />}
    {activeSection === 'groups' && <GroupsSection groups={groupsList} onCreateGroup={() => setShowCreateGroupModal(true)} />}
    {activeSection === 'departments' && <DepartmentsSection departments={departmentsList} />}
    {activeSection === 'billing' && <BillingSection />}
    {activeSection === 'settings' && <SettingsSection />}
  </main></div>
  {selectedEmployeeForSales && <SalesAnalyticsModal employee={selectedEmployeeForSales} timeframe={salesTimeframeFilter} setTimeframe={setSalesTimeframeFilter} onClose={() => setSelectedEmployeeForSales(null)} calculate={calculateSalesAnalytics} />}
  {showAddEmployeeModal && <AddEmployeeModal onSubmit={handleAddEmployeeSubmit} onClose={() => setShowAddEmployeeModal(false)} id={newEmpId} setId={setNewEmpId} username={newEmpUsername} setUsername={setNewEmpUsername} name={newEmpName} setName={setNewEmpName} email={newEmpEmail} setEmail={setNewEmpEmail} password={newEmpPassword} setPassword={setNewEmpPassword} phone={newEmpPhone} setPhone={setNewEmpPhone} role={newEmpRole} setRole={setNewEmpRole} department={newEmpDept} setDepartment={setNewEmpDept} target={newEmpTarget} setTarget={setNewEmpTarget} />}
  {showCreateGroupModal && <CreateGroupModal onSubmit={handleCreateGroupSubmit} onClose={() => setShowCreateGroupModal(false)} name={newGroupName} setName={setNewGroupName} description={newGroupDesc} setDescription={setNewGroupDesc} privacy={newGroupPrivacy} setPrivacy={setNewGroupPrivacy} />}</div></ProtectedRoute>;
}
