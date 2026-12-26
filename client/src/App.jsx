import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Emergency from './pages/Emergency.jsx';
import Triage from './pages/Triage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/emergency" element={<Emergency />} />
      <Route path="/triage" element={<Triage />} />
    </Routes>
  );
}