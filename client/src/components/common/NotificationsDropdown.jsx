import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import api from '../../services/api';
import socket from '../../services/socket';

const useOutsideClick = (ref, handler) => {
  useEffect(() => {
    const onDown = (e) => {
      if (!ref.current) return;
      if (ref.current.contains(e.target)) return;
      handler();
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [ref, handler]);
};

const NotificationsDropdown = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const hasUnread = unread > 0;

  useOutsideClick(ref, () => setOpen(false));

  const fetchUnread = async () => {
    try {
      const { data } = await api.get('/notifications/unread-count');
      setUnread(data?.data?.unread || 0);
    } catch {
      // ignore
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=20');
      setItems(data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnread();
    const onNotif = () => {
      fetchUnread();
      if (open) fetchItems();
    };
    socket.on('notification', onNotif);
    return () => socket.off('notification', onNotif);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    fetchItems();
    fetchUnread();
  }, [open]);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setUnread(0);
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const title = useMemo(() => (hasUnread ? `${unread} unread` : 'All caught up'), [hasUnread, unread]);

  return (
    <div className="relative" ref={ref}>
      <button
        className="relative p-2 text-slate-300 hover:bg-white/10 rounded-full transition-colors"
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-label="Open notifications"
      >
        <Bell size={20} />
        {hasUnread && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full grid place-content-center border border-slate-900">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-[360px] max-w-[90vw] glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden animate-fade-in z-50">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
            <div>
              <p className="text-slate-100 font-semibold">Notifications</p>
              <p className="text-slate-400 text-xs">{title}</p>
            </div>
            <button
              className="btn-secondary h-9 px-3 text-sm gap-2"
              onClick={markAllRead}
              type="button"
              disabled={!hasUnread}
              title="Mark all as read"
            >
              <CheckCheck size={16} />
              <span>Read</span>
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading ? (
              <div className="p-8 flex items-center justify-center">
                <Loader2 className="animate-spin text-sky-300 size-7" />
              </div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-100 font-semibold">No notifications</p>
                <p className="text-slate-400 text-sm">You’ll see task, project, and chat updates here.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {items.map((n) => (
                  <div key={n._id} className="px-4 py-3 hover:bg-white/5 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 size-2 rounded-full ${n.read ? 'bg-slate-600' : 'bg-sky-400'}`} />
                      <div className="min-w-0">
                        <p className="text-slate-100 text-sm font-semibold truncate">{n.title}</p>
                        <p className="text-slate-300 text-sm mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-slate-500 text-xs mt-1">
                          {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsDropdown;

