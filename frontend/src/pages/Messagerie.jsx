import { useEffect, useRef, useState } from 'react';
import api from '../api';
import Layout, { Avatar } from '../components/Layout';

export default function Messagerie() {
  const [convs, setConvs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const fileRef = useRef();
  const endRef = useRef();
  const me = JSON.parse(localStorage.getItem('user') || '{}');
  const isSup = me.role === 'supervisor';

  useEffect(() => {
    api.get('/chat/mine/').then((r) => {
      setConvs(r.data);
      if (r.data[0]) setCurrent(r.data[0]);
    }).catch(() => setError('Impossible de charger les conversations.'));
  }, []);

  function loadMsgs() {
    if (current) {
      api.get(`/chat/${current.id}/messages/`).then((r) => setMsgs(r.data)).catch(() => {});
    }
  }
  useEffect(() => {
    setMsgs([]);
    loadMsgs();
    const id = setInterval(loadMsgs, 5000);
    return () => clearInterval(id);
  }, [current]);
  useEffect(() => {
    const box = endRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [msgs]);

  async function send() {
    const file = fileRef.current.files[0];
    if (!text.trim() && !file) return;
    const fd = new FormData();
    fd.append('content', text);
    if (file) fd.append('file', file);
    try {
      await api.post(`/chat/${current.id}/messages/`, fd);
      setText(''); fileRef.current.value = ''; setFileName(''); setError(''); loadMsgs();
    } catch (e) { setError(e.response?.data?.detail || 'Erreur.'); }
  }

  async function download(m) {
    const r = await api.get(m.file_url.replace('/api', ''), { responseType: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(r.data);
    a.download = m.file_name;
    a.click();
  }

  const participants = (current && current.participants) || [];
  const title = isSup ? 'Messagerie' : (current ? `Équipe ${current.theme}` : 'Messagerie');
  const subtitle = isSup
    ? 'Vos conversations avec les équipes'
    : (current ? `Conversation privée, ${participants.length} participants` : 'Aucune conversation');

  const composer = (
    <div style={{ display: 'flex', gap: 10, marginTop: 14, alignItems: 'center' }}>
      <input className="input" style={{ background: '#fff' }} placeholder="Écrire un message" value={text}
             onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
      <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
             onChange={(e) => setFileName(e.target.files[0]?.name || '')} />
      <button type="button" className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={() => fileRef.current.click()}>
        {fileName ? `📎 ${fileName.length > 16 ? fileName.slice(0, 13) + '...' : fileName}` : 'Joindre PDF ou Word'}
      </button>
      <button className="btn btn-indigo" style={{ boxShadow: '0 6px 16px rgba(99,102,241,.4)' }} onClick={send}>Envoyer</button>
    </div>
  );

  const bubbles = (
    <div style={{ flex: 1, overflowY: 'auto', maxHeight: 440, minHeight: 300, paddingRight: 6 }}>
      {msgs.map((m) => {
        const mine = m.sender_email === me.email;
        return (
          <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
            <div style={{
              maxWidth: '60%', padding: '9px 14px', borderRadius: 12, fontSize: 13,
              background: mine ? 'linear-gradient(135deg,#7C6CF6,#6366F1)' : '#fff',
              color: mine ? '#fff' : 'var(--ink)',
              boxShadow: mine ? '0 6px 18px rgba(236,72,153,.25)' : '0 2px 8px rgba(99,102,241,.08)',
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, opacity: mine ? 0.9 : 1, color: mine ? '#fff' : 'var(--indigo)' }}>
                {mine ? 'Vous' : (m.sender_name || m.sender_email)}
              </div>
              {m.content && <div>{m.content}</div>}
              {m.file_url && (
                <button onClick={() => download(m)} style={{
                  marginTop: 6, border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 12,
                  background: mine ? 'rgba(0,0,0,.25)' : '#D9D9DE', color: mine ? '#fff' : '#333',
                }}>{m.file_name}</button>
              )}
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );

  return (
    <Layout title={title} subtitle={subtitle}>
      {error && !current && <div className="error">{error}</div>}
      {!current && <div className="card">La conversation est créée dès l'affectation du thème.</div>}

      {current && isSup && (
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          <div style={{ width: 230 }}>
            {convs.map((c) => (
              <div key={c.id} onClick={() => setCurrent(c)} style={{
                padding: '10px 14px', borderRadius: 12, cursor: 'pointer', marginBottom: 10, background: '#fff',
                border: c.id === current.id ? '1px solid #818CF8' : '1px solid transparent',
              }}>
                <strong>Équipe {String(c.id).padStart(2, '0')}</strong>
                <div style={{ color: 'var(--muted)', fontSize: 13 }}>{c.theme}</div>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }}>{bubbles}{composer}</div>
        </div>
      )}

      {current && !isSup && (
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>{bubbles}{composer}</div>
          <div style={{ width: 230, borderLeft: '1px solid #E3E5F7', paddingLeft: 20 }}>
            <h3 style={{ fontSize: 14, marginBottom: 12 }}>Participants</h3>
            {participants.map((p, i) => {
              const email = typeof p === 'string' ? p : p.email;
              const name = typeof p === 'string' ? p : (p.name || p.email);
              return (
                <div key={email || i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, fontSize: 13 }}>
                  <Avatar name={name} size={28} /> {name}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Layout>
  );
}