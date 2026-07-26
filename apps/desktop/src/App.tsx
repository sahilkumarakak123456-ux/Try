
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

const Login = () => <div className="p-8"><h1 className="text-2xl font-bold">Login</h1></div>;
const Register = () => <div className="p-8"><h1 className="text-2xl font-bold">Register</h1></div>;
import { EditorWorkspace } from './components/EditorWorkspace';

const Dashboard = () => <div className="p-8"><h1 className="text-2xl font-bold">Dashboard</h1></div>;

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/editor" element={<EditorWorkspace />} />
          <Route path="/" element={<Navigate to="/editor" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
