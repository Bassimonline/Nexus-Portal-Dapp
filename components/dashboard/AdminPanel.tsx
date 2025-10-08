import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';
import { Submission } from '../../types';
import { Check, X, Clock } from 'lucide-react';

interface AdminPanelProps {
    submissions: Submission[];
    onApprove: (submissionId: string) => void;
    onReject: (submissionId: string) => void;
}

const StatusBadge: React.FC<{status: Submission['status']}> = ({ status }) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1.5";
    switch(status) {
        case 'Pending':
            return <span className={`${baseClasses} bg-yellow-500/10 text-yellow-300`}><Clock size={12}/>{status}</span>;
        case 'Approved':
            return <span className={`${baseClasses} bg-teal-500/10 text-teal-300`}><Check size={12}/>{status}</span>;
        case 'Rejected':
        case 'Failed':
            return <span className={`${baseClasses} bg-red-500/10 text-red-300`}><X size={12}/>{status}</span>;
        default:
             return <span className={`${baseClasses} bg-slate-500/10 text-slate-300`}>{status}</span>;
    }
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ submissions, onApprove, onReject }) => {
  const [previewingSubmission, setPreviewingSubmission] = useState<Submission | null>(null);

  const renderPreviewContent = () => {
    if (!previewingSubmission) return null;

    const { fileType, fileContent, previewUrl } = previewingSubmission;

    if (fileType.startsWith('image/') && previewUrl) {
        return <img src={previewUrl} alt="File preview" className="max-w-full h-auto rounded-lg mx-auto" />;
    }
    
    if (fileType === 'application/pdf' && previewUrl) {
        return <iframe src={previewUrl} className="w-full h-[75vh] rounded-lg border-0" title="PDF Preview"></iframe>;
    }

    if (fileType === 'text/csv' && fileContent) {
        return <pre className="text-sm text-slate-300 bg-slate-800 p-4 rounded-lg whitespace-pre-wrap break-all">{fileContent}</pre>;
    }

    return <div className="text-center text-slate-400 p-8">No preview available for this file type.</div>;
  };

  return (
    <Card
      title="Manual Upload Review"
      description="Review documents submitted by users. Approve to mint tokens and calculate baselines, or reject if the document is invalid."
    >
        <div className="overflow-x-auto bg-slate-800/50 rounded-lg border border-slate-700/60">
            <table className="min-w-full divide-y divide-slate-700/60">
                <thead className="bg-slate-900/50">
                    <tr>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">File</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Status</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Date</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Account #</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Usage</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Fraud Score</th>
                        <th scope="col" className="py-3.5 px-4 text-left text-sm font-semibold text-slate-300">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/20">
                    {submissions.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="text-center py-12 text-slate-400">
                                No submissions awaiting review.
                            </td>
                        </tr>
                    ) : (
                        submissions
                            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                            .map(sub => (
                                <tr key={sub.id}>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm font-medium text-slate-200">{sub.fileName}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm"><StatusBadge status={sub.status} /></td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400">{sub.timestamp.toLocaleDateString()}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400 font-mono">{sub.ocrResult.accountNumber || 'N/A'}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400">{sub.ocrResult.usage || 'N/A'}</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm text-slate-400">{sub.fraudScore}/100</td>
                                    <td className="whitespace-nowrap py-4 px-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            {(sub.fileContent || sub.previewUrl) && (
                                                <button
                                                    onClick={() => setPreviewingSubmission(sub)}
                                                    className="px-2.5 py-1.5 rounded-md bg-slate-600 text-white text-xs font-semibold hover:bg-slate-700 transition-colors"
                                                >
                                                    Preview
                                                </button>
                                            )}
                                            {sub.status === 'Pending' && (
                                                <>
                                                    <button
                                                        onClick={() => onApprove(sub.id)}
                                                        className="px-2.5 py-1.5 rounded-md bg-teal-500 text-white text-xs font-semibold hover:bg-teal-600 transition-colors"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => onReject(sub.id)}
                                                        className="px-2.5 py-1.5 rounded-md bg-red-800/50 text-red-200 text-xs font-semibold hover:bg-red-800/80 transition-colors"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                    )}
                </tbody>
            </table>
        </div>
        <AnimatePresence>
            {previewingSubmission && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setPreviewingSubmission(null)}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
                            <h3 className="font-bold text-lg text-slate-100">Preview: {previewingSubmission.fileName}</h3>
                            <button onClick={() => setPreviewingSubmission(null)} className="text-slate-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-4 overflow-auto">
                            {renderPreviewContent()}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    </Card>
  );
};