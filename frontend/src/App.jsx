import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, HOME, useAuth } from './auth';
import Login from './pages/Login';
import Themes from './pages/student/Themes';
import ThemeDetail from './pages/student/ThemeDetail';
import Team from './pages/student/Team';
import Suivi from './pages/student/Suivi';
import Annonces from './pages/student/Annonces';
import Messagerie from './pages/Messagerie';
import Affectations from './pages/supervisor/Affectations';
import MesThemes from './pages/supervisor/MesThemes';
import MesEquipes from './pages/supervisor/MesEquipes';

const P = ({ children }) => <Protected role="supervisor">{children}</Protected>;

function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

function Placeholder({ title }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ padding: 40 }}>
      <h1>{title}</h1>
      <p>Connecté : {user.email} ({user.role})</p>
      <button className="btn btn-secondary" onClick={logout}>Se déconnecter</button>
    </div>
  );
}

const S = ({ children }) => <Protected role="student">{children}</Protected>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/etudiant/themes" element={<S><Themes /></S>} />
          <Route path="/etudiant/themes/:id" element={<S><ThemeDetail /></S>} />
          <Route path="/etudiant/equipe" element={<S><Team /></S>} />
          <Route path="/etudiant/*" element={<S><Placeholder title="Espace étudiant" /></S>} />
          <Route path="/encadrant/affectations" element={<P><Affectations /></P>} />
          <Route path="/encadrant/themes" element={<P><MesThemes /></P>} />
          <Route path="/encadrant/equipes" element={<P><MesEquipes /></P>} />
          <Route path="/encadrant/messagerie" element={<P><Messagerie /></P>} />
          <Route path="/encadrant/*" element={<Protected role="supervisor"><Placeholder title="Espace encadrant" /></Protected>} />
          <Route path="/admin/*" element={<Protected role="admin"><Placeholder title="Espace administration" /></Protected>} />
          <Route path="/etudiant/suivi" element={<S><Suivi /></S>} />
          <Route path="/etudiant/messagerie" element={<S><Messagerie /></S>} />
          <Route path="/etudiant/annonces" element={<S><Annonces /></S>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}