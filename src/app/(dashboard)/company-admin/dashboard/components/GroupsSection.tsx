'use client';

import { Hash, Plus, Users } from 'lucide-react';
import type { IGroupChannel } from '../types';

export const INITIAL_GROUPS: IGroupChannel[] = [
  { id: 'grp-1', name: 'Engineering & Tech', description: 'Frontend, Backend, DevOps & Architecture discussions', membersCount: 18, privacy: 'public', createdDate: 'Jan 15, 2024' },
  { id: 'grp-2', name: 'Product Announcements', description: 'Company-wide updates & release changelogs', membersCount: 42, privacy: 'public', createdDate: 'Jan 10, 2024' },
  { id: 'grp-3', name: 'Leadership & Ops', description: 'Executive level strategy & roadmap planning', membersCount: 6, privacy: 'private', createdDate: 'Feb 01, 2024' },
  { id: 'grp-4', name: 'Sales & Revenue Tracking', description: 'Sales targets, closed deals, and pipeline metrics', membersCount: 12, privacy: 'public', createdDate: 'Mar 12, 2024' },
];

type GroupsSectionProps = { groups: IGroupChannel[]; onCreateGroup: () => void };
export function GroupsSection({ groups, onCreateGroup }: GroupsSectionProps) {
  return <div className="p-6 overflow-y-auto space-y-5"><header className="flex justify-between items-center pb-4 border-b border-slate-800"><div><h1 className="text-2xl font-bold text-white">Channels & Workspace Groups</h1><p className="text-sm text-slate-400">Organize internal team discussions, public communication, and broadcast channels.</p></div><button onClick={onCreateGroup} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition"><Plus className="h-4 w-4" /> Create New Channel</button></header><div className="grid gap-4 md:grid-cols-2">{groups.map((grp) => <div key={grp.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex flex-col justify-between space-y-4 hover:border-slate-700 transition"><div><div className="flex justify-between items-start mb-2"><div className="flex items-center gap-2.5"><div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400"><Hash className="h-5 w-5" /></div><h3 className="text-base font-bold text-white">{grp.name}</h3></div><span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold ${grp.privacy === 'private' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>{grp.privacy}</span></div><p className="text-xs text-slate-400 leading-relaxed">{grp.description}</p></div><div className="pt-3 border-t border-slate-800/80 flex justify-between items-center text-xs text-slate-400"><div className="flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-500" /><span>{grp.membersCount} Members</span></div><span className="text-[10px] text-slate-500">Created: {grp.createdDate}</span></div></div>)}</div></div>;
}
