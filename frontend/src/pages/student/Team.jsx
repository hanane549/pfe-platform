import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

export default function Team() {
  const [team, setTeam] = useState(undefined);
  const [themes, setThemes] = useState([]);
  const [period, setPeriod] = useState(null);
  const [emails, setEmails] = useState(['', '']);
  const [choices, setChoices] = useState(['', '', '']);
  const [msg, setMsg] = useState({ type: '', text: '' });

  function load() {
    api.get('/teams/mine/').then((r) => setTeam(r.data)).catch(() => setTeam(null));
    api.get('/themes/published/').then((r) => setThemes(r.data));
    api.get('/assignments/period/current/').then((r) => setPeriod(r.data)).catch(() => {});
    api.get('/assignments/preferences/').then((r) => {
      const c = ['', '', ''];
      r.data.forEach((p) => { c[p.rank - 1] = String(p.theme); });
      setChoices(c);
    }).catch(() => {});
  }
  useEffect(load, []);

  const ok = (text) => setMsg({ type: 'ok', text });
  const fail = (e) => setMsg({ type: 'err', text: e.response?.data?.detail || 'Erreur.' });

  async function invite() {
    try { await api.post('/teams/create/', { emails }); ok('Invitations envoyées.'); load(); }
    catch (e) { fail(e); }
  }
  async function accept() {
    try { await api.post('/teams/accept/'); ok('Participation confirmée.'); load(); }
    catch (e) { fail(e); }
  }
  async function decline() {
    try { await api.post('/teams/decline/'); ok('Équipe dissoute.'); load(); }
    catch (e) { fail(e); }
  }
  async function submit() {
    try {
      await api.post('/assignments/preferences/', { themes: choices.map(Number) });
      ok('Demande soumise.'); load();
    } catch (e) { fail(e); }
  }

  const me = JSON.parse(localStorage.getItem('user') || '{}');
  const myMember = team && team.members.find((m) => m.email === me.email);
  const isLeader = !!(myMember && myMember.is_leader);
  const confirmed = team && team.status === 'confirmed';
  const open = period && period.is_open;
  const chosen = choices.filter(Boolean);
  const duplicate = new Set(chosen).size !== chosen.length;
  const complete = chosen.length === 3 && !duplicate;
  const canSubmit = isLeader && confirmed && open && complete;

  return (
    <Layout title="Mon équipe et mes choix" subtitle="Une équipe compte exactement trois étudiants. Le chef d'équipe invite et classe les thèmes.">
      {msg.text && <div className={msg.type === 'ok' ? 'tag tag-green' : 'error'} style={{ marginBottom: 14 }}>{msg.text}</div>}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div className="card" style={{ flex: '1 1 320px' }}>
          <h3>Membres de l'équipe</h3>
          {team === undefined && <p>...</p>}
          {team === null && (
            <>
              <p style={{ color: 'var(--muted)' }}>
                En invitant deux coéquipiers, vous devenez chef d'équipe. Ils doivent confirmer.
              </p>
              {emails.map((v, i) => (
                <div key={i}>
                  <label className="label">E-mail du coéquipier {i + 1}</label>
                  <input className="input" value={v} placeholder="prenom.nom@univ-boumerdes.dz"
                         onChange={(e) => setEmails(emails.map((x, j) => (j === i ? e.target.value : x)))} />
                </div>
              ))}
              <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={invite}>Envoyer les invitations</button>
            </>
          )}
          {team && team.members.map((m) => (
            <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, background: 'var(--field)', borderRadius: 12, padding: '10px 14px', marginTop: 10, fontSize: 13 }}>
              <span>
                {`${m.first_name} ${m.last_name}`.trim() || m.email}{m.email === me.email ? ' (vous)' : ''}
                {m.is_leader && <span className="tag" style={{ background: '#EEF0FF', color: 'var(--indigo-dark)', marginLeft: 8 }}>Chef d'équipe</span>}
              </span>
              <span className={`tag ${m.accepted ? 'tag-green' : 'tag-amber'}`} style={{ whiteSpace: 'nowrap' }}>
                {m.accepted ? 'Confirmé' : 'En attente'}
              </span>
            </div>
          ))}
          {team && myMember && !myMember.accepted && (
            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={accept}>Confirmer ma participation</button>{' '}
              <button className="btn btn-danger" onClick={decline}>Refuser</button>
            </div>
          )}
          {team && !confirmed && myMember && myMember.accepted && (
            <p style={{ color: 'var(--muted)', marginTop: 14 }}>En attente de la confirmation des autres membres.</p>
          )}
        </div>

        <div className="card" style={{ flex: '1 1 320px' }}>
          <h3>Classement des thèmes</h3>
          <p style={{ color: 'var(--muted)' }}>Trois thèmes différents, du préféré au moins préféré.</p>
          {[0, 1, 2].map((i) => (
            <select key={i} className="input" style={{ marginBottom: 10 }} value={choices[i]} disabled={!isLeader}
                    onChange={(e) => setChoices(choices.map((x, j) => (j === i ? e.target.value : x)))}>
              <option value="">Choix {i + 1} : choisir un thème</option>
              {themes.map((t) => (
                <option key={t.id} value={t.id}
                        disabled={choices.includes(String(t.id)) && choices[i] !== String(t.id)}>{t.title}</option>
              ))}
            </select>
          ))}
          {duplicate && <div className="error">Les trois thèmes doivent être différents.</div>}
          <button className="btn btn-indigo" disabled={!canSubmit} style={{ opacity: canSubmit ? 1 : 0.5 }} onClick={submit}>
            Soumettre la demande
          </button>
          <p style={{ color: 'var(--muted)', marginTop: 10 }}>
            {team && !isLeader ? "Seul le chef d'équipe classe les thèmes."
              : !confirmed ? "La soumission s'active quand les trois membres ont confirmé."
              : !open ? "La période de choix n'est pas ouverte."
              : 'Vous pouvez modifier votre classement tant que la période est ouverte.'}
          </p>
        </div>
      </div>
    </Layout>
  );
}