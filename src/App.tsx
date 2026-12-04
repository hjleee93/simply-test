import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminGuard from './components/AdminGuard'
import ErrorBoundary from './components/ErrorBoundary'
import { RoutePageMeta } from './components/PageMeta'
import ScrollToTop from './components/ScrollToTop'
import AdminHome from './pages/admin/AdminHome'
import AdminLogin from './pages/admin/AdminLogin'
import AdminTestEdit from './pages/admin/AdminTestEdit'
import Main from './pages/Main'
import NotFound from './pages/NotFound'
import { AboutPage, PrivacyPage, TermsPage } from './pages/StaticPages'
import Result from './pages/Result'
import Test from './pages/Test'
import TestDetail from './pages/TestDetail'
import TestList from './pages/TestList'

const AdminSajuEdit = lazy(() => import('./pages/admin/AdminSajuEdit'))
const AdminSajuPreview = lazy(() => import('./pages/admin/AdminSajuPreview'))

export default function App() {
  return (
    <BrowserRouter>
      <RoutePageMeta />
      <ScrollToTop />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Main />} />
          <Route path="/tests" element={<TestList />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/tests/:slug" element={<TestDetail />} />
          <Route path="/tests/:slug/play" element={<Test />} />
          <Route path="/tests/:slug/result" element={<Result />} />
          <Route path="/test/:slug" element={<Navigate to="/tests" replace />} />
          <Route path="/result/:slug" element={<Navigate to="/tests" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminGuard>
                {() => <AdminHome />}
              </AdminGuard>
            }
          />
          <Route
            path="/admin/tests/:id"
            element={
              <AdminGuard>
                {() => <AdminTestEdit />}
              </AdminGuard>
            }
          />
          <Route path="/admin/saju/:id" element={
            <AdminGuard>{() => <Suspense fallback={<p className="p-8">불러오는 중…</p>}><AdminSajuEdit /></Suspense>}</AdminGuard>
          } />
          <Route path="/admin/saju/:id/preview" element={
            <AdminGuard>{() => <Suspense fallback={<p className="p-8">불러오는 중…</p>}><AdminSajuPreview /></Suspense>}</AdminGuard>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
