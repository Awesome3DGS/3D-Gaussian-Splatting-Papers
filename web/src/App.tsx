import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AbsIndexPanel, Layout } from './components/Layout'
import { ChangelogPage } from './pages/ChangelogPage'
import { FilePage } from './pages/Files'
import { Home } from './pages/Home'
import { PaperDetail } from './pages/PaperDetail'
import { PaperListPage } from './pages/PaperList'
import { VenueYear } from './pages/VenueYear'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="pool" element={<PaperListPage />} />
          <Route path="venue/:slug" element={<PaperListPage />} />
          <Route path="archive/:slug" element={<PaperListPage />} />
          <Route path=":year" element={<VenueYear />} />
          <Route path="paper/:id" element={<PaperDetail />} />
          <Route
            path="papers"
            element={
              <div className="mx-auto max-w-5xl px-6 py-8">
                <h1 className="mb-1 text-xl font-semibold text-zinc-900">全部摘要库</h1>
                <p className="mb-4 text-sm text-zinc-500">abs/ 下所有中英摘要页，不在任何目录文档中的论文也可从此处进入。</p>
                <AbsIndexPanel />
              </div>
            }
          />
          <Route path="changelog" element={<ChangelogPage />} />
          <Route path="files" element={<FilePage />} />
          <Route path="files/:slug" element={<FilePage />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
