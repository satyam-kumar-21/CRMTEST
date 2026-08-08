'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, BadgeCheck, BarChart3, Check, Hash, MessageSquare, Pencil, Send, Target, Trash2, UserCircle, Users, X, type LucideIcon } from 'lucide-react';
import { companyService, ICompanyDashboard, ICompanyMessage } from '@/services/companyService';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { toast } from 'sonner';

export default function EmployeeDashboardPage() {
  const [activeSection, setActiveSection] = useState<'overview' | 'chat' | 'profile'>('overview');
  const [selectedGroup, setSelectedGroup] = useState<string>();
  const [message, setMessage] = useState('');
  const [conversationMessages, setConversationMessages] = useState<ICompanyMessage[]>([]);
  const previousMessageCount = useRef(0);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const { data, isLoading } = useQuery<ICompanyDashboard>({
    queryKey: ['employeeDashboard'],
    queryFn: companyService.getDashboard,
  });

  const employee = data?.employee;
  const targetProgress = employee ? Math.min(100, Math.round((employee.monthlySalesAchieved / (employee.monthlySalesTarget || 1)) * 100)) : 0;
  const activeGroup = selectedGroup || data?.groups?.[0]?._id;

  useEffect(() => {
    if (!activeGroup) return;
    let active = true;
    const loadMessages = async (notify: boolean) => {
      try {
        const next = await companyService.getConversationMessages(activeGroup);
        if (!active) return;
        const hasIncoming = next.slice(previousMessageCount.current).some((item) => !item.isMine);
        if (notify && next.length > previousMessageCount.current && hasIncoming) {
          toast.success('New workspace message');
          if (typeof window !== 'undefined') {
            if ('Notification' in window && Notification.permission === 'granted') new Notification('New workspace message');
            const audioContext = new AudioContext();
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            oscillator.frequency.value = 880; gain.gain.value = 0.04;
            oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + 0.12);
          }
        }
        previousMessageCount.current = next.length;
        setConversationMessages(next);
      } catch { if (active) setConversationMessages([]); }
    };
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
    previousMessageCount.current = 0;
    void loadMessages(false);
    const timer = window.setInterval(() => void loadMessages(true), 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [activeGroup]);
  const metricCards: Array<[string, string | number, LucideIcon]> = [
    ['Monthly target', `$${(employee?.monthlySalesTarget || 0).toLocaleString()}`, Target],
    ['Achieved', `$${(employee?.monthlySalesAchieved || 0).toLocaleString()}`, BarChart3],
    ['Leads assigned', employee?.leadsAssigned || 0, Users],
    ['Leads converted', employee?.leadsConverted || 0, BadgeCheck],
  ];

  const sendMessage = async () => {
    if (!activeGroup || !message.trim()) return;
    await companyService.postConversationMessage(activeGroup, { content: message.trim() });
    setMessage('');
    setConversationMessages(await companyService.getConversationMessages(activeGroup));
  };

  const editMessage = async (messageId: string) => {
    if (!editingText.trim()) return;
    try {
      const updated = await companyService.updateMessage(messageId, editingText.trim());
      setConversationMessages((current) => current.map((item) => item._id === messageId ? updated : item));
      setEditingMessage(null); setEditingText('');
    } catch (error: any) { toast.error(error.response?.data?.message || 'Unable to edit message'); }
  };

  const deleteMessage = async (messageId: string) => {
    if (!window.confirm('Delete this message?')) return;
    try { await companyService.deleteMessage(messageId); setConversationMessages((current) => current.filter((item) => item._id !== messageId)); }
    catch (error: any) { toast.error(error.response?.data?.message || 'Unable to delete message'); }
  };

  if (isLoading) return <main className="min-h-screen bg-slate-950 grid place-items-center text-slate-300">Loading workspace...</main>;

  return (
    <ProtectedRoute type="company" roles={['EMPLOYEE', 'HR', 'MANAGER', 'TEAM_LEAD']}>
    <main className="min-h-screen bg-slate-950 text-slate-100 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-r border-slate-800 bg-slate-900/80 p-5 flex flex-col gap-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-teal-400">Employee workspace</p>
          <h1 className="mt-2 text-xl font-bold">{data?.company.name || 'Company'}</h1>
          <p className="mt-1 text-xs text-slate-500">{employee?.employeeId}</p>
        </div>
        <nav className="space-y-2">
          {[
            ['overview', 'Overview', Activity],
            ['chat', 'Workspace Chat', MessageSquare],
            ['profile', 'Your Profile', UserCircle],
          ].map(([id, label, Icon]) => (
            <button key={id as string} onClick={() => setActiveSection(id as typeof activeSection)} className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${activeSection === id ? 'bg-teal-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <Icon className="h-4 w-4" /> {label as string}
            </button>
          ))}
        </nav>
        <div className="mt-auto border-t border-slate-800 pt-4">
          <p className="text-sm font-semibold">{employee?.name || 'Employee'}</p>
          <p className="text-xs text-slate-500">{employee?.role}</p>
        </div>
      </aside>

      <section className="p-5 sm:p-8 overflow-y-auto">
        {activeSection === 'overview' && (
          <div className="space-y-7">
            <header><p className="text-sm text-teal-400">Good to see you</p><h2 className="mt-1 text-3xl font-bold">Your overview</h2><p className="mt-2 text-sm text-slate-400">Track your work, targets, and conversations from one place.</p></header>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metricCards.map(([label, value, Icon]) => <div key={label} className="border border-slate-800 bg-slate-900/70 rounded-2xl p-5"><Icon className="h-5 w-5 text-teal-400" /><p className="mt-5 text-xs uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>)}
            </div>
            <div className="border border-slate-800 bg-slate-900/70 rounded-2xl p-5 max-w-2xl"><div className="flex justify-between text-sm"><span>Monthly target progress</span><span className="text-teal-400">{targetProgress}%</span></div><div className="mt-3 h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-teal-500" style={{ width: `${targetProgress}%` }} /></div></div>
          </div>
        )}

        {activeSection === 'chat' && (
          <div className="h-[calc(100vh-4rem)] grid gap-4 lg:grid-cols-[280px_1fr]">
            <div className="border border-slate-800 bg-slate-900/70 rounded-2xl p-4"><h2 className="font-bold">Workspace Chat</h2><p className="mt-1 text-xs text-slate-500">Channels shared by your company</p><div className="mt-5 space-y-2">{data?.groups?.map(group => <button key={group._id} onClick={() => setSelectedGroup(group._id)} className={`w-full flex items-center gap-2 rounded-lg p-3 text-left text-sm ${activeGroup === group._id ? 'bg-teal-600/20 text-teal-300' : 'text-slate-400 hover:bg-slate-800'}`}><Hash className="h-4 w-4" />{group.name}</button>)}</div></div>
            <div className="border border-slate-800 bg-slate-900/70 rounded-2xl flex flex-col"><div className="border-b border-slate-800 p-4"><p className="text-[10px] uppercase tracking-widest text-teal-400">Encrypted Enterprise Channel</p><h3 className="mt-1 font-semibold">{data?.groups?.find(group => group._id === activeGroup)?.name || 'Select a channel'}</h3></div><div className="flex-1 space-y-3 overflow-y-auto p-5 text-sm">{conversationMessages.length ? conversationMessages.map((item) => <div key={item._id} className={`group flex ${item.isMine ? 'justify-end' : 'justify-start'}`}><div className={`relative max-w-[75%] rounded-2xl px-4 py-2.5 ${item.isMine ? 'bg-teal-600 text-white' : 'bg-slate-900 text-slate-200'}`}>{editingMessage === item._id ? <div className="flex gap-2"><input autoFocus value={editingText} onChange={event => setEditingText(event.target.value)} className="rounded bg-slate-950 px-2 py-1 text-white" /><button onClick={() => void editMessage(item._id)}><Check className="h-4 w-4" /></button><button onClick={() => setEditingMessage(null)}><X className="h-4 w-4" /></button></div> : <><p>{item.content}</p><time className="mt-1 block text-[10px] opacity-60">{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{item.updatedAt && item.updatedAt !== item.createdAt ? ' · edited' : ''}</time>{item.isMine && <div className="absolute -top-7 right-0 hidden gap-1 rounded bg-slate-800 p-1 group-hover:flex"><button title="Edit message" onClick={() => { setEditingMessage(item._id); setEditingText(item.content); }}><Pencil className="h-3 w-3" /></button><button title="Delete message" onClick={() => void deleteMessage(item._id)}><Trash2 className="h-3 w-3 text-rose-400" /></button></div>}</>}</div></div>) : <p className="text-slate-500">No messages yet. Start a conversation.</p>}</div><div className="border-t border-slate-800 p-4 flex gap-2"><input value={message} onChange={event => setMessage(event.target.value)} onKeyDown={event => event.key === 'Enter' && void sendMessage()} placeholder="Write a message" className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-teal-500" /><button onClick={() => void sendMessage()} className="rounded-xl bg-teal-600 px-4 text-white"><Send className="h-4 w-4" /></button></div></div>
          </div>
        )}

        {activeSection === 'profile' && employee && (
          <div className="max-w-3xl space-y-6"><header><p className="text-sm text-teal-400">Your profile</p><h2 className="mt-1 text-3xl font-bold">{employee.name}</h2><p className="mt-2 text-sm text-slate-400">{employee.email} · @{employee.username} · {employee.role}</p></header><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"><p className="text-xs uppercase tracking-wider text-slate-500">Employee ID</p><p className="mt-2 font-mono text-lg text-teal-300">{employee.employeeId}</p></div><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"><p className="text-xs uppercase tracking-wider text-slate-500">Target completion</p><p className="mt-2 text-lg font-bold">{targetProgress}%</p></div></div><div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"><h3 className="font-semibold">Performance snapshot</h3><div className="mt-4 grid grid-cols-2 gap-4 text-sm"><span className="text-slate-400">Sales achieved <strong className="ml-2 text-white">${employee.monthlySalesAchieved.toLocaleString()}</strong></span><span className="text-slate-400">Leads converted <strong className="ml-2 text-white">{employee.leadsConverted}</strong></span></div></div></div>
        )}
      </section>
    </main>
    </ProtectedRoute>
  );
}
