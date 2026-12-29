import { useLayoutEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { applyPrefs } from './lib/prefs'
import AppLayout from './components/AppLayout'
import { AuthProvider } from './features/auth/AuthContext'
import Auth from './features/auth/Auth'
import MapPage from './features/map/MapPage'
import NewRequest from './features/requests/NewRequest'
import Requests, { RequestDetail } from './features/requests/Requests'
import Messages, { Chat } from './features/messages/Messages'
import ShareRequest, { SharedRequest } from './features/requests/ShareRequest'
import AdminLayout from './features/admin/AdminLayout'
import Overview from './features/admin/Overview'
import ReviewPage from './features/admin/ReviewPage'
import AccountsPage from './features/admin/AccountsPage'
import FacilitiesPage from './features/admin/FacilitiesPage'
import ReportsPage from './features/admin/ReportsPage'
import DrivesPage from './features/admin/DrivesPage'
import AdminMap from './features/admin/AdminMap'
import AdminProfile from './features/admin/AdminProfile'
import AdminSettings from './features/admin/AdminSettings'
import Drives, { CheckIn } from './features/drives/Drives'
import ForgotPassword, { ResetPassword } from './features/auth/ForgotPassword'
import Landing from './features/landing/Landing'
import Notifications from './features/notifications/Notifications'
import Profile from './features/profile/Profile'
import Home from './features/home/Home'
import Settings from './features/profile/Settings'
import FacilityLayout from './features/facility/FacilityLayout'
import FacilityHome from './features/facility/FacilityHome'
import FacilityRequests from './features/facility/FacilityRequests'
import FacilityRequestDetail from './features/facility/FacilityRequestDetail'
import FacilityDrives from './features/facility/FacilityDrives'
import FacilityProfile from './features/facility/FacilityProfile'
import ProtectedRoute from './routes/ProtectedRoute'

// Applies the display settings again on every page change
function PageTheme() {
  const { pathname } = useLocation()
  useLayoutEffect(applyPrefs, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageTheme />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth />} />
          <Route path="/r/:code" element={<SharedRequest />} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Overview />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="accounts" element={<AccountsPage />} />
            <Route path="facilities" element={<FacilitiesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="drives" element={<DrivesPage />} />
            <Route path="map" element={<AdminMap />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route path="/facility" element={<ProtectedRoute roles={['facility']}><FacilityLayout /></ProtectedRoute>}>
            <Route index element={<FacilityHome />} />
            <Route path="requests" element={<FacilityRequests />} />
            <Route path="requests/:id" element={<FacilityRequestDetail />} />
            <Route path="drives" element={<FacilityDrives />} />
            <Route path="messages" element={<Messages base="/facility/messages" requestPath="/facility/requests" />} />
            <Route path="messages/:id" element={<Chat base="/facility/messages" requestPath="/facility/requests" />} />
            <Route path="profile" element={<FacilityProfile />} />
          </Route>
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/requests/new" element={<NewRequest />} />
            <Route path="/requests/:id" element={<RequestDetail />} />
            <Route path="/drives" element={<Drives />} />
            <Route path="/checkin/:code" element={<CheckIn />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:id" element={<Chat />} />
            <Route path="/requests/:id/share" element={<ShareRequest />} />
            
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}