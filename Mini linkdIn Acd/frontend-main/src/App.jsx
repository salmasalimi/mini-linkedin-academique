import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Network from './pages/Network';
import Groups from './pages/Groups';
import Messaging from './pages/Messaging';
import Notifications from './pages/Notifications';
import SearchResults from './pages/SearchResults';
import AdminLayout from './admin/components/AdminLayout';
import Dashboard from './admin/pages/Dashboard';
import UserList from './admin/pages/UserList';
import UserDetail from './admin/pages/UserDetail';
import ContentManagement from './admin/pages/ContentManagement';
import Moderation from './admin/pages/Moderation';
import RoleManagement from './admin/pages/RoleManagement';
import Settings from './admin/pages/Settings';
import OffresStages from './admin/pages/OffresStages';
import EnseignantsAdmin from './admin/pages/EnseignantsAdmin';
import Events from './pages/Events';
import Internships from './pages/Internships';
import Saved from './pages/Saved';



import TeacherDashboard from './pages/TeacherDashboard';
import CoursesPage from './pages/CoursesPage.jsx';
import OffresPage from './pages/OffresStage.jsx';
import ProfileEnseignant from "./pages/ProfileEnseignant.jsx";
import AnnoncesPage from './pages/AnnoncesPage.jsx';
import OffresStage from "./pages/OffresStage.jsx";

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    user = null;
  }

  if (!user || (!user.id && !user.idUtilisateur)) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Public Route Guard (prevents logged in users from seeing login/register)
const PublicRoute = ({ children }) => {
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    user = null;
  }

  if (user && (user.id || user.idUtilisateur)) {
    return <Navigate to="/feed" replace />;
  }
  return children;
};

// Protected Admin Route Guard
const AdminProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'ROLE_ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const TeacherProtectedRoute = ({ children }) => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!user || user.role !== 'ENSEIGNANT') {
    return <Navigate to="/login" replace />;
  }

  return children;
};


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/feed" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
        <Route path="/projets" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
        <Route path="/projets/:id" element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
        <Route path="/reseau" element={<ProtectedRoute><Network /></ProtectedRoute>} />
        <Route path="/groupes" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
        <Route path="/groupes/:id" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
        <Route path="/profil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/profil/:id" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/messagerie" element={<ProtectedRoute><Messaging /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/evenements" element={<ProtectedRoute><Events /></ProtectedRoute>} />
        <Route path="/offres-stage" element={<ProtectedRoute><Internships /></ProtectedRoute>} />
        <Route path="/enregistres" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchResults /></ProtectedRoute>} />


        {/* 👇 PROFIL ENSEIGNANT */}
        <Route
          path="/profil-complet/:id"
          element={
            <ProtectedRoute>
              <ProfileEnseignant />
            </ProtectedRoute>
          }
        />

        {/* TEACHER */}
        <Route
          path="/enseignant/dashboard"
          element={<TeacherProtectedRoute><TeacherDashboard /></TeacherProtectedRoute>}
        />



        <Route
          path="/enseignant/etudiants"
          element={<TeacherProtectedRoute><OffresPage /></TeacherProtectedRoute>}
        />

        <Route path="/enseignant/annonces" element={<AnnoncesPage />} />
        <Route path="/enseignant/cours" element={<CoursesPage />} />
        <Route
          path="/enseignant/offres"
          element={

            <OffresStage />

          }
        />
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<UserList />} />
          <Route path="users/:id" element={<UserDetail />} />
          <Route path="enseignants" element={<EnseignantsAdmin />} />
          <Route path="contenus" element={<ContentManagement />} />
          <Route path="moderation" element={<Moderation />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="settings" element={<Settings />} />
          <Route path="offres" element={<OffresStages />} />
        </Route>




      </Routes>
    </Router>
  );
}

export default App;
