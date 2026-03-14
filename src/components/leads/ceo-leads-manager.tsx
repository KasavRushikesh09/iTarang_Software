'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CallButton } from '@/components/leads/call-button';
import { Check } from 'lucide-react';

interface Lead {
    id: string;
    business_name?: string;
    lead_source?: string;
    owner_name?: string;
    owner_contact?: string;
    city?: string;
    state?: string;
    interest_level?: string;
    lead_status?: string;
    ai_managed?: boolean;
    manual_takeover?: boolean;
    intent_score?: number;
}

interface CEOLeadsManagerProps {
    leads: Lead[];
    userRole: string;
}

export function CEOLeadsManager({ leads }: CEOLeadsManagerProps) {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState<{ success: number; failed: number } | null>(null);

    const toggleSelect = (id: string) => {
        const next = new Set(selected);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelected(next);
        setStatus(null); // Clear status when selection changes
    };

    const toggleAll = () => {
        if (selected.size === leads.length && leads.length > 0) {
            setSelected(new Set());
        } else {
            setSelected(new Set(leads.map(l => l.id)));
        }
        setStatus(null); // Clear status when selection changes
    };

    const sendToAIDialer = async () => {
        if (selected.size === 0) return;

        setIsProcessing(true);
        setStatus(null);

        let successCount = 0;
        let failCount = 0;
        const selectedIds = Array.from(selected);

        // Sequential processing to reuse the existing single-lead /api/calls flow
        for (const leadId of selectedIds) {
            try {
                const res = await fetch('/api/calls', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ leadId }),
                });

                if (res.ok) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch {
                failCount++;
            }
        }

        setStatus({ success: successCount, failed: failCount });
        setIsProcessing(false);

        // Simple UX: Clear selection only if all calls were triggered successfully
        if (failCount === 0) {
            setSelected(new Set());
        }
    };

    return (
        <div className="space-y-4">
            {/* Selection Bar: CEO Only UI */}
            <div className="flex flex-wrap items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100 mb-6">
                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleAll}
                        disabled={isProcessing}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors shadow-sm disabled:opacity-50"
                    >
                        <Check className="w-3 h-3" />
                        {selected.size === leads.length && leads.length > 0 ? 'Deselect All' : 'Select All'}
                    </button>
                    <span className="text-sm font-semibold text-blue-800">
                        {selected.size} {selected.size === 1 ? 'lead' : 'leads'} selected
                    </span>
                </div>

                <div className="flex items-center gap-3 flex-grow md:flex-grow-0">
                    <Button
                        onClick={sendToAIDialer}
                        disabled={selected.size === 0 || isProcessing}
                        className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                        size="sm"
                    >
                        {isProcessing ? (
                            <>
                                <span className="animate-spin mr-2">⏳</span>
                                Processing...
                            </>
                        ) : (
                            'Send to AI Dialer'
                        )}
                    </Button>

                    {status && (
                        <div className="text-xs font-medium bg-white px-3 py-1.5 rounded-lg border border-blue-200 shadow-sm">
                            <span className="text-green-600 font-bold">{status.success}</span> started
                            {status.failed > 0 && (
                                <>
                                    <span className="mx-1">•</span>
                                    <span className="text-red-500 font-bold">{status.failed}</span> failed
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left w-10">
                                    <input
                                        type="checkbox"
                                        checked={selected.size === leads.length && leads.length > 0}
                                        onChange={toggleAll}
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Business / Source</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner Detail</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interest</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Call</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {leads.map((lead) => (
                                <tr key={lead.id} className={`hover:bg-gray-50 transition-colors ${selected.has(lead.id) ? 'bg-blue-50/50' : ''}`}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <input
                                            type="checkbox"
                                            checked={selected.has(lead.id)}
                                            onChange={() => toggleSelect(lead.id)}
                                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{lead.business_name || 'N/A'}</div>
                                        <div className="text-xs text-gray-500 capitalize">{lead.lead_source?.replace('_', ' ')}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{lead.owner_name}</div>
                                        <div className="text-xs text-gray-500">{lead.owner_contact}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {lead.city}, {lead.state}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full
                                            ${lead.interest_level === 'hot' ? 'bg-red-100 text-red-800' :
                                                lead.interest_level === 'warm' ? 'bg-orange-100 text-orange-800' :
                                                    'bg-blue-100 text-blue-800'}`}>
                                            {lead.interest_level?.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full
                                            ${lead.lead_status === 'qualified' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'}`}>
                                            {lead.lead_status?.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-1">
                                            {lead.ai_managed && !lead.manual_takeover && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 text-blue-700">
                                                    AI
                                                </span>
                                            )}
                                            {lead.manual_takeover && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-700">
                                                    Manual
                                                </span>
                                            )}
                                            {lead.intent_score != null && lead.intent_score > 0 && (
                                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold 
                                                    ${lead.intent_score >= 70 ? 'bg-green-100 text-green-700' :
                                                        lead.intent_score >= 40 ? 'bg-amber-100 text-amber-700' :
                                                            'bg-red-100 text-red-700'}`}>
                                                    {lead.intent_score}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <CallButton leadId={lead.id} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <Link href={`/leads/${lead.id}/edit`}>
                                            <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-900">
                                                Edit
                                            </Button>
                                        </Link>
                                        <Link href={`/leads/${lead.id}`}>
                                            <Button variant="ghost" size="sm" className="text-brand-600 hover:text-brand-900">
                                                View
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {leads.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        <p>No leads found.</p>
                        <p className="text-sm mt-1">Create a new lead to get started.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
