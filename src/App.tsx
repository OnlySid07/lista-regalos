import { Link, Route, Routes } from 'react-router-dom'
import { ArrowLeftIcon, TreePineIcon } from 'lucide-react'
import { AdminProvider } from '@/components/admin-provider'
import { Button } from '@/components/ui/button'
import { XmasFrame } from '@/components/xmas-frame'
import Home from '@/pages/home'
import MemberList from '@/pages/member-list'

function NotFound() {
  return (
    <div className="xmas-shell flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <XmasFrame />
      <div className="relative z-10 flex max-w-md flex-col items-center gap-4">
        <TreePineIcon className="size-12 text-xmas-cream/75" strokeWidth={1.2} />
        <h1 className="font-script text-[clamp(2.8rem,8vw,4.5rem)] leading-[0.9] text-xmas-cream">
          Esta ventanita no existe
        </h1>
        <p className="text-sm text-xmas-cream/75">
          La página que buscás se mudó, se abrió antes de tiempo o nunca existió.
        </p>
        <Button asChild className="mt-1">
          <Link to="/">
            <ArrowLeftIcon />
            Volver al calendario
          </Link>
        </Button>
      </div>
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
