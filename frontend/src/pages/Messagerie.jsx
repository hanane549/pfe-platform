import { useEffect, useRef, useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

export default function Messagerie() {
  const [convs, setConvs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const fileRef = useRef();
  const endRef = useRef();
  const me = JSON.parse(localStorage.getItem('user'));
  
  useEffect(() => {
    api.get('/chat/mine/').then((r) => { setConvs(r.data); if (r.data[0]) setCurrent(r.data[0]); });
  }, []);

  function loadMsgs() {
    if (current) api.get(`/chat/${current.id}/messages/`).then((r) => setMsgs(r.data));
  }
  useEffect(() => {
    loadMsgs();
    const id = setInterval(loadMsgs, 5000);
    return () => clearInterval(id);
  }, [current]);
  useEffect(() => { endRef.current?.scrollIntoView(); }, [msgs]);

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

  return (
    <Layout title="Messagerie"
            subtitle={current ? `${current.theme} · ${current.participants.length} participants` : 'Aucune conversation'}>
      {!current && <div className="card">La conversation est créée dès l'affectation du thème.</div>}
      {current && (
        <div style={{ display: 'flex', gap: 20 }}>
          {convs.length > 1 && (
            <div className="card" style={{ width: 220 }}>
              {convs.map((c) => (
                <div key={c.id} onClick={() => setCurrent(c)} style={{ padding: 10, borderRadius: 10, cursor: 'pointer', background: c.id === current.id ? 'var(--field)' : 'transparent', marginBottom: 6 }}>
                  <strong>Conversation {c.id}</strong><div style={{ color: 'var(--muted)' }}>{c.theme}</div>
                </div>
              ))}
            </div>
          )}
          <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 420 }}>
            <div style={{ flex: 1, overflowY: 'auto', maxHeight: 400 }}>
              {msgs.map((m) => {
                const mine = m.sender_email === me.email;
                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
                    <div style={{ maxWidth: '65%', padding: '10px 14px', borderRadius: 14, background: mine ? 'var(--indigo)' : 'var(--field)', color: mine ? '#fff' : 'var(--ink)' }}>
                      <small style={{ opacity: 0.8 }}>{mine ? 'Vous' : m.sender_email}</small>
                      <div>{m.content}</div>
                      {m.file_url && <button className="btn btn-secondary" style={{ padding: '3px 10px', marginTop: 6 }} onClick={() => download(m)}>{m.file_name}</button>}
                    </div>
                  </div>
                );
              })}
            <div ref={endRef} />
            </div>
            {error && <div className="error">{error}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <input className="input" placeholder="Écrire un message" value={text}
                     onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
                onChange={(e) => setFileName(e.target.files[0]?.name || '')} />
              <button type="button" className="btn btn-secondary" onClick={() => fileRef.current.click()}>
                 {fileName ? `📎 ${fileName.length > 18 ? fileName.slice(0, 15) + '...' : fileName}` : 'Joindre PDF ou Word'}
              </button>
              <button className="btn btn-indigo" onClick={send}>Envoyer</button>
            </div>
          </div>
          <div className="card" style={{ width: 210 }}>
            <h3>Participants</h3>
            {current.participants.map((p) => <div key={p} style={{ marginTop: 10 }}>{p}</div>)}
          </div>
        </div>
      )}
    </Layout>
  );
}