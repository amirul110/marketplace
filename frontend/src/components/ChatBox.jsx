import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { conversationService } from '../services/conversation.service.js';
import { apiBase } from '../services/api.js';
import { formatTime } from '../utils/format.js';
import useAuthStore from '../store/authStore.js';

const MAX_MB = 10;

export default function ChatBox({ conversationId, onMessageSent }) {
  const user = useAuthStore((s) => s.user);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);
  const scrollRef = useRef(null);

  const reload = async () => {
    if (!conversationId) return;
    try {
      const res = await conversationService.messages(conversationId);
      setConversation(res.conversation);
      setMessages(res.messages || []);
      setError(null);
      conversationService.markRead(conversationId).catch(() => {});
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  };

  useEffect(() => {
    setLoading(true);
    reload().finally(() => setLoading(false));
    const t = setInterval(reload, 5000); // poll every 5s
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [conversationId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const onPickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_MB}MB`);
      return;
    }
    setError(null);
    setAttachment(f);
  };

  const onSend = async (e) => {
    e?.preventDefault();
    if (!body.trim() && !attachment) return;
    setSending(true);
    try {
      await conversationService.send(conversationId, { body: body.trim(), attachment });
      setBody('');
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = '';
      await reload();
      if (onMessageSent) onMessageSent();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSending(false);
    }
  };

  const otherParty = conversation
    ? user.role === 'buyer'
      ? {
          name: conversation.seller_shop_name || conversation.seller_name,
          avatar: conversation.seller_avatar,
          subtitle: 'Penjual',
        }
      : {
          name: conversation.buyer_name,
          avatar: conversation.buyer_avatar,
          subtitle: 'Pembeli',
        }
    : null;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <div className="chat-thread">
      <div className="chat-header">
        <div
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--color-primary-fixed)',
            color: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, overflow: 'hidden',
          }}
        >
          {otherParty?.avatar ? (
            <img src={otherParty.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            (otherParty?.name || 'U').slice(0, 1).toUpperCase()
          )}
        </div>
        <div style={{ flex: 1 }}>
          <strong>{otherParty?.name || '—'}</strong>
          <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
            {conversation?.product_name ? `Tentang: ${conversation.product_name}` : otherParty?.subtitle}
          </div>
        </div>
      </div>

      <div className="chat-messages" ref={scrollRef}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', padding: 24 }}>
            Belum ada pesan. Mulai percakapan!
          </div>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === user.id;
          return (
            <div key={m.id} className={`chat-bubble ${mine ? 'mine' : 'theirs'} fade-in`}>
              {m.body && <div>{m.body}</div>}
              {m.attachment_url && (m.attachment_type || '').startsWith('image') && (
                <a href={apiBase + m.attachment_url} target="_blank" rel="noreferrer">
                  <img className="attachment" src={apiBase + m.attachment_url} alt="" />
                </a>
              )}
              <div className="time">{formatTime(m.created_at)}</div>
            </div>
          );
        })}
      </div>

      {error && (
        <div
          style={{
            padding: '6px 16px', background: 'var(--color-error-container)',
            color: '#93000a', fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      <form className="chat-input" onSubmit={onSend}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={onPickFile}
        />
        <Button
          icon={attachment ? 'pi pi-image' : 'pi pi-paperclip'}
          rounded text
          type="button"
          onClick={() => fileRef.current?.click()}
          tooltip={attachment ? attachment.name : `Upload gambar (max ${MAX_MB}MB)`}
        />
        <textarea
          rows={1}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tulis pesan..."
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) onSend(e);
          }}
        />
        <Button
          icon="pi pi-send"
          rounded
          severity="success"
          loading={sending}
          type="submit"
          disabled={!body.trim() && !attachment}
        />
      </form>
      {attachment && (
        <div
          style={{
            padding: '6px 16px', fontSize: 12,
            background: 'var(--color-surface-low)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <span><i className="pi pi-image" /> {attachment.name} ({Math.round(attachment.size / 1024)} KB)</span>
          <Button
            icon="pi pi-times" rounded text size="small"
            onClick={() => { setAttachment(null); if (fileRef.current) fileRef.current.value = ''; }}
          />
        </div>
      )}
    </div>
  );
}
