import * as React from 'react';
import { ReactElement } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/Layout';
import { ThemeProvider } from './components/ThemeContext';
import HomePage from './components/pages/HomePage';
import SpecialtiesPage from './components/pages/SpecialtiesPage';
import SpecialtyDetailPage from './components/pages/SpecialtyDetailPage';
import InnovationsPage from './components/pages/InnovationsPage';
import TeamPage from './components/pages/TeamPage';
import BlogPage from './components/pages/BlogPage';
import BlogDetailPage from './components/pages/BlogDetailPage';
import ContactPage from './components/pages/ContactPage';
import FaqPage from './components/pages/FaqPage';
import LegalPage from './components/pages/LegalPage';
import AppointmentManager from './components/admin/AppointmentManager';
import PostManager from './components/admin/PostManager';
import ScheduleManager from './components/admin/ScheduleManager';
import TechniqueManager from './components/admin/TechniqueManager';
import ApiAuthorizationRoutes from './components/api-authorization/ApiAuthorizationRoutes';
import ApplicationPaths, {
  LoginActions,
  LogoutActions,
} from './components/api-authorization/ApiAuthorizationConstants';
import AuthorizeRoute from './components/api-authorization/AuthorizeRoute';
import SettingsContext, { Settings } from './SettingsContext';
import './App.scss';
import './custom.scss';
import Login from './components/api-authorization/Login';
import Logout from './components/api-authorization/Logout';

function loginAction(name: string): ReactElement {
  return <Login action={name} />;
}

function logoutAction(name: string): ReactElement {
  return <Logout action={name} />;
}

function App(): ReactElement {
  const [context, setContext] = React.useState<Settings>({
    telephone: 'cargando...',
    address: 'cargando...',
    contactEmail: 'cargando...',
    baseHref: process.env.NODE_ENV === 'development' ? '' : 'ucemeapi/',
  });

  const defaults = React.useMemo<Settings>(
    () => ({
      telephone: 'cargando...',
      address: 'cargando...',
      contactEmail: 'cargando...',
      baseHref: process.env.NODE_ENV === 'development' ? '' : 'ucemeapi/',
    }),
    []
  );

  React.useEffect(() => {
    fetch(`${defaults.baseHref}api/settings/getsettings`, {
      headers: {},
    })
      .then((response: Response) => response.json())
      .then(async (data: Settings) => {
        const newSettings = data;
        if (newSettings) {
          newSettings.baseHref = defaults.baseHref;
        }

        setContext(newSettings);
      });
  }, [defaults.baseHref]);

  return (
    <SettingsContext.Provider value={context}>
      <ThemeProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/condiciones" element={<LegalPage />} />
            <Route path="/especialidades" element={<SpecialtiesPage />} />
            <Route
              path="/especialidades/:slug"
              element={<SpecialtyDetailPage />}
            />
            <Route
              path="/especialidad/:esp"
              element={<SpecialtyDetailPage />}
            />
            <Route path="/quienessomos" element={<TeamPage />} />
            <Route path="/nuestro-equipo" element={<TeamPage />} />
            <Route path="/innovaciones" element={<InnovationsPage />} />
            <Route
              path="/innovaciones-tecnicas"
              element={<InnovationsPage />}
            />
            <Route path="/tecnica/:tec" element={<InnovationsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/post/:slug" element={<BlogDetailPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/preguntas-frecuentes" element={<FaqPage />} />
            <Route path="/contacto" element={<ContactPage />} />
            <Route
              path="/appointmentmanager"
              element={<AuthorizeRoute element={<AppointmentManager />} />}
            />
            <Route
              path="/postmanager"
              element={<AuthorizeRoute element={<PostManager />} />}
            />
            <Route
              path="/schedulemanager"
              element={<AuthorizeRoute element={<ScheduleManager />} />}
            />
            <Route
              path="/techniquemanager"
              element={<AuthorizeRoute element={<TechniqueManager />} />}
            />
            <Route
              path={ApplicationPaths.ApiAuthorizationPrefix}
              element={loginAction(LoginActions.Login)}
            />
            <Route
              path={ApplicationPaths.Login}
              element={loginAction(LoginActions.Login)}
            />
            <Route
              path={ApplicationPaths.LoginFailed}
              element={loginAction(LoginActions.LoginFailed)}
            />
            <Route
              path={ApplicationPaths.LoginCallback}
              element={loginAction(LoginActions.LoginCallback)}
            />
            <Route
              path={ApplicationPaths.Profile}
              element={loginAction(LoginActions.Profile)}
            />
            <Route
              path={ApplicationPaths.Register}
              element={loginAction(LoginActions.Register)}
            />
            <Route
              path={ApplicationPaths.LogOut}
              element={logoutAction(LogoutActions.Logout)}
            />
            <Route
              path={ApplicationPaths.LogOutCallback}
              element={logoutAction(LogoutActions.LogoutCallback)}
            />
            <Route
              path={ApplicationPaths.LoggedOut}
              element={logoutAction(LogoutActions.LoggedOut)}
            />
            <Route path="/adminlogin" element={<ApiAuthorizationRoutes />} />
          </Routes>
          <div />
        </Layout>
      </ThemeProvider>
    </SettingsContext.Provider>
  );
}

export default App;
