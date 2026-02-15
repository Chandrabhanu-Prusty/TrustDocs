import React, { useState, useEffect, useRef } from 'react';
import { Upload, Send, FileText, CheckCircle, AlertCircle, Globe, Volume2, Wallet, Calendar, Shield, Clock, AlertTriangle, Info, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ChatSidebar from '../components/ChatSidebar';
import { createSession, getSession, updateSession } from '../api/chatApi';

// Helper function to get icon based on visualAnchor
const getVisualAnchorIcon = (anchor) => {
    const iconClass = "w-5 h-5";
    switch (anchor) {
        case 'wallet': return <Wallet className={iconClass} />;
        case 'calendar': return <Calendar className={iconClass} />;
        case 'alert': return <AlertTriangle className={iconClass} />;
        case 'document': return <FileText className={iconClass} />;
        case 'shield': return <Shield className={iconClass} />;
        case 'clock': return <Clock className={iconClass} />;
        default: return <Info className={iconClass} />;
    }
};

// Helper function to get impact styling
const getImpactStyle = (impact) => {
    switch (impact) {
        case 'warning': return { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', icon: '🔴' };
        case 'action': return { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', icon: '🔵' };
        case 'info':
        default: return { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', icon: '🟢' };
    }
};

// Helper function to render markdown bold as HTML
const renderBoldText = (text) => {
    if (!text) return '';
    return text.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-indigo-700">$1</strong>');
};

export default function TrustDocs() {
    const { token } = useAuth();
    const [file, setFile] = useState(null);
    const [question, setQuestion] = useState('');
    const [uploading, setUploading] = useState(false);
    const [asking, setAsking] = useState(false);
    const [isUploaded, setIsUploaded] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');
    const [response, setResponse] = useState(null); // Latest QA response
    const [documentSummary, setDocumentSummary] = useState(null);
    const [error, setError] = useState('');
    const [language, setLanguage] = useState('en');
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Chat Session State
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [chatHistory, setChatHistory] = useState([]); // Array of { role, content, ... }
    const chatEndRef = useRef(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

    const languages = [
        { code: 'en', name: 'English', flag: '🇮🇳' },
        { code: 'hi', name: 'हिंदी (Hindi)', flag: '🇮🇳' },
        { code: 'mr', name: 'मराठी (Marathi)', flag: '🇮🇳' },
        { code: 'ta', name: 'தமிழ் (Tamil)', flag: '🇮🇳' },
        { code: 'ml', name: 'മലയാളം (Malayalam)', flag: '🇮🇳' },
        { code: 'bn', name: 'বাংলা (Bengali)', flag: '🇮🇳' },
        { code: 'ur', name: 'اردو (Urdu)', flag: '🇮🇳' },
        { code: 'as', name: 'অসমীয়া (Assamese)', flag: '🇮🇳' },
        { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)', flag: '🇮🇳' },
    ];

    console.log(documentSummary);
    console.log(response);


    // Initialize new session on mount if none exists
    useEffect(() => {
        if (token && !currentSessionId) {
            handleNewChat();
        }
    }, [token]);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory, response, asking]);

    const handleNewChat = async () => {
        try {
            const session = await createSession(token, language);
            setCurrentSessionId(session.id);
            setChatHistory([]);
            setDocumentSummary(null);
            setResponse(null);
            setFile(null);
            setIsUploaded(false);
            setUploadStatus('');
            setError('');
        } catch (err) {
            console.error('Failed to create session', err);
        }
    };

    const handleSelectSession = async (sessionId) => {
        try {
            setCurrentSessionId(sessionId);
            const data = await getSession(token, sessionId);

            // Restore state from session data
            if (data.document) {
                setIsUploaded(true);
                setUploadStatus('Document loaded from history');
                setDocumentSummary(data.document.summary);
                // We can't file input object but we know a file exists
                setFile({ name: data.document.filename });
            } else {
                setIsUploaded(false);
                setDocumentSummary(null);
                setFile(null);
            }

            setChatHistory(data.messages || []);

            // If last message was assistant, show it as response if it has structured data
            const lastMsg = data.messages[data.messages.length - 1];
            if (lastMsg && lastMsg.role === 'assistant' && lastMsg.structured_data) {
                setResponse({ answer: lastMsg.structured_data });
            } else {
                setResponse(null);
            }

            setError('');
        } catch (err) {
            setError('Failed to load chat history');
            console.error(err);
        }
    };

    const speakText = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const cleanText = text.replace(/\*\*([^*]+)\*\*/g, '$1');
            const utterance = new SpeechSynthesisUtterance(cleanText);
            utterance.lang = language;
            utterance.rate = 0.9;
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    const stopSpeaking = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];

        if (selectedFile && validTypes.includes(selectedFile.type)) {
            setFile(selectedFile);
            setIsUploaded(false);
            setUploadStatus('');
            setError('');
            setResponse(null);
            setDocumentSummary(null);
        } else {
            setError('Please select a valid PDF or Word document (.pdf, .docx, .doc)');
            setFile(null);
            setIsUploaded(false);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Please select a PDF file first');
            return;
        }

        setUploading(true);
        setError('');
        setUploadStatus('');

        const formData = new FormData();
        formData.append('document', file);
        formData.append('language', language);
        if (currentSessionId) {
            formData.append('sessionId', currentSessionId);
        }

        try {
            const res = await fetch(`${API_URL}/api/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            setIsUploaded(true);
            setUploadStatus('Document uploaded successfully!');
            setDocumentSummary(data.summary);
            setError('');

            // Update history locally
            if (currentSessionId) {
                // Refresh session to get updated messages (system message for summary)
                const sessionData = await getSession(token, currentSessionId);
                setChatHistory(sessionData.messages || []);
            }

            if (data.summary?.introduction) {
                speakText(data.summary.introduction);
            }
        } catch (err) {
            setError(err.message || 'Failed to upload PDF. Please try again.');
            setIsUploaded(false);
        } finally {
            setUploading(false);
        }
    };

    const handleAskQuestion = async () => {
        if (!isUploaded) {
            setError('Please upload the PDF first');
            return;
        }
        if (!question.trim()) {
            setError('Please enter a question');
            return;
        }

        setAsking(true);
        setError('');
        stopSpeaking();

        try {
            const res = await fetch(`${API_URL}/api/ask`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    question: question.trim(),
                    language: language,
                    sessionId: currentSessionId
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Question failed');
            }

            setResponse(data);
            setQuestion('');
            setError('');

            // Refresh session history
            if (currentSessionId) {
                const sessionData = await getSession(token, currentSessionId);
                setChatHistory(sessionData.messages || []);

                // If this is a new conversation/low message count, update title
                if (sessionData.messages && sessionData.messages.length <= 3) {
                    const title = question.trim().substring(0, 30) + (question.trim().length > 30 ? '...' : '');
                    updateSession(token, currentSessionId, title).catch(err => console.error('Failed to update title', err));
                }
            }

            if (data.answer?.simpleAnswer) {
                speakText(data.answer.simpleAnswer);
            }
        } catch (err) {
            setError(err.message || 'Failed to get answer. Please try again.');
        } finally {
            setAsking(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAskQuestion();
        }
    };

    // Helper to get point text
    const getPointText = (point) => {
        return typeof point === 'object' ? point.text : point;
    };

    // Helper to get point impact
    const getPointImpact = (point) => {
        return typeof point === 'object' ? point.impact : 'info';
    };

    // Helper to get point visualAnchor
    const getPointAnchor = (point) => {
        return typeof point === 'object' ? point.visualAnchor : 'document';
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-gray-900/95 to-blue-900/90 overflow-hidden">
            {/* Sidebar */}
            <ChatSidebar
                token={token}
                currentSessionId={currentSessionId}
                onSelectSession={handleSelectSession}
                onNewChat={handleNewChat}
                language={language}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="max-w-4xl mx-auto pb-20">
                        {/* Header */}
                        <div className="text-center mb-6">
                            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">TrustDocs</h1>
                            <p className="text-white/80 text-sm sm:text-base">Understand documents in your language | अपनी भाषा में समझें</p>

                            {/* Language Selector */}
                            <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                                <Globe size={20} className="text-indigo-600" />
                                <select
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="px-4 py-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white text-sm sm:text-base cursor-pointer hover:border-blue-500 transition-colors"
                                >
                                    {languages.map(lang => (
                                        <option key={lang.code} value={lang.code}>
                                            {lang.flag} {lang.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <p className="text-xs text-white/60 mt-2">💡 You can type in Hinglish, Tanglish or mix languages!</p>
                        </div>

                        {/* Upload Section */}
                        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-700 p-4 sm:p-6 mb-6">
                            <h2 className="text-lg sm:text-xl font-semibold text-white mb-4 flex items-center">
                                <Upload className="mr-2 text-blue-400" size={20} />
                                {isUploaded ? 'Document Loaded' : 'Upload Document'}
                            </h2>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                <label className="flex-1 cursor-pointer">
                                    <input
                                        type="file"
                                        accept=".pdf,.docx,.doc"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        disabled={isUploaded} // Disable if already uploaded (persistence)
                                    />
                                    <div className={`border-2 border-dashed ${isUploaded ? 'border-green-500 bg-green-900/20' : 'border-gray-600 hover:border-blue-500 hover:bg-gray-700/30'} rounded-lg p-4 transition-colors`}>
                                        <div className="flex items-center justify-center">
                                            <FileText className={`mr-2 ${isUploaded ? 'text-green-400' : 'text-blue-400'}`} size={20} />
                                            <span className="text-white/90 text-sm break-all font-medium">
                                                {file ? file.name : 'Click to select PDF or Word document'}
                                            </span>
                                        </div>
                                    </div>
                                </label>

                                {!isUploaded && (
                                    <button
                                        onClick={handleUpload}
                                        disabled={!file || uploading}
                                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-medium text-sm sm:text-base shrink-0"
                                    >
                                        {uploading ? 'Processing...' : 'Upload'}
                                    </button>
                                )}
                            </div>

                            {uploadStatus && (
                                <div className="mt-4 flex items-center text-green-600 font-medium text-sm">
                                    <CheckCircle size={18} className="mr-2" />
                                    {uploadStatus}
                                </div>
                            )}
                        </div>

                        {/* Document Summary */}
                        {documentSummary && (
                            <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 mb-6 border-l-4 border-indigo-500 animate-fade-in">
                                {/* Introduction */}
                                <div className="mb-6 pb-6 border-b border-gray-200">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center">
                                            <FileText className="mr-2 text-indigo-500" size={22} />
                                            Document Summary
                                        </h3>
                                        <button
                                            onClick={() => isSpeaking ? stopSpeaking() : speakText(documentSummary.introduction)}
                                            className="p-2 rounded-full hover:bg-indigo-50 transition-colors"
                                            title={isSpeaking ? "Stop" : "Read aloud"}
                                        >
                                            <Volume2 size={20} className={isSpeaking ? "text-red-500" : "text-indigo-600"} />
                                        </button>
                                    </div>
                                    <p className="text-base sm:text-lg text-gray-700 leading-relaxed bg-indigo-50 p-4 rounded-lg">
                                        {documentSummary.introduction}
                                    </p>
                                </div>

                                {/* Key Numbers */}
                                {documentSummary.keyNumbers && documentSummary.keyNumbers.length > 0 && (
                                    <div className="mb-6">
                                        <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">🔢 Important Numbers:</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {documentSummary.keyNumbers.map((num, idx) => (
                                                <span
                                                    key={idx}
                                                    className="inline-block bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full font-bold text-sm"
                                                    dangerouslySetInnerHTML={{ __html: renderBoldText(num) }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Key Points */}
                                <div className="mb-6">
                                    <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">📋 Key Points:</h4>
                                    <div className="space-y-3">
                                        {documentSummary.keyPoints?.map((point, idx) => {
                                            const style = getImpactStyle(getPointImpact(point));
                                            return (
                                                <div key={idx} className={`flex items-start ${style.bg} p-3 rounded-lg border-l-4 ${style.border}`}>
                                                    <span className={`inline-flex items-center justify-center w-8 h-8 ${style.bg} ${style.text} rounded-full mr-3 shrink-0`}>
                                                        {getVisualAnchorIcon(getPointAnchor(point))}
                                                    </span>
                                                    <p className={`${style.text} text-sm sm:text-base`}>{getPointText(point)}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Important Warnings */}
                                {documentSummary.warnings && documentSummary.warnings.length > 0 && (
                                    <div className="mb-6">
                                        <h4 className="text-base sm:text-lg font-semibold text-red-700 mb-3">⚠️ Important Warnings:</h4>
                                        <div className="space-y-2">
                                            {documentSummary.warnings.map((warning, idx) => (
                                                <div key={idx} className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-lg flex items-start">
                                                    <AlertTriangle className="w-5 h-5 text-red-600 mr-3 shrink-0 mt-0.5" />
                                                    <p className="text-red-800 font-medium text-sm sm:text-base">{getPointText(warning)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Glossary */}
                                {documentSummary.glossary && documentSummary.glossary.length > 0 && (
                                    <div className="mb-6">
                                        <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                            <BookOpen className="mr-2 text-purple-600" size={20} />
                                            Simple Explanations:
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {documentSummary.glossary.map((item, idx) => (
                                                <div key={idx} className="bg-purple-50 p-3 rounded-lg border-l-4 border-purple-400">
                                                    <p className="font-bold text-purple-800 text-sm">{item.word}</p>
                                                    <p className="text-purple-700 text-sm mt-1">→ {item.simpleMeaning}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Evidence Quote */}
                                {documentSummary.evidenceQuote && (
                                    <div className="mb-6">
                                        <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">📝 From the Document:</h4>
                                        <blockquote className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded-r-lg italic text-gray-700 text-sm">
                                            "{documentSummary.evidenceQuote}"
                                        </blockquote>
                                    </div>
                                )}

                                {/* Next Steps */}
                                {documentSummary.nextSteps && documentSummary.nextSteps.length > 0 && (
                                    <div>
                                        <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">✅ What to do next:</h4>
                                        <ul className="space-y-2">
                                            {documentSummary.nextSteps.map((step, idx) => {
                                                const style = getImpactStyle(getPointImpact(step));
                                                return (
                                                    <li key={idx} className={`flex items-start ${style.bg} p-3 rounded-lg`}>
                                                        <span className={`${style.text} mr-3 shrink-0`}>
                                                            {getVisualAnchorIcon(getPointAnchor(step))}
                                                        </span>
                                                        <span className={`${style.text} text-sm sm:text-base`}>{getPointText(step)}</span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}



                        {/* Chat History List */}
                        <div className="space-y-8">
                            {chatHistory.map((msg, idx) => {
                                // Skip system messages
                                if (msg.role === 'system') return null;

                                const isUser = msg.role === 'user';
                                const isAssistant = msg.role === 'assistant';

                                if (isUser) {
                                    return (
                                        <div key={idx} className="flex justify-end animate-fade-in">
                                            <div className="bg-blue-600 text-white rounded-2xl rounded-tr-none px-6 py-4 max-w-[85%] shadow-lg">
                                                <p className="text-sm sm:text-base leading-relaxed">{msg.content}</p>
                                            </div>
                                        </div>
                                    );
                                }

                                if (isAssistant && msg.structured_data) {
                                    const answer = msg.structured_data;
                                    return (
                                        <div key={idx} className="animate-fade-in">
                                            {/* Message Content */}
                                            <div className="space-y-4 sm:space-y-6 pb-6">
                                                {/* Simple Answer with Impact Indicator */}
                                                <div className={`rounded-lg shadow-lg p-4 sm:p-6 border-l-4 ${answer.impact === 'warning' ? 'bg-gradient-to-r from-red-50 to-rose-50 border-red-500' :
                                                    answer.impact === 'action' ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-500' :
                                                        'bg-gradient-to-r from-green-50 to-emerald-50 border-green-500'
                                                    }`}>
                                                    <div className="flex items-start justify-between mb-3">
                                                        <h3 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center">
                                                            <span className="mr-2">{getImpactStyle(answer.impact || 'info').icon}</span>
                                                            Simple Answer
                                                        </h3>
                                                        <button
                                                            onClick={() => isSpeaking ? stopSpeaking() : speakText(answer.simpleAnswer || msg.content)}
                                                            className="p-2 rounded-full hover:bg-white/50 transition-colors"
                                                        >
                                                            <Volume2 size={20} className={isSpeaking ? "text-red-500" : "text-green-600"} />
                                                        </button>
                                                    </div>
                                                    <p
                                                        className="text-base sm:text-lg text-gray-800 leading-relaxed font-medium"
                                                        dangerouslySetInnerHTML={{ __html: renderBoldText(answer.simpleAnswer || msg.content) }}
                                                    />
                                                </div>

                                                {/* Key Numbers */}
                                                {answer.keyNumbers && answer.keyNumbers.length > 0 && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">🔢 Important Numbers</h3>
                                                        <div className="flex flex-wrap gap-2">
                                                            {answer.keyNumbers.map((num, i) => (
                                                                <span
                                                                    key={i}
                                                                    className="inline-block bg-amber-100 text-amber-800 px-4 py-2 rounded-full font-bold text-sm sm:text-base"
                                                                    dangerouslySetInnerHTML={{ __html: renderBoldText(num) }}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Detailed Breakdown */}
                                                {answer.breakdown && answer.breakdown.length > 0 && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">📚 Detailed Explanation</h3>
                                                        <div className="space-y-3">
                                                            {answer.breakdown.map((item, i) => {
                                                                const text = typeof item === 'object' ? item.text : item;
                                                                const impact = typeof item === 'object' ? item.impact : 'info';
                                                                const style = getImpactStyle(impact);
                                                                return (
                                                                    <div key={i} className={`${style.bg} p-4 rounded-lg border-l-4 ${style.border}`}>
                                                                        <p className={`${style.text} text-sm sm:text-base leading-relaxed`}>{text}</p>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Key Facts */}
                                                {answer.keyFacts && answer.keyFacts.length > 0 && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">🔑 Key Facts</h3>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            {answer.keyFacts.map((fact, i) => (
                                                                <div key={i} className="bg-amber-50 p-3 rounded-lg border-l-4 border-amber-400">
                                                                    <p className="text-gray-800 font-medium text-sm">{fact}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Glossary */}
                                                {answer.glossary && answer.glossary.length > 0 && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 flex items-center">
                                                            <BookOpen className="mr-2 text-purple-600" size={22} />
                                                            Simple Explanations
                                                        </h3>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            {answer.glossary.map((item, i) => (
                                                                <div key={i} className="bg-purple-50 p-3 rounded-lg border-l-4 border-purple-400">
                                                                    <p className="font-bold text-purple-800 text-sm">{item.word}</p>
                                                                    <p className="text-purple-700 text-sm mt-1">→ {item.simpleMeaning}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Evidence Quote */}
                                                {answer.evidenceQuote && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">📝 From the Document</h3>
                                                        <blockquote className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded-r-lg italic text-gray-700 text-sm sm:text-base">
                                                            "{answer.evidenceQuote}"
                                                        </blockquote>
                                                    </div>
                                                )}

                                                {/* Source References */}
                                                {answer.sources && answer.sources.length > 0 && (
                                                    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mt-4">
                                                        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 flex items-center">
                                                            <BookOpen className="mr-2 text-blue-600" size={22} />
                                                            Sources
                                                        </h3>
                                                        <div className="space-y-3">
                                                            {answer.sources.map((source, i) => (
                                                                <div key={i} className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-400">
                                                                    <div className="flex justify-between items-center mb-1">
                                                                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                                                                            {source.pageNumber ? `Page ${source.pageNumber}` : `Chunk ${source.chunkId || i + 1}`}
                                                                        </span>
                                                                        <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                                                                            {Math.round((source.score || 0) * 100)}% Relevance
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-gray-700 text-sm leading-relaxed">
                                                                        "...{source.text}..."
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            })}

                            {/* Loading State for New Question - Mimic Assistant Bubble */}
                            {asking && (
                                <div className="animate-fade-in space-y-4 sm:space-y-6 pb-6">
                                    <div className="rounded-lg shadow-lg p-4 sm:p-6 border-l-4 border-green-500 bg-gradient-to-r from-green-50 to-emerald-50">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                        </div>
                                        <p className="text-gray-600 text-sm mt-2">Analying document and generating secure answer...</p>
                                    </div>
                                </div>
                            )}

                        </div>

                        <div ref={chatEndRef} />


                        {/* Error Display */}
                        {
                            error && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start text-red-700">
                                    <AlertCircle size={20} className="mr-2 mt-0.5 shrink-0" />
                                    <div className="text-sm">
                                        <p className="font-semibold">Error</p>
                                        <p>{error}</p>
                                    </div>
                                </div>
                            )
                        }


                        {/* Question Footer (Fixed at bottom) */}
                    </div>
                </div>

                {/* Question Footer (Fixed at bottom) */}
                <div className="bg-white border-t border-gray-200 p-4 sm:p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                        <Send className="mr-2" size={20} />
                        Ask a Question
                    </h2>
                    <div className="flex flex-col sm:flex-row gap-3 max-w-4xl mx-auto">
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            onKeyDown={handleKeyPress}
                            disabled={!isUploaded}
                            placeholder={isUploaded ? "Ask anything about this document..." : "Upload a PDF first"}
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:cursor-not-allowed text-sm sm:text-base"
                        />
                        <button
                            onClick={handleAskQuestion}
                            disabled={!isUploaded || !question.trim() || asking}
                            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium whitespace-nowrap text-sm sm:text-base"
                        >
                            {asking ? 'Thinking...' : 'Ask'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
