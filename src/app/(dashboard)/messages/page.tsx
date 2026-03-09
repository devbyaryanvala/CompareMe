'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiChatAlt2, HiPaperAirplane, HiEmojiHappy } from 'react-icons/hi';
import { HiLockClosed } from 'react-icons/hi2';

export default function MessagesInboxPage() {
    const [conversations, setConversations] = useState<any[]>([]);
    const [activeChat, setActiveChat] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);

    // Status locks
    const [isMutualFollow, setIsMutualFollow] = useState(true);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial load: Fetch Inbox
    useEffect(() => {
        const fetchConversations = async () => {
            const res = await fetch('/api/messages/conversations');
            if (res.ok) {
                const data = await res.json();
                setConversations(data.conversations);
            }
        };
        fetchConversations();
    }, []);

    // Polling for active chat messages
    useEffect(() => {
        let pollInterval: NodeJS.Timeout;

        if (activeChat) {
            // First perform a mutual follow check right away
            checkMutualFollow(activeChat.partner._id);

            const fetchMessages = async () => {
                const res = await fetch(`/api/messages/${activeChat._id}`);
                if (res.ok) {
                    const data = await res.json();
                    setMessages(data.messages);
                }
            };
            fetchMessages(); // initial load

            // Scroll down
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);

            // Poll every 3 seconds
            pollInterval = setInterval(fetchMessages, 3000);
        }

        return () => clearInterval(pollInterval);
    }, [activeChat]);

    const checkMutualFollow = async (targetId: string) => {
        const res = await fetch(`/api/follow/status?targetId=${targetId}`);
        if (res.ok) {
            const data = await res.json();
            // In our system, 'following' only returns true if YOU follow THEM.
            // But we actually need to ensure BOTH follow each other to unlock formatting.
            // Since backend handles strict send blocking, we'll optimistically allow typing 
            // if we are 'following', and if the backend rejects, we show the lock.
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !activeChat || isSending) return;

        setIsSending(true);
        const optimisticMessage = {
            _id: Date.now().toString(),
            content: inputText,
            sender_id: 'me', // handled by renderer
            createdAt: new Date().toISOString()
        };

        // Optimistic UI updates
        setMessages(prev => [...prev, optimisticMessage]);
        const currentText = inputText;
        setInputText('');

        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 50);

        try {
            const res = await fetch('/api/messages/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    receiverId: activeChat.partner._id,
                    content: currentText,
                    conversationId: activeChat._id
                })
            });

            if (!res.ok) {
                const data = await res.json();
                if (data.locked) {
                    setIsMutualFollow(false);
                }
                // Revert optimistic message
                setMessages(prev => prev.filter(m => m._id !== optimisticMessage._id));
            } else {
                const data = await res.json();
                // If this was a mock conversation, upgrade the active chat ID to the real database ID so polling works
                if (activeChat._id.startsWith('mock_') && data.data?.conversation_id) {
                    setActiveChat((prev: any) => ({ ...prev, _id: data.data.conversation_id }));
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="flex-1 w-full flex bg-[var(--surface-0)] overflow-hidden pb-[60px] md:pb-0">
            {/* Sidebar (Chat List) */}
            <div className={`w-full md:w-80 border-r border-[var(--border)] bg-[var(--surface-1)] flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-5 border-b border-[var(--border)] shrink-0">
                    <h1 className="text-2xl font-black text-white">Messages</h1>
                </div>

                <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
                    {conversations.length === 0 ? (
                        <div className="p-8 text-center flex flex-col items-center opacity-50">
                            <HiChatAlt2 className="text-5xl mb-3 text-[var(--text-muted)]" />
                            <p className="text-sm">No conversations yet.<br />Follow people back to start chatting!</p>
                        </div>
                    ) : (
                        conversations.map(chat => (
                            <div
                                key={chat._id}
                                onClick={() => { setActiveChat(chat); setIsMutualFollow(true); }}
                                className={`w-full p-4 flex items-center gap-3 cursor-pointer transition-colors border-b border-[var(--border)]/50
                                    ${activeChat?._id === chat._id ? 'bg-white/5' : 'hover:bg-white/[0.02]'}`}
                            >
                                <div className="relative shrink-0">
                                    <img
                                        src={chat.partner.profile_image_url || `https://ui-avatars.com/api/?name=${chat.partner.username}`}
                                        className="w-12 h-12 rounded-full object-cover"
                                        alt=""
                                    />
                                    {chat.unread_count > 0 && (
                                        <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-[var(--surface-1)]" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-0.5">
                                        <h3 className="font-bold text-white text-sm truncate">
                                            {chat.partner.display_name || chat.partner.username}
                                        </h3>
                                        <span className="text-[10px] text-[var(--text-muted)]">
                                            {new Date(chat.last_message_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className={`text-xs truncate ${chat.unread_count > 0 ? 'text-white font-semibold' : 'text-[var(--text-muted)]'}`}>
                                        {chat.last_message || 'Start chatting...'}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className={`flex-1 flex col relative ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
                {!activeChat ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 opacity-50">
                        <HiChatAlt2 className="text-7xl text-[var(--text-muted)] mb-4" />
                        <h2 className="text-2xl font-bold text-white mb-2">Your Inbox</h2>
                        <p className="max-w-xs text-sm">Select a conversation from the sidebar to start sending mysterious messages.</p>
                    </div>
                ) : (
                    <div className="flex flex-col w-full h-full bg-[var(--surface-0)] relative">
                        {/* Chat Header */}
                        <div className="h-16 shrink-0 border-b border-[var(--border)] bg-[var(--surface-1)] px-4 flex items-center gap-3">
                            <button
                                className="md:hidden p-2 -ml-2 text-white/70"
                                onClick={() => setActiveChat(null)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </button>
                            <img
                                src={activeChat.partner.profile_image_url || `https://ui-avatars.com/api/?name=${activeChat.partner.username}`}
                                className="w-10 h-10 rounded-full object-cover"
                                alt=""
                            />
                            <div>
                                <h3 className="font-bold text-white leading-tight">
                                    {activeChat.partner.display_name || activeChat.partner.username}
                                </h3>
                                <p className="text-[11px] text-[var(--text-muted)]">@{activeChat.partner.username}</p>
                            </div>
                        </div>

                        {/* Messages List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                            {messages.map((msg, idx) => {
                                const isMe = msg.sender_id === 'me' || msg.sender_id !== activeChat.partner._id;

                                return (
                                    <div key={msg._id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${isMe
                                            ? 'bg-[var(--accent)] text-white rounded-br-sm'
                                            : 'bg-[var(--surface-2)] text-white/90 rounded-bl-sm border border-white/5'
                                            }`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area or Lock State */}
                        <div className="p-4 bg-[var(--surface-1)] border-t border-[var(--border)] shrink-0 z-10">
                            {!isMutualFollow ? (
                                <div className="w-full py-4 text-center flex flex-col items-center">
                                    <HiLockClosed className="text-3xl text-red-500/80 mb-2" />
                                    <p className="text-sm font-semibold text-white/80">Chat Locked</p>
                                    <p className="text-xs text-[var(--text-muted)] mt-1">You can only message users who follow you back.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSendMessage} className="flex items-end gap-2 relative">
                                    <button type="button" className="p-2.5 shrink-0 text-[var(--text-muted)] hover:text-white transition-colors bg-white/5 rounded-full">
                                        <HiEmojiHappy size={22} />
                                    </button>

                                    <div className="flex-1 min-h-[44px] bg-white/[0.03] border border-white/10 rounded-2xl relative px-4 py-3">
                                        <input
                                            type="text"
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            placeholder="Message..."
                                            className="w-full bg-transparent outline-none text-white text-sm"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={!inputText.trim() || isSending}
                                        className="w-[44px] h-[44px] shrink-0 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white flex justify-center items-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <HiPaperAirplane className="rotate-90 ml-1" size={18} />
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
