import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage'
import { CatalogPage } from '../features/catalog/CatalogPage'
import { CommunitiesPage } from '../features/community/CommunitiesPage'
import { CommunityPage } from '../features/community/CommunityPage'
import { FeedPage } from '../features/feed/FeedPage'
import { SearchPage } from '../features/feed/SearchPage'
import { RankingsPage } from '../features/rankings/RankingsPage'
import { TwitchCallbackPage } from '../features/twitch/TwitchCallbackPage'
import { ProfilePage } from '../features/profile/ProfilePage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
      <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<FeedPage />} />
        <Route path="/buscar" element={<SearchPage />} />
        <Route path="/catalogo" element={<CatalogPage />} />
        <Route path="/comunidades" element={<CommunitiesPage />} />
        <Route path="/comunidades/:slug" element={<CommunityPage />} />
        <Route path="/rankings" element={<RankingsPage />} />
        <Route path="/twitch/callback" element={<TwitchCallbackPage />} />
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/perfil/:username" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}