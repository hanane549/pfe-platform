import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, HOME, useAuth } from './auth';
import Login from './pages/Login';
import Messagerie from './pages/Messagerie';
import Themes from './pages/student/Themes';
import ThemeDetail from './pages/student/ThemeDetail';
import Team from './pages/student/Team';
import Suivi from './pages/student/Suivi';
import Annonces from './pages/student/Annonces';
import Affectations from './pages/supervisor/Affectations';
import MesThemes from './pages/supervisor/MesThemes';
import MesEquipes from './pages/supervisor/MesEquipes';
import Tableau from './pages/admin/Tableau';
import Comptes from './pages/admin/Comptes';
import ThemesAdmin from './pages/admin/ThemesAdmin';
import Periode from './pages/admin/Periode';
import Resultats from './pages/admin/Resultats';
import AnnoncesAdmin from './pages/admin/AnnoncesAdmin';

function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

const S = ({ children }) => <Protected role="student">{children}</Protected>;
const P = ({ children }) => <Protected role="supervisor">{children}</Protected>;
const A = ({ children }) => <Protected role="admin">{children}</Protected>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route path="/etudiant/themes" element={<S><Themes /></S>} />
          <Route path="/etudiant/themes/:id" element={<S><ThemeDetail /></S>} />
          <Route path="/etudiant/equipe" element={<S><Team /></S>} />
          <Route path="/etudiant/suivi" element={<S><Suivi /></S>} />
          <Route path="/etudiant/messagerie" element={<S><Messagerie /></S>} />
          <Route path="/etudiant/annonces" element={<S><Annonces /></S>} />
          <Route path="/etudiant/*" element={<Navigate to="/etudiant/themes" replace />} />

          <Route path="/encadrant/affectations" element={<P><Affectations /></P>} />
          <Route path="/encadrant/themes" element={<P><MesThemes /></P>} />
          <Route path="/encadrant/equipes" element={<P><MesEquipes /></P>} />
          <Route path="/encadrant/messagerie" element={<P><Messagerie /></P>} />
          <Route path="/encadrant/annonces" element={<P><Annonces /></P>} />
          <Route path="/encadrant/*" element={<Navigate to="/encadrant/affectations" replace />} />

          <Route path="/admin/tableau" element={<A><Tableau /></A>} />
          <Route path="/admin/comptes" element={<A><Comptes /></A>} />
          <Route path="/admin/themes" element={<A><ThemesAdmin /></A>} />
          <Route path="/admin/periode" element={<A><Periode /></A>} />
          <Route path="/admin/affectations" element={<A><Resultats /></A>} />
          <Route path="/admin/annonces" element={<A><AnnoncesAdmin /></A>} />
          <Route path="/admin/*" element={<Navigate to="/admin/tableau" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}