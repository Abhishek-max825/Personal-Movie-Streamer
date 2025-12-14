import { Navbar } from './Navbar';

interface Props {
    children: React.ReactNode;
}

export const Layout = ({ children }: Props) => {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-blue-500/30">
            <Navbar />
            <main className="relative min-h-screen">
                {children}
            </main>
            <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
                <p>© {new Date().getFullYear()} StreamHub. All rights reserved.</p>
            </footer>
        </div>
    );
};
