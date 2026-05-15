import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import { getNotifications, markNotificationRead } from "../api/client";
import Icon from "./Icon";

const iconByType = {
  ATS_COMPLETE: "A",
  EXPORT_READY: "E",
  JOB_MATCH_FOUND: "J",
  AI_CONTENT_READY: "I",
  SUBSCRIPTION_CHANGED: "S",
  QUOTA_WARNING: "Q",
  BROADCAST: "B",
};

const Notifications = ({ user, onUpdated }) => {
  const [notifs, setNotifs] = useState([]);

  const load = async () => {
    try {
      const list = await getNotifications(user.id);
      setNotifs(list || []);
      onUpdated();
    } catch (error) {
      setNotifs([]);
    }
  };

  useEffect(() => {
    load();
  }, [user.id]);

  const markRead = async (id, read) => {
    if (read) return;
    await markNotificationRead(id);
    await load();
  };

  const markAll = async () => {
    const unread = notifs.filter((n) => !n.read);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
    await load();
  };

  const unread = useMemo(() => notifs.filter((n) => !n.read).length, [notifs]);

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>Notifications</h2>
          <p className="text-sm text-muted mt-1">{unread} unread</p>
        </div>
        {unread > 0 && <button className="btn btn-ghost btn-sm" onClick={markAll}><Icon name="check" size={13} /> Mark all read</button>}
      </div>

      <div className="card">
        {!notifs.length && <p className="text-sm text-muted" style={{ padding: 16 }}>No notifications yet.</p>}
        {notifs.map((n) => (
          <div key={n.id} className={`notif ${!n.read ? "unread" : ""}`} onClick={() => markRead(n.id, n.read)}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: n.read ? COLORS.surfaceAlt : "#e0e1ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
              {iconByType[n.type] || "N"}
            </div>
            <div style={{ flex: 1 }}>
              <div className="flex items-center gap-2">
                <span style={{ fontSize: 13.5, fontWeight: 600 }}>{n.type.replaceAll("_", " ")}</span>
                {!n.read && <div style={{ width: 7, height: 7, borderRadius: "50%", background: COLORS.accent }} />}
              </div>
              <p className="text-sm text-muted">{n.message}</p>
            </div>
            <span className="text-sm text-muted" style={{ flexShrink: 0 }}>{new Date(n.createdAt).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;

