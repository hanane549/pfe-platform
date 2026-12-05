import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, HOME, useAuth } from './auth';
import Login from './pages/Login';
import Themes from './pages/student/Themes';
import ThemeDetail from './pages/student/ThemeDetail';
import Team from './pages/student/Team';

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
          <Route path="/encadrant/*" element={<Protected role="supervisor"><Placeholder title="Espace encadrant" /></Protected>} />
          <Route path="/admin/*" element={<Protected role="admin"><Placeholder title="Espace administration" /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}