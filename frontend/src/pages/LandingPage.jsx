import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const features = [
    { title: 'Real road routing', desc: 'Every distance and duration comes from actual drive times via OSRM — not straight-line guesses.' },
    { title: 'Constraint-based solving', desc: 'Google OR-Tools finds the optimal visiting order, respecting per-stop delivery time windows.' },
    { title: 'Service time aware', desc: 'Accounts for time spent at each stop, not just time on the road, for realistic arrival estimates.' },
    { title: 'Interactive planning', desc: 'Drop pins or search addresses, drag to adjust, and re-optimize instantly.' },
];

const steps = [
    { title: 'Add your stops', desc: 'Click the map or search an address for your depot and each delivery point.' },
    { title: 'Set constraints', desc: 'Optionally add a delivery time window and service time per stop.' },
    { title: 'Optimize', desc: 'OR-Tools solves for the fastest visiting order using real road-network data.' },
    { title: 'Review the route', desc: 'See the road-following path, arrival times, and total distance at a glance.' },
];

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-black landing-zoom">
            <Navbar />

            <section className="pt-36 pb-24 px-6 max-w-5xl mx-auto text-center">
        <span className="inline-block text-xs font-semibold tracking-wide text-brand-500 bg-brand-500/10 rounded-full px-3 py-1 mb-6">
          Vehicle Routing, Solved
        </span>
                <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-6">
                    The fastest route through <br className="hidden sm:block" />
                    every stop on your list.
                </h1>
                <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-10">
                    OnMyWay solves single-driver route optimization the way no other delivery
                    networks do — combining a constraint solver with real road-network
                    data, so the order you get is the one you'd actually drive.
                </p>
                <Link
                    to="/optimize"
                    className="inline-block rounded-xl bg-brand-600 text-white font-semibold px-8 py-3.5 hover:bg-brand-700 transition shadow-lg shadow-brand-600/20"
                >
                    Plan a Route
                </Link>
            </section>

            <section className="px-6 max-w-5xl mx-auto pb-24">
                <div className="grid sm:grid-cols-2 gap-6">
                    {features.map((f) => (
                        <div key={f.title} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
                            <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="px-6 max-w-5xl mx-auto pb-28">
                <h2 className="text-2xl font-semibold text-white text-center mb-12">How it works</h2>
                <div className="grid sm:grid-cols-4 gap-8">
                    {steps.map((s, i) => (
                        <div key={s.title} className="text-center">
                            <div className="w-10 h-10 mx-auto mb-4 rounded-full bg-white text-black flex items-center justify-center text-sm font-semibold">
                                {i + 1}
                            </div>
                            <h4 className="font-medium text-white mb-1">{s.title}</h4>
                            <p className="text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="border-t border-zinc-800 py-8 text-center text-[0.625rem] text-zinc-500">
                Built with Quarkus, Google OR-Tools, OSRM, and React.<br/>
                Build by Yash Negi @AllRightsReserved.
            </footer>
        </div>
    );
}