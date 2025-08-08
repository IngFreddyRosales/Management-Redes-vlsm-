import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import DeviceDashboard from './pages/DeviceDashboard';
import CreateVlan from './pages/CreateVlan';
import EditVlan from './pages/EditVlan';
import CableDashboard from './pages/CableDashboardd';

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/createVlan" element={<CreateVlan />} />
          <Route path="/devices" element={<DeviceDashboard />} />
          <Route path="/editVlan/:id" element={<EditVlan />} />
          <Route path="/cables" element={<CableDashboard />} /> {}
        </Routes>
      </Router>
    </>
  );
}

export default App;