import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SeniorPage from "./pages/SeniorPage";
import CaregiverPage from "./pages/CaregiverPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/Senior" element={<SeniorPage />} />
      <Route path="/Caregiver" element={<CaregiverPage />} />
      <Route path="/Admin" element={<AdminPage />} />
    </Routes>
  );
}

export default App;