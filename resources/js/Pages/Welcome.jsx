import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Welcome({ auth, canLogin, activeSurveys, stats }) {
    const [scrolled, setScrolled] = useState(false);

    // Efek untuk mengubah tampilan navbar saat scroll
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
            <Head title="Portal Survei Perpustakaan Digital" />

            {/* Navbar Modern */}
            <nav className={`fixed w-full z-50 transition-all duration-300 ${
                scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-5'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 bg-indigo-600 rounded-lg group-hover:rotate-12 transition-transform">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                            </div>
                            <span className={`font-black text-2xl tracking-tighter ${scrolled ? 'text-slate-800' : 'text-white'}`}>DigiLibrary<span className="text-indigo-500">.</span></span>
                        </div>
                        <div className="flex items-center gap-6">
                            <a href="#survei" className={`hidden md:block font-medium hover:text-indigo-500 transition ${scrolled ? 'text-slate-600' : 'text-white/90'}`}>Daftar Survei</a>
                            {auth.user ? (
                                <Link href={route('admin.surveys.index')} className="px-5 py-2 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition">
                                    Dashboard
                                </Link>
                            ) : (
                                <Link href={route('login')} className={`px-5 py-2 rounded-full font-bold transition ${scrolled ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}>
                                    Admin Login
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section with Mesh Gradient */}
            <div className="relative bg-indigo-600 pt-32 pb-20 overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 -left-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                    <div className="absolute top-0 -right-10 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.1] tracking-tight">
                        Suara Anda <br/> <span className="text-indigo-200">Masa Depan Kami.</span>
                    </h1>
                    <p className="mt-8 max-w-2xl mx-auto text-lg md:text-xl text-indigo-100/90 leading-relaxed">
                        Kami percaya setiap masukan adalah langkah menuju kesempurnaan. Bantu kami menciptakan ekosistem literasi yang lebih baik melalui survei digital.
                    </p>
                    <div className="mt-10 flex flex-wrap justify-center gap-4">
                        <a href="#survei" className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black shadow-2xl hover:scale-105 transition-transform active:scale-95">
                            Lihat Survei Aktif
                        </a>
                    </div>
                </div>
            </div>

            {/* Stats Cards (Floating Effect) */}
            <div className="max-w-5xl mx-auto px-4 -mt-12 relative z-10">
                <div className="bg-white/70 backdrop-blur-xl border border-white rounded-3xl shadow-2xl grid grid-cols-2 divide-x divide-slate-200 p-2">
                    <div className="py-8 text-center">
                        <span className="block text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mb-1">Survei Berjalan</span>
                        <span className="text-4xl font-black text-indigo-600 leading-none">{stats.active_surveys_count}</span>
                    </div>
                    <div className="py-8 text-center">
                        <span className="block text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mb-1">Total Kontribusi</span>
                        <span className="text-4xl font-black text-indigo-600 leading-none">{stats.total_responses}</span>
                    </div>
                </div>
            </div>

            {/* Survey Grid */}
            <div id="survei" className="max-w-7xl mx-auto py-24 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Survei Terbaru</h2>
                        <p className="text-slate-500 mt-2">Pilih survei yang relevan dengan pengalaman Anda.</p>
                    </div>
                </div>

                {activeSurveys.length === 0 ? (
                    <div className="text-center py-20 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-300">
                        <p className="text-slate-400 font-medium text-lg italic">Belum ada survei yang dipublikasikan.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {activeSurveys.map((survey) => (
                            <div key={survey.id} className="group bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/></svg>
                                </div>

                                <div className="mb-4">
                                    <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest">Open</span>
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-3 leading-tight group-hover:text-indigo-600 transition-colors">{survey.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed flex-1 line-clamp-3">
                                    {survey.description || 'Mari berkontribusi memberikan saran untuk peningkatan layanan kami.'}
                                </p>
                                <div className="mt-8">
                                    <Link
                                        href={route('survey.show', survey.slug)}
                                        className="inline-flex items-center gap-2 text-indigo-600 font-black text-sm group/btn"
                                    >
                                        Mulai Sekarang
                                        <span className="group-hover/btn:translate-x-2 transition-transform">→</span>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Complex Footer */}
            <footer className="bg-slate-900 text-slate-300 pt-20 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {/* Branding & Deskripsi */}
                        <div className="col-span-1 lg:col-span-1">
                            <div className="flex items-center gap-2 mb-6">
                                <div className="p-1.5 bg-indigo-500 rounded-md text-white">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/></svg>
                                </div>
                                <span className="font-black text-xl text-white tracking-tighter">DigiLibrary<span className="text-indigo-500">.</span></span>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-400">
                                Sistem Informasi Manajemen Survei Digital dirancang untuk mempermudah pengambilan keputusan berbasis data demi kemajuan layanan literasi.
                            </p>
                        </div>

                        {/* Link Internal */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Navigasi Cepat</h4>
                            <ul className="space-y-4 text-sm font-medium">
                                <li><Link href="/" className="hover:text-indigo-400 transition">Beranda</Link></li>
                                <li><a href="#survei" className="hover:text-indigo-400 transition">Daftar Survei</a></li>
                                <li><Link href={route('login')} className="hover:text-indigo-400 transition">Portal Admin</Link></li>
                            </ul>
                        </div>

                        {/* Link Eksternal */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Website Terkait</h4>
                            <ul className="space-y-4 text-sm font-medium">
                                <li><a href="https://perpusnas.go.id" target="_blank" className="hover:text-indigo-400 transition">Perpusnas RI</a></li>
                                <li><a href="https://lib.ibrahimy.ac.id/" className="hover:text-indigo-400 transition">E-Library Institusi</a></li>
                                <li><a href="https://opac.lib.ibrahimy.ac.id/" className="hover:text-indigo-400 transition">Katalog Buku Online</a></li>
                            </ul>
                        </div>

                        {/* Media Sosial */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Media Sosial</h4>
                            <div className="flex gap-4">
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-indigo-500 transition-colors text-white">
                                    <i className="fab fa-instagram"></i>
                                </a>
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-indigo-500 transition-colors text-white">
                                    <i className="fab fa-facebook-f"></i>
                                </a>
                                <a href="#" className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-indigo-500 transition-colors text-white">
                                    <i className="fab fa-twitter"></i>
                                </a>
                            </div>
                            <p className="mt-6 text-xs text-slate-500">Hubungi kami melalui email: <br/> <span className="text-slate-300">library@institusi.ac.id</span></p>
                        </div>
                    </div>

                    <div className="pt-10 border-t border-slate-800 text-center text-xs tracking-widest font-bold text-slate-500">
                        &copy; {new Date().getFullYear()} DIGILIBRARY SYSTEM. POWERED BY LARAVEL & INERTIA.
                    </div>
                </div>
            </footer>

            {/* Font Awesome untuk Icon Sosmed (Tambahkan di app.blade.php jika belum ada) */}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes blob {
                    0% { transform: scale(1); }
                    33% { transform: scale(1.1); }
                    66% { transform: scale(0.9); }
                    100% { transform: scale(1); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
            ` }} />
        </div>
    );
}
