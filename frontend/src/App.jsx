import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import OptimizerPage from './pages/OptimizerPage.jsx';

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/optimize" element={<OptimizerPage />} />
        </Routes>
    );
}