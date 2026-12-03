import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateBot from './pages/CreateBot.jsx';
import BotDetail from './pages/BotDetail.jsx';
import ExternalBots from './pages/ExternalBots.jsx';
import ExternalDetail from './pages/ExternalDetail.jsx';
import Monitor from './pages/Monitor.jsx';
import Settings from './pages/Settings.jsx';
import About from './pages/About.jsx';
import Support from './pages/Support.jsx';
import { Empty } from './components/ui.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="bots/new" element={<CreateBot />} />
        <Route path="bots/:id" element={<BotDetail />} />
        <Route path="external" element={<ExternalBots />} />
        <Route path="external/:id" element={<ExternalDetail />} />
        <Route path="monitor" element={<Monitor />} />
        <Route path="settings" element={<Settings />} />
        <Route path="about" element={<About />} />
        <Route path="support" element={<Support />} />
        <Route path="*" element={<Empty title="Halaman tidak ditemukan" text="Periksa alamat atau kembali ke Dashboard." />} />
      </Route>
    </Routes>
  );
}
