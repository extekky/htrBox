import { Switch, Route, Redirect } from "wouter";

import { useAuthStore } from "@/stores/authStore";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { UsersPage } from "@/pages/UsersPage";
import { ServersPage } from "@/pages/ServersPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { HelpPage } from "@/pages/HelpPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { ManualPage } from "@/pages/ManualPage";
import { ChekavoPage } from "@/pages/ChekavoPage";
import { AboutPage } from "@/pages/AboutPage";
import { OfferPage } from "@/pages/LegalPages/OfferPage";
import { PrivacyPage } from "@/pages/LegalPages/PrivacyPage";
import { useHistoryState } from "wouter/use-browser-location";
import { ServicePage } from "@/pages/LegalPages/ServicePage";
import { NotFoundPage } from "@/pages/NotFoundPage";

function DocumentRedirect({ to }: { to: string }) {
  const state = useHistoryState();
  return <Redirect to={to} replace state={state} />;
}

// -------------------------------------------------------------
// Тип пропса — общий для всех гардов
// -------------------------------------------------------------

interface RouteGuardProps {
  component: React.ComponentType;
}

// -------------------------------------------------------------
// AdminRoute — только для пользователей с ролью «admin»
// Незалогиненных -> /login, обычных пользователей -> /profile
// -------------------------------------------------------------

function AdminRoute({ component: Component }: RouteGuardProps) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token || !user) return <Redirect to="/login" />;
  if (!user.allowed || user.role !== "admin") return <Redirect to="/profile" />;

  return <Component />;
}

// -------------------------------------------------------------
// PrivateRoute — любой авторизованный пользователь
// Незалогиненных -> /login
// -------------------------------------------------------------

function PrivateRoute({ component: Component }: RouteGuardProps) {
  const token = useAuthStore((s) => s.token);

  if (!token) return <Redirect to="/login" />;

  return <Component />;
}

// -------------------------------------------------------------
// UserOnlyRoute — только для обычных пользователей
// Незалогиненных -> /login, администраторов -> /admin
// -------------------------------------------------------------

function UserOnlyRoute({ component: Component }: RouteGuardProps) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token || !user) return <Redirect to="/login" />;
  if (user.allowed && user.role === "admin") return <Redirect to="/admin" />;

  return <Component />;
}

// -------------------------------------------------------------
// PublicOnlyRoute — только для незалогиненных (/login, /register)
// Авторизованных редиректит по роли:
//   admin       -> /admin
//   обычный     -> /profile
// -------------------------------------------------------------

function PublicOnlyRoute({ component: Component }: RouteGuardProps) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (token && user) {
    const redirectTo = user.allowed && user.role === "admin" ? "/admin" : "/profile";
    return <Redirect to={redirectTo} />;
  }

  return <Component />;
}

// -------------------------------------------------------------
// Корневой роутер приложения
// -------------------------------------------------------------

export function AppRouter({ location }: { location: string }) {
  const user = useAuthStore((s) => s.user);

  return (
    <Switch location={location}>
      {/* -- Публичные маршруты (только для незалогиненных) -- */}
      <Route path="/login">
        <PublicOnlyRoute component={LoginPage} />
      </Route>
      <Route path="/register">
        <PublicOnlyRoute component={RegisterPage} />
      </Route>

      <Route path="/documents">
        <DocumentRedirect to="/service" />
      </Route>
      <Route path="/privacy" component={PrivacyPage} />
      <Route path="/service" component={ServicePage} />
      <Route path="/refund">
        <DocumentRedirect to="/offer#refund" />
      </Route>
      <Route path="/offer" component={OfferPage} />

      {/* -- Только для администраторов ----------------------- */}
      <Route path="/admin">
        <AdminRoute component={AdminDashboardPage} />
      </Route>
      <Route path="/users">
        <AdminRoute component={UsersPage} />
      </Route>
      <Route path="/servers">
        <AdminRoute component={ServersPage} />
      </Route>

      {/* -- Приватные маршруты (любой авторизованный) ------- */}
      <Route path="/profile">
        <UserOnlyRoute component={ProfilePage} />
      </Route>
      <Route path="/help">
        <UserOnlyRoute component={HelpPage} />
      </Route>
      <Route path="/settings">
        {user && !user.allowed ? <Redirect to="/profile" /> : <PrivateRoute component={SettingsPage} />}
      </Route>
      <Route path="/about">
        <PrivateRoute component={AboutPage} />
      </Route>
      <Route path="/manual">
        <UserOnlyRoute component={ManualPage} />
      </Route>
      <Route path="/chekavo">
        <UserOnlyRoute component={ChekavoPage} />
      </Route>

      {/* -- Корень: редирект по статусу авторизации и роли -- */}
      <Route path="/">
        {user ? (
          user.allowed && user.role === "admin" ? (
            <Redirect to="/admin" />
          ) : (
            <Redirect to="/profile" />
          )
        ) : (
          <Redirect to="/login" />
        )}
      </Route>

      {/* -- 404 - страница не найдена -- */}
      <Route component={NotFoundPage} />
    </Switch>
  );
}
