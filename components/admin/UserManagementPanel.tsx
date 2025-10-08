import React from 'react';
import { Card } from '../ui/Card';
import { User } from '../../types';
import { UserX, UserCheck, Trash2 } from 'lucide-react';

interface UserManagementPanelProps {
    users: User[];
    onSuspend: (userId: string) => void;
    onDelete: (userId: string) => void;
}

const StatusBadge: React.FC<{status: User['status']}> = ({ status }) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1.5";
    switch(status) {
        case 'Active':
            return <span className={`${baseClasses} bg-teal-500/10 text-teal-300`}><UserCheck size={12}/>{status}</span>;
        case 'Suspended':
            return <span className={`${baseClasses} bg-orange-500/10 text-orange-300`}><UserX size={12}/>{status}</span>;
    }
}

export const UserManagementPanel: React.FC<UserManagementPanelProps> = ({ users, onSuspend, onDelete }) => {
    return (
        <Card
            title="User Management"
            description="View, suspend, or delete users on the platform."
        >
            <div className="overflow-x-auto bg-slate-800/50 rounded-lg border border-slate-700/60">
                <table className="min-w-full divide-y divide-slate-700/60">
                    <thead className="bg-slate-900/50">
                        <tr>
                            <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Wallet Address</th>
                            <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Join Date</th>
                            <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Submissions</th>
                            <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Status</th>
                            <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900/20">
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-12 text-slate-400">
                                    No users found.
                                </td>
                            </tr>
                        ) : (
                            users.map(user => (
                                <tr key={user.id}>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm font-mono text-slate-300">{`${user.walletAddress.substring(0, 10)}...${user.walletAddress.substring(user.walletAddress.length - 4)}`}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400">{user.joinDate.toLocaleDateString()}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400">{user.submissionCount}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm"><StatusBadge status={user.status} /></td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => onSuspend(user.id)}
                                                className={`px-2.5 py-1.5 rounded-md text-white text-xs font-semibold transition-colors ${user.status === 'Active' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-teal-500 hover:bg-teal-600'}`}
                                                title={user.status === 'Active' ? 'Suspend User' : 'Unsuspend User'}
                                            >
                                                {user.status === 'Active' ? <UserX size={14} /> : <UserCheck size={14} />}
                                            </button>
                                            <button
                                                onClick={() => onDelete(user.id)}
                                                className="px-2.5 py-1.5 rounded-md bg-red-800/50 text-red-200 text-xs font-semibold hover:bg-red-800/80 transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};
