import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AbsIndexPanel } from './components/Sidebar'
import { PageHeader } from './components/ui'
import { ChangelogPage } from './pages/ChangelogPage'
import { FilePage } from './pages/Files'
import { Home } from './pages/Home'
import { PaperDetail } from './pages/PaperDetail'
import { PaperListPage } from './pages/PaperList'
import { VenueYear } from './pages/VenueYear'

const YEARS = ['2024', '2025', '2026']

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Order matters on this router: ":year" is declared last so static
            segments (pool, papers, files, ...) always match first. */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="pool" element={<PaperListPage />} />
          <Route path="venue/:slug" element={<PaperListPage />} />
          <Route path="archive/:slug" element={<PaperListPage />} />
          <Route path="paper/:id" element={<PaperDetail />} />
          <Route
            path="papers"
            element={
              <div className="mx-auto max-w-5xl px-5 py-7 md:px-8">
                <PageHeader
                  eyebrow="abs/"
                  title="全部摘要库"
                  meta="仓库 abs/ 下所有中英摘要页；未被任何目录文档收录的论文也可从此处进入。"
                />
                <AbsIndexPanel />
              </div>
            }
          />
          <Route path="changelog" element={<ChangelogPage />} />
          <Route path="files" element={<FilePage />} />
          <Route path="files/:slug" element={<FilePage />} />
          {YEARS.flatMap((y) => [
            <Route key={y} path={y} element={<VenueYear year={y} />} />,
            <Route key={`${y}-slash`} path={`${y}/`} element={<VenueYear year={y} />} />,
          ])}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
