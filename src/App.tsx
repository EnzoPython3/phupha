import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Journal from './pages/Journal'
import Interpret from './pages/Interpret'
import YearRecap from './pages/YearRecap'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Journal />} />
        <Route path="interpret/:id" element={<Interpret />} />
        <Route path="year" element={<YearRecap />} />
      </Route>
    </Routes>
  )
}
