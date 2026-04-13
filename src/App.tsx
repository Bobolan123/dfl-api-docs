import React from 'react'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { ContentRouter } from './features/ContentRouter'
import { useUrlSync } from './hooks/useUrlSync'

const App: React.FC = () => {
  useUrlSync()
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Fixed sidebar */}
      <Sidebar />

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <div className="flex-1 overflow-y-auto">
          <ContentRouter />
        </div>
      </div>
    </div>
  )
}

export default App
