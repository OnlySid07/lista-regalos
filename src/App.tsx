import { Link, Route, Routes } from 'react-router-dom'
import { AdminProvider } from '@/components/admin-provider'
import Home from '@/pages/home'
import MemberList from '@/pages/member-list'

function NotFound() {
  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-lg font-medium">Pagina no encontrada</p>
      <Link to="/" className="text-sm underline underline-offset-4">
        Volver al inicio
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <AdminProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lista/:slug" element={<MemberList />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AdminProvider>
  )
}
