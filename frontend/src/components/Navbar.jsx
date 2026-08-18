import { Link } from 'react-router-dom';

export default function Navbar() {
    return (
        <nav className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-black/70 border-b border-zinc-800">
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 font-semibold text-white">
                    <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">
                      <img
                          src="https://www.svgrepo.com/show/438670/map-round.svg"
                          alt="OW"
                          className="w-full h-full object-cover rounded-lg" // Optional: Ensures the image fits the span
                      />
                    </span>
                    OnMyWay
                </Link>
                <Link
                    to="/optimize"
                    className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition"
                >
                    Launch App
                </Link>
            </div>
        </nav>
    );
}