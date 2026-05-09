import { useEffect, useRef, useState } from "react";
import { Bell, Search, Menu, Users, Calendar, Briefcase, X, MessageSquare, BellOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import type { NotificationItem } from "../types/platform";
import { useToast } from "../context/ToastContext";
import { cn } from "../lib/utils";
import { useNavigate } from "react-router-dom";
import { usePushNotifications } from "../lib/usePushNotifications";
import { useChat } from "../lib/useChat";

type NotificationResponse = {
  items: NotificationItem[];
  unreadCount: number;
};

interface SearchResult {
  alumni: { id: string; name: string; currentRole?: string | null; currentCompany?: string | null; domain: string }[];
  events: { id: string; title: string; date: string; type: string }[];
  opportunities: { id: string; title: string; company: string; type: string }[];
}

export default function Navbar({ toggleSidebar }: { toggleSidebar?: () => void }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [panelOpen, setPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { supported: pushSupported, subscribed: pushSubscribed, loading: pushLoading, subscribe: pushSubscribe, unsubscribe: pushUnsubscribe } = usePushNotifications();
  const { unread: chatUnread } = useChat(user?.id);

  useEffect(() => {
    if (!user) return;

    let active = true;

    const loadNotifications = async () => {
      try {
        const data = await api<NotificationResponse>("/api/notifications");
        if (!active) return;
        setNotifications(data.items);
        setUnreadCount(data.unreadCount);
      } catch {
        if (!active) return;
        setNotifications([]);
        setUnreadCount(0);
      }
    };

    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 30000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [user?.id]);

  // Close search on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (value.trim().length < 2) {
      setSearchResults(null);
      setSearchOpen(false);
      return;
    }
    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const results = await api<SearchResult>(`/api/search?q=${encodeURIComponent(value.trim())}`);
        setSearchResults(results);
        setSearchOpen(true);
      } catch {
        setSearchResults(null);
      } finally {
        setSearching(false);
      }
    }, 350);
  }

  const markNotificationsRead = async () => {
    try {
      const data = await api<NotificationResponse>("/api/notifications/read", {
        method: "POST",
        json: {},
      });
      setNotifications(data.items);
      setUnreadCount(data.unreadCount);
    } catch {
      // best effort
    }
  };

  const totalResults = searchResults
    ? searchResults.alumni.length + searchResults.events.length + searchResults.opportunities.length
    : 0;

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 md:px-8 backdrop-blur-xl gap-4">
      <div className="flex flex-1 max-w-md items-center gap-3">
        <button className="p-2 text-slate-300 hover:text-white" onClick={toggleSidebar}>
          <Menu className="h-6 w-6" />
        </button>
        <div className="relative w-full hidden sm:block" ref={searchRef}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => { if (searchResults && totalResults > 0) setSearchOpen(true); }}
            placeholder="Search alumni, events, opportunities..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-10 pr-8 text-sm text-white outline-none transition-all placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/40"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(""); setSearchResults(null); setSearchOpen(false); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Search dropdown */}
          {searchOpen && searchResults && (
            <div className="absolute left-0 top-12 w-full rounded-2xl border border-white/10 bg-slate-950/98 p-3 shadow-2xl backdrop-blur-xl z-50 max-h-96 overflow-y-auto">
              {totalResults === 0 ? (
                <p className="text-sm italic text-slate-500 p-2">No results found for "{searchQuery}"</p>
              ) : (
                <div className="space-y-4">
                  {searchResults.alumni.length > 0 && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-600 px-2 mb-2 flex items-center gap-1.5">
                        <Users className="h-3 w-3" /> Alumni
                      </p>
                      {searchResults.alumni.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => { navigate("/alumni"); setSearchOpen(false); setSearchQuery(""); }}
                          className="w-full text-left rounded-xl px-3 py-2.5 hover:bg-white/5 transition-colors"
                        >
                          <p className="text-sm font-bold text-white">{a.name}</p>
                          <p className="text-xs text-slate-400">
                            {a.currentRole}{a.currentCompany ? ` @ ${a.currentCompany}` : ""} · {a.domain}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.events.length > 0 && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-600 px-2 mb-2 flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" /> Events
                      </p>
                      {searchResults.events.map((e) => (
                        <button
                          key={e.id}
                          onClick={() => { navigate("/events"); setSearchOpen(false); setSearchQuery(""); }}
                          className="w-full text-left rounded-xl px-3 py-2.5 hover:bg-white/5 transition-colors"
                        >
                          <p className="text-sm font-bold text-white">{e.title}</p>
                          <p className="text-xs text-slate-400">{e.type} · {new Date(e.date).toLocaleDateString()}</p>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.opportunities.length > 0 && (
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-600 px-2 mb-2 flex items-center gap-1.5">
                        <Briefcase className="h-3 w-3" /> Opportunities
                      </p>
                      {searchResults.opportunities.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => { navigate("/opportunities"); setSearchOpen(false); setSearchQuery(""); }}
                          className="w-full text-left rounded-xl px-3 py-2.5 hover:bg-white/5 transition-colors"
                        >
                          <p className="text-sm font-bold text-white">{o.title}</p>
                          <p className="text-xs text-slate-400">{o.company} · {o.type}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">

        {/* Push notification toggle */}
        {pushSupported && (
          <button
            onClick={async () => {
              if (pushSubscribed) {
                await pushUnsubscribe();
                pushToast({ tone: "info", title: "Push notifications off", description: "You won't receive push alerts." });
              } else {
                await pushSubscribe();
                pushToast({ tone: "success", title: "Push notifications on", description: "You'll be notified even when the app is closed." });
              }
            }}
            disabled={pushLoading}
            title={pushSubscribed ? "Disable push notifications" : "Enable push notifications"}
            className={cn(
              "relative rounded-xl border p-3 transition",
              pushSubscribed
                ? "border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                : "border-white/10 bg-white/5 text-slate-400 hover:text-white",
            )}
          >
            {pushSubscribed ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </button>
        )}

        {/* Chat unread badge */}
        <button
          onClick={() => navigate("/messages")}
          className="relative rounded-xl border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:text-white"
          title="Messages"
        >
          <MessageSquare className="h-5 w-5" />
          {chatUnread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-black text-white">
              {chatUnread}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => {
              const next = !panelOpen;
              setPanelOpen(next);
              if (next && unreadCount > 0) {
                markNotificationsRead();
              }
            }}
            className="relative rounded-xl border border-white/10 bg-white/5 p-3 text-slate-300 transition hover:text-white"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-black text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {panelOpen && (
            <div className="absolute right-0 top-14 w-[22rem] rounded-3xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white">Notifications</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Applications, approvals, and updates</p>
                </div>
              </div>
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm italic text-slate-500">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "rounded-2xl border p-4",
                        item.read ? "border-white/5 bg-white/5" : "border-blue-500/20 bg-blue-500/10",
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-white">{item.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.message}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-slate-600">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3 sm:space-x-4 border-l border-white/10 pl-4 sm:pl-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-white leading-tight">{user?.name}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">{user?.headline}</p>
          </div>
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-sm font-black uppercase text-white shadow-lg", user?.avatarColor || "bg-slate-800")}>
            {user?.name?.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
}
