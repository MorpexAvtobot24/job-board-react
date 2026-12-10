import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import { Loader } from './shared/ui/Loader'

const JobsPage = lazy(() => import('./pages/JobsPage').then((module) => ({ default: module.JobsPage })))
const JobDetailsPage = lazy(() => import('./pages/JobDetailsPage').then((module) => ({ default: module.JobDetailsPage })))
const SavedJobsPage = lazy(() => import('./pages/SavedJobsPage').then((module) => ({ default: module.SavedJobsPage })))
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage').then((module) => ({ default: module.ApplicationsPage })))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader label="Завантаження сторінки..." />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Navigate to="/jobs" replace />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="jobs/:jobId" element={<JobDetailsPage />} />
            <Route path="saved" element={<SavedJobsPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
