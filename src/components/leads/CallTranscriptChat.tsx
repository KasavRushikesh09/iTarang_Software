
'use client';

import React from 'react';
import { Phone, Clock, Play, FileText, User, Bot, CheckCircle2 } from 'lucide-react';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    message: string;
    timestamp: string;
}

interface CallTranscriptChatProps {
    latestCall: {
        id: string;
        status: string | null;
        duration_seconds: number | null;
        recording_url: string | null;
        summary: string | null;
        created_at: string;
    };
    messages: Message[];
}

export default function CallTranscriptChat({ latestCall, messages }: CallTranscriptChatProps) {
    if (!latestCall) return null;

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Meta Section */}
            <div className="bg-slate-50 border-b border-gray-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-brand-100 text-brand-600 rounded-2xl flex items-center justify-center shadow-sm">
                        <Phone size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-gray-900">Latest AI Conversation</h3>
                            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700 border border-green-200">
                                <CheckCircle2 size={12} /> {latestCall.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">
                            {new Date(latestCall.created_at).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                        <Clock size={14} className="text-gray-400" />
                        {latestCall.duration_seconds || 0}s
                    </div>
                    {latestCall.recording_url && (
                        <a
                            href={latestCall.recording_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs font-bold text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg border border-brand-100 transition-all shadow-sm"
                        >
                            <Play size={14} fill="currentColor" /> Recording
                        </a>
                    )}
                </div>
            </div>

            {/* AI Summary Section */}
            {latestCall.summary && (
                <div className="p-6 pb-0 group">
                    <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-4 transition-all hover:bg-orange-50">
                        <h4 className="flex items-center gap-2 text-[10px] font-black text-orange-700 uppercase tracking-[0.2em] mb-2">
                            <FileText size={14} /> AI Analysis Summary
                        </h4>
                        <p className="text-sm text-gray-700 leading-relaxed italic">
                            "{latestCall.summary}"
                        </p>
                    </div>
                </div>
            )}

            {/* Chat Transcript Area */}
            <div className="p-6">
                <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                    {messages.length > 0 ? (
                        messages.map((m) => (
                            <div key={m.id} className={`flex flex-col ${m.role === 'assistant' ? 'items-start' : 'items-end'}`}>
                                <div className="flex items-center gap-2 mb-1.5 px-1">
                                    {m.role === 'assistant' ? (
                                        <>
                                            <div className="w-5 h-5 bg-slate-800 text-white rounded-full flex items-center justify-center">
                                                <Bot size={12} />
                                            </div>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Itarang AI</span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer</span>
                                            <div className="w-5 h-5 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center">
                                                <User size={12} />
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className={`group relative max-w-[85%] rounded-2xl px-5 py-3 text-sm shadow-sm transition-all hover:shadow-md ${m.role === 'assistant'
                                        ? 'bg-slate-100 text-gray-800 rounded-tl-none border border-slate-200/50'
                                        : 'bg-brand-600 text-white rounded-tr-none border border-brand-500 shadow-brand-500/10'
                                    }`}>
                                    <p className="leading-relaxed">{m.message}</p>
                                    <div className={`text-[9px] mt-2 font-medium opacity-50 ${m.role === 'assistant' ? 'text-gray-500' : 'text-brand-100'}`}>
                                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-gray-400 opacity-50">
                            <Bot size={48} className="mb-3" />
                            <p className="text-sm italic">No detailed transcript tokens available.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
