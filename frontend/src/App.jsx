import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, HOME, useAuth } from './auth';
import Login from './pages/Login';
import Themes from './pages/student/Themes';
import ThemeDetail from './pages/student/ThemeDetail';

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

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/etudiant/themes" element={<Protected role="student"><Themes /></Protected>} />
          <Route path="/etudiant/themes/:id" element={<Protected role="student"><ThemeDetail /></Protected>} />
          <Route path="/etudiant/*" element={<Protected role="student"><Placeholder title="Espace étudiant" /></Protected>} />
          <Route path="/encadrant/*" element={<Protected role="supervisor"><Placeholder title="Espace encadrant" /></Protected>} />
          <Route path="/admin/*" element={<Protected role="admin"><Placeholder title="Espace administration" /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}