// import logo from './logo.svg';
// import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitGrievance from './pages/SubmitGrievance';

// ProtectedRoute component
function ProtectedRoute({ element, allowedRoles }) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    return <Navigate to="/" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not allowed, redirect to dashboard (admin can access user pages)
    if (user.role === 'admin' || user.role === 'dean') {
      return <Dashboard />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return element;
}

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Dashboard: all authenticated users */}
        <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} allowedRoles={["admin","dean","hod","student","faculty","staff"]} />} />
        {/* SubmitGrievance: only non-admins */}
        <Route path="/submit" element={<ProtectedRoute element={<SubmitGrievance />} allowedRoles={["student","faculty","staff","hod"]} />} />
        {/* Example: add more admin-only routes here if needed */}
      </Routes>
    </Router>
  );
}

export default App;
