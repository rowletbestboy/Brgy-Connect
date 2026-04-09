import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppProvider } from './context/AppContext'
import Layout from './components/Layout'
import RequireOfficial from './components/RequireOfficial'
import Home from './pages/Home'
import LiveMap from './pages/LiveMap'
import Reports from './pages/Reports'
import Dashboard from './pages/Dashboard'
import Permits from './pages/Permits'
import Assistant from './pages/Assistant'
import Login from './pages/Login'

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/map" element={<LiveMap />} />
              <Route path="/reports" element={<Reports />} />
              <Route
                path="/dashboard"
                element={
                  <RequireOfficial>
                    <Dashboard />
                  </RequireOfficial>
                }
              />
              <Route path="/permits" element={<Permits />} />
              <Route path="/assistant" element={<Assistant />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  )
}
