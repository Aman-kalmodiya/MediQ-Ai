import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Emergency from './pages/Emergency.jsx';
import Triage from './pages/Triage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Doctors from './pages/Doctors.jsx';
import BookingSuccess from './pages/BookingSuccess.jsx';
import Token from './pages/Token.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DoctorDashboard from './pages/doctor/DoctorDashboard.jsx';
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/emergency" element={<Emergency />} />
      <Route path="/triage" element={<Triage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/booking-success" element={<BookingSuccess />} />
      <Route path="/token/:id" element={<Token />} />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute role="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}