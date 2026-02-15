import React, { useEffect, useState } from 'react';
import { MessageSquare, Plus, Trash2, Clock, ChevronLeft, ChevronRight, MoreVertical } from 'lucide-react';
import { getSessions, deleteSession, createSession } from '../api/chatApi';

export default function ChatSidebar({ token, currentSessionId, onSelectSession, onNewChat, language }) {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(true);
    const [error, setError] = useState('');

    // Fetch sessions on mount
    useEffect(() => {
        loadSessions();
    }, [token]);

    const loadSessions = async () => {
        try {
            setLoading(true);
            const data = await getSessions(token);
            setSessions(data);
            setError('');
        } catch (err) {
            console.error('Failed to load sessions:', err);
            setError('Could not load history');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (e, sessionId) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this chat?')) return;

        try {
            await deleteSession(token, sessionId);
            setSessions(sessions.filter(s => s.id !== sessionId));
            if (currentSessionId === sessionId) {
                onNewChat();
            }
        } catch (err) {
            console.error('Failed to delete session:', err);
            alert('Failed to delete chat');
        }
    };

    const handleNewChat = async () => {
        try {
            // Trigger new chat creation
            await onNewChat();
            // Reload sessions to show the new chat in the list
            await loadSessions();
        } catch (err) {
            console.error('Error starting new chat:', err);
            setError('Failed to create new chat');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return 'Today';
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString();
    };

    // Group sessions by date
    const groupedSessions = sessions.reduce((groups, session) => {
        const date = formatDate(session.updated_at);
        if (!groups[date]) groups[date] = [];
        groups[date].push(session);
        return groups;
    }, {});

    return (
        <>
            {/* Toggle Button - Works for both Mobile and Desktop */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed z-50 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-all duration-300 ${isOpen ? 'left-60' : 'left-4'
                    } bottom-4`}
                title={isOpen ? 'Hide Sidebar' : 'Show Sidebar'}
            >
                {isOpen ? <ChevronLeft size={24} /> : <MessageSquare size={24} />}
            </button>

            {/* Overlay for mobile when sidebar is open */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <div
                className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-700 transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col h-screen shadow-xl
        `}
            >
                {/* Header */}
                <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-900/50 backdrop-blur-sm">
                    <h2 className="font-bold text-white flex items-center tracking-wide">
                        <Clock className="mr-2 text-blue-500" size={20} />
                        History
                    </h2>
                    <button
                        onClick={handleNewChat}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20"
                        title="New Chat"
                    >
                        <Plus size={20} />
                    </button>
                </div>

                {/* Session List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="text-center text-slate-500 py-8">
                            <MessageSquare className="mx-auto mb-2 opacity-30" size={32} />
                            <p className="text-sm">No chat history yet</p>
                        </div>
                    ) : (
                        Object.entries(groupedSessions).map(([date, group]) => (
                            <div key={date}>
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-2">
                                    {date}
                                </h3>
                                <div className="space-y-1">
                                    {group.map(session => (
                                        <div
                                            key={session.id}
                                            onClick={() => {
                                                onSelectSession(session.id);
                                                // Auto-close sidebar on mobile after selection
                                                if (window.innerWidth < 1024) {
                                                    setIsOpen(false);
                                                }
                                            }}
                                            className={`
                        group flex items-center justify-between p-3 rounded-lg text-sm cursor-pointer transition-all duration-200 border border-transparent
                        ${currentSessionId === session.id
                                                    ? 'bg-blue-900/30 text-blue-400 border-blue-500/30 shadow-sm'
                                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}
                      `}
                                        >
                                            <div className="flex items-center overflow-hidden mr-2">
                                                <MessageSquare size={16} className={`mr-2 shrink-0 ${currentSessionId === session.id ? 'text-blue-500' : 'text-slate-600 group-hover:text-slate-400'}`} />
                                                <span className="truncate">{session.title || 'New Chat'}</span>
                                            </div>
                                            <button
                                                onClick={(e) => handleDelete(e, session.id)}
                                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/50 text-xs text-slate-600 text-center">
                    <p>TrustDocs History</p>
                </div>
            </div>
        </>
    );
}
