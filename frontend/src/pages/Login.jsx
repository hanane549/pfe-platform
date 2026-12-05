import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { HOME, useAuth } from '../auth';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={HOME[user.role]} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const u = await login(email, password);
      navigate(HOME[u.role]);
    } catch {
      setError('E-mail ou mot de passe incorrect.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div style={{ flex: 1, background: 'linear-gradient(160deg,#1B2056,#12172B 60%,#2B1238)', color: '#fff', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <h3>Université de Boumerdès</h3>
          <small>Plateforme PFE</small>
        </div>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display', fontWeight: 700, fontSize: 38 }}>
            Votre projet de fin d'études, de l'idée à l'encadrement.
          </h1>
          <p style={{ opacity: 0.8 }}>Thèmes, équipes, affectations et messagerie réunis dans un espace unique, réservé à la communauté universitaire.</p>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
        <form onSubmit={submit} style={{ width: 380 }}>
          <h2 style={{ fontSize: 26 }}>Se connecter</h2>
          <p style={{ color: 'var(--muted)' }}>Accédez à votre espace avec votre compte universitaire.</p>
          <label className="label">E-mail universitaire</label>
          <input className="input" type="email" required value={email}
                 onChange={(e) => setEmail(e.target.value)} placeholder="prenom.nom@univ-boumerdes.dz" />
          <label className="label">Mot de passe</label>
          <input className="input" type="password" required value={password}
                 onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" />
          {error && <div className="error">{error}</div>}
          <button className="btn btn-indigo" style={{ width: '100%', marginTop: 20 }} disabled={busy}>
            {busy ? '...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}