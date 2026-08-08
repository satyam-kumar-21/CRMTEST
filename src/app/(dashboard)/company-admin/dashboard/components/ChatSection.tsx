'use client';

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Check, Hash, Pencil, Plus, Send, Trash2, UserRound, X } from 'lucide-react';
import { toast } from 'sonner';
import { companyService, ICompanyMessage } from '@/services/companyService';
import type { ChatFilter, IEmployee, IGroupChannel } from '../types';

type ChatSectionProps = {
  groups: IGroupChannel[];
  employees: IEmployee[];
  activeFilter: ChatFilter;
  setActiveFilter: Dispatch<SetStateAction<ChatFilter>>;
  selectedChatId: string;
  setSelectedChatId: Dispatch<SetStateAction<string>>;
  messages?: Record<string, unknown[]>;
  messageInput: string;
  setMessageInput: Dispatch<SetStateAction<string>>;
  onSendMessage: () => void | Promise<void>;
  onCreateGroup: () => void;
};

export function ChatSection({ groups, employees, activeFilter, setActiveFilter, selectedChatId, setSelectedChatId, messageInput, setMessageInput, onSendMessage, onCreateGroup }: ChatSectionProps) {
  const [conversationMessages, setConversationMessages] = useState<ICompanyMessage[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const previousCount = useRef(0);
  const selectedEmployee = employees.find((employee) => employee.id === selectedChatId);
  const selectedGroup = groups.find((group) => group.id === selectedChatId);
  const conversationTitle = selectedEmployee?.name || selectedGroup?.name || 'Active Conversation';

  useEffect(() => {
    let active = true;
    const load = async (notify: boolean) => {
      try {
        const next = await companyService.getConversationMessages(selectedChatId);
        if (!active) return;
        const hasIncoming = next.slice(previousCount.current).some((message) => !message.isMine);
        if (notify && next.length > previousCount.current && hasIncoming) {
          toast.success(`New message in ${conversationTitle}`);
          if (typeof window !== 'undefined') {
            if ('Notification' in window && Notification.permission === 'granted') new Notification(`New message in ${conversationTitle}`);
            const audioContext = new AudioContext();
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            oscillator.frequency.value = 880;
            gain.gain.value = 0.04;
            oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + 0.12);
          }
        }
        previousCount.current = next.length;
        setConversationMessages(next);
      } catch {
        if (notify) setConversationMessages([]);
      }
    };
    previousCount.current = 0;
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
    void load(false);
    const timer = window.setInterval(() => void load(true), 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [conversationTitle, selectedChatId, refreshKey]);

  const sendMessage = async () => {
    await onSendMessage();
    setRefreshKey((current) => current + 1);
  };

  const editMessage = async (messageId: string) => {
    if (!editingText.trim()) return;
    try {
      const updated = await companyService.updateMessage(messageId, editingText.trim());
      setConversationMessages((current) => current.map((message) => message._id === messageId ? updated : message));
      setEditingMessage(null); setEditingText('');
    } catch (error: any) { toast.error(error.response?.data?.message || 'Unable to edit message'); }
  };

  const deleteMessage = async (messageId: string) => {
    if (!window.confirm('Delete this message?')) return;
    try { await companyService.deleteMessage(messageId); setConversationMessages((current) => current.filter((message) => message._id !== messageId)); }
    catch (error: any) { toast.error(error.response?.data?.message || 'Unable to delete message'); }
  };

  return <div className="grid h-full grid-cols-1 overflow-hidden md:grid-cols-[340px_1fr]">
    <aside className="flex flex-col border-r border-slate-800/80 bg-slate-900/40">
      <div className="space-y-3 border-b border-slate-800/80 bg-slate-900/60 p-3.5"><div className="flex items-center justify-between"><h2 className="text-base font-bold text-white">Chat Workspace</h2><button onClick={onCreateGroup} className="rounded-lg bg-indigo-600/20 p-1.5 text-indigo-400 hover:bg-indigo-600 hover:text-white"><Plus className="h-4 w-4" /></button></div><div className="flex gap-1">{(['all', 'groups', 'employees'] as ChatFilter[]).map((filter) => <button key={filter} onClick={() => setActiveFilter(filter)} className={`rounded-full px-3 py-1 text-[11px] capitalize ${activeFilter === filter ? 'bg-indigo-600 text-white' : 'bg-slate-800/60 text-slate-400'}`}>{filter}</button>)}</div></div>
      <div className="flex-1 divide-y divide-slate-800/40 overflow-y-auto">{(activeFilter === 'all' || activeFilter === 'groups') && groups.map((group) => <button key={group.id} onClick={() => setSelectedChatId(group.id)} className={`flex w-full items-center gap-3 p-3.5 text-left ${selectedChatId === group.id ? 'border-l-4 border-indigo-500 bg-indigo-600/10' : 'hover:bg-slate-800/30'}`}><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white"><Hash className="h-5 w-5" /></div><span className="min-w-0 flex-1"><b className="block truncate text-xs text-slate-200">{group.name}</b><small className="text-[11px] text-slate-400">{group.description}</small></span></button>)}{(activeFilter === 'all' || activeFilter === 'employees') && employees.map((employee) => <button key={employee.id} onClick={() => setSelectedChatId(employee.id)} className={`flex w-full items-center gap-3 p-3.5 text-left ${selectedChatId === employee.id ? 'border-l-4 border-indigo-500 bg-indigo-600/10' : 'hover:bg-slate-800/30'}`}><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${employee.avatarBg} text-white`}><UserRound className="h-5 w-5" /></div><span className="min-w-0 flex-1"><b className="block truncate text-xs text-slate-200">{employee.name}</b><small className="text-[11px] text-slate-400">{employee.role}</small></span><span className="h-2 w-2 rounded-full bg-emerald-400" /></button>)}</div>
    </aside>
    <section className="flex min-h-0 flex-col bg-slate-950"><header className="border-b border-slate-800 bg-slate-900/60 p-4"><p className="text-[10px] uppercase tracking-widest text-indigo-400">Encrypted Enterprise Channel</p><h2 className="mt-1 text-base font-bold text-white">{conversationTitle}</h2><p className="text-xs text-slate-500">{selectedEmployee ? `${selectedEmployee.role} · Direct conversation` : 'Workspace group conversation'}</p></header><div className="flex-1 space-y-3 overflow-y-auto p-5">{conversationMessages.length ? conversationMessages.map((message) => <div key={message._id} className={`group flex ${message.isMine ? 'justify-end' : 'justify-start'}`}><div className={`relative max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${message.isMine ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-200'}`}>{editingMessage === message._id ? <div className="flex gap-2"><input autoFocus value={editingText} onChange={(event) => setEditingText(event.target.value)} className="rounded bg-slate-950 px-2 py-1 text-white" /><button onClick={() => void editMessage(message._id)}><Check className="h-4 w-4" /></button><button onClick={() => setEditingMessage(null)}><X className="h-4 w-4" /></button></div> : <><p>{message.content}</p><time className="mt-1 block text-[10px] opacity-60">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{message.updatedAt && message.updatedAt !== message.createdAt ? ' · edited' : ''}</time>{message.isMine && <div className="absolute -top-7 right-0 hidden gap-1 rounded bg-slate-800 p-1 group-hover:flex"><button title="Edit message" onClick={() => { setEditingMessage(message._id); setEditingText(message.content); }}><Pencil className="h-3 w-3" /></button><button title="Delete message" onClick={() => void deleteMessage(message._id)}><Trash2 className="h-3 w-3 text-rose-400" /></button></div>}</>}</div></div>) : <p className="text-center text-sm text-slate-500">No messages yet. Start the conversation.</p>}</div><div className="flex gap-2 border-t border-slate-800 p-4"><input value={messageInput} onChange={(event) => setMessageInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void sendMessage(); }} placeholder={`Message ${conversationTitle}`} className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500" /><button onClick={() => void sendMessage()} className="rounded-xl bg-indigo-600 px-4 text-white"><Send className="h-4 w-4" /></button></div></section>
  </div>;
}
