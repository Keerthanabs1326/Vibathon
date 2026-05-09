import { type FormEvent, useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Search, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useChat, type Conversation, type ChatMsg } from "../lib/useChat";
import { cn } from "../lib/utils";

export default function Messages() {
  const { user } = useAuth();
  const { conversations, messages, loadMessages, sendMessage } = useChat(user?.id);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeMessages: ChatMsg[] = activeConv ? (messages[activeConv.otherId] ?? []) : [];

  // Load messages when conversation selected
  useEffect(() => {
    if (activeConv) void loadMessages(activeConv.otherId);
  }, [activeConv?.otherId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length]);

  function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !activeConv) return;
    sendMessage(activeConv.otherId, text.trim());
    setText("");
  }

  const filtered = conversations.filter((c) =>
    !search || c.otherName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-0 overflow-hidden rounded-3xl border border-white/5">
      {/* Sidebar — conversation list */}
      <div
        className={cn(
          "flex w-full flex-col border-r border-white/5 bg-slate-900/60 md:w-80 shrink-0",
          activeConv ? "hidden md:flex" : "flex",
        )}
      >
        <div className="p-4 border-b border-white/5">
          <h2 className="text-lg font-black uppercase italic tracking-tighter text-white mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-600 mb-3" />
              <p className="text-sm text-slate-500 italic">No conversations yet.</p>
              <p className="text-xs text-slate-600 mt-1">
                Start a conversation from the Alumni Directory.
              </p>
            </div>
          ) : (
            filtered.map((conv) => (
              <button
                key={conv.conversationId}
                onClick={() => setActiveConv(conv)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-4 text-left hover:bg-white/5 transition-colors border-b border-white/5",
                  activeConv?.conversationId === conv.conversationId && "bg-white/5",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-sm font-black uppercase text-white",
                    conv.otherAvatarColor || "bg-slate-600",
                  )}
                >
                  {conv.otherName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white truncate">{conv.otherName}</p>
                    {conv.unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-black text-white shrink-0">
                        {conv.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{conv.lastMessage}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={cn("flex flex-1 flex-col bg-slate-950/40", !activeConv ? "hidden md:flex" : "flex")}>
        {!activeConv ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center p-8">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <MessageSquare className="mx-auto h-10 w-10 text-slate-600 mb-3" />
              <p className="text-slate-400 font-bold">Select a conversation</p>
              <p className="text-slate-600 text-sm mt-1">
                Or start one from the Alumni Directory by clicking "Message".
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-white/5 bg-slate-900/60 px-4 py-4">
              <button
                onClick={() => setActiveConv(null)}
                className="md:hidden p-2 text-slate-400 hover:text-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-sm font-black uppercase text-white",
                  activeConv.otherAvatarColor || "bg-slate-600",
                )}
              >
                {activeConv.otherName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{activeConv.otherName}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 capitalize">
                  {activeConv.otherRole}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-sm italic text-slate-600">No messages yet. Say hello!</p>
                </div>
              ) : (
                activeMessages.map((msg) => {
                  const isMine = msg.senderId === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={cn("flex", isMine ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[75%] rounded-2xl px-4 py-3 text-sm",
                          isMine
                            ? "bg-blue-600 text-white rounded-br-sm"
                            : "bg-white/10 text-slate-200 rounded-bl-sm",
                        )}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            isMine ? "text-blue-200" : "text-slate-500",
                          )}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-3 border-t border-white/5 bg-slate-900/60 px-4 py-4"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/40"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 transition-colors"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
