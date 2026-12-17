import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from './components/AppShell'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/me/*" element={<AppShell />} />
        <Route path="/family/:memberId/*" element={<AppShell />} />
        {/* ponytail: always the demo user; redirect to the signed-in user once auth exists */}
        <Route path="*" element={<Navigate to="/me/overview" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
