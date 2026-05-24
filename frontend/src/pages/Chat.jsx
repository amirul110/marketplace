// Shared chat page used by both buyer and seller. Picks the correct
// dashboard layout & sidebar based on user role.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import DashboardLayout from '../components/DashboardLayout.jsx';
import ChatBox from '../components/ChatBox.jsx';
import { conversationService } from '../services/conversation.service.js';
import useAuthStore from '../store/authStore.js';
import { formatRelativeOrTime } from '../utils/format.js';

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    try {
      const res = await conversationService.list();
      setConversations(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    const t = setInterval(reload, 8000);
    return () => clearInterval(t);
  }, []);

  // Auto-select first conversation if id missing
  useEffect(() => {
    if (!id && conversations[0]) {
      navigate(`/${user.role}/chat/${conversations[0].id}`, { replace: true });
    }
  }, [id, conversations, navigate, user.role]);

  return (
    <DashboardLayout>
      <div className="chat-shell" style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-outline-variant)', height: 'calc(100vh - 110px)' }}>
        <div className="chat-list">
          <div style={{ padding: 16, borderBottom: '1px solid var(--color-outline-variant)' }}>
            <h2 style={{ margin: 0 }}>Chat</h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
              {conversations.length} percakapan
            </div>
          </div>
          {loading ? (
            <div style={{ padding: 16, textAlign: 'center' }}><ProgressSpinner /></div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: 24, color: 'var(--color-on-surface-variant)', textAlign: 'center' }}>
              Belum ada percakapan.
            </div>
          ) : (
            conversations.map((c) => {
              const isBuyer = user.role === 'buyer';
              const other = isBuyer
                ? c.seller_shop_name || c.seller_name
                : c.buyer_name;
              const avatar = isBuyer ? c.seller_avatar : c.buyer_avatar;
              const unread = isBuyer ? c.unread_buyer : c.unread_seller;
              return (
                <div
                  key={c.id}
                  className={`chat-list-item ${String(c.id) === String(id) ? 'active' : ''}`}
                  onClick={() => navigate(`/${user.role}/chat/${c.id}`)}
                >
                  <div className="avatar">
                    {avatar ? <img src={avatar} alt="" /> : (other || 'U').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="meta">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{other}</strong>
                      <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                        {formatRelativeOrTime(c.last_message_at)}
                      </span>
                    </div>
                    <div className="preview">
                      {c.product_name ? <span style={{ color: 'var(--color-primary)' }}>{c.product_name}: </span> : null}
                      {c.last_message_preview || 'Mulai percakapan'}
                    </div>
                  </div>
                  {unread > 0 && (
                    <div style={{
                      background: 'var(--color-danger)', color: 'white',
                      borderRadius: 999, minWidth: 22, height: 22,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, padding: '0 6px',
                    }}>
                      {unread}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
        <div>
          {id ? (
            <ChatBox conversationId={id} onMessageSent={reload} />
          ) : (
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100%', flexDirection: 'column', gap: 12,
                color: 'var(--color-on-surface-variant)',
              }}
            >
              <i className="pi pi-comments" style={{ fontSize: 48 }} />
              <div>Pilih percakapan untuk mulai chat</div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
