import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Show({ survey, hasSubmitted, googleUser }) {
    const { flash, errors } = usePage().props;
    const [scrolled, setScrolled] = useState(false);

    const { data, setData, post, processing } = useForm({
        respondent_name: googleUser?.name || '',
        respondent_email: googleUser?.email || '',
        respondent_id: '',
        answers: {}
    });

    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleInputChange = (questionId, value, type) => {
        let currentAnswers = { ...data.answers };
        if (type === 'checkbox') {
            let currentSelections = currentAnswers[questionId] || [];
            if (currentSelections.includes(value)) {
                currentSelections = currentSelections.filter(v => v !== value);
            } else {
                currentSelections.push(value);
            }
            currentAnswers[questionId] = currentSelections;
        } else {
            currentAnswers[questionId] = value;
        }
        setData('answers', currentAnswers);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('survey.store', survey.slug), {
            preserveScroll: true,
            onSuccess: () => setIsSubmitted(true),
        });
    };

    const Navbar = () => (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${
            scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg py-3' : 'bg-transparent py-5'
        }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    <Link href={route('home')} className="flex items-center gap-2 group">
                        <div className="p-1.5 bg-indigo-600 rounded-lg group-hover:rotate-12 transition-transform">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                        </div>
                        <span className={`font-black text-xl tracking-tighter ${scrolled ? 'text-slate-800' : 'text-white'}`}>DigiLibrary<span className="text-indigo-500">.</span></span>
                    </Link>

                    {googleUser && (
                        <div className="flex items-center gap-3">
                            <div className="hidden md:block text-right">
                                <p className={`text-[10px] uppercase font-bold tracking-widest ${scrolled ? 'text-slate-400' : 'text-indigo-200'}`}>Authenticated</p>
                                <p className={`text-xs font-bold ${scrolled ? 'text-slate-700' : 'text-white'}`}>{googleUser.email}</p>
                            </div>
                            <Link
                                href={route('google.logout')}
                                method="post"
                                as="button"
                                onSuccess={() => window.location.href = route('google.login')}
                                className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all border border-red-500/20"
                                title="Ganti Akun"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );

    if (!googleUser) {
        return (
            <div className="min-h-screen bg-indigo-600 flex flex-col items-center justify-center p-4 overflow-hidden relative">
                <div className="absolute top-0 -left-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
                <div className="absolute bottom-0 -right-10 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>

                <Head title="Verifikasi Diperlukan" />
                <div className="max-w-md w-full bg-white/90 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-2xl text-center relative z-10 border border-white">
                    <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3 shadow-inner">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Eits, Tunggu Dulu!</h2>
                    <p className="text-slate-500 mb-10 leading-relaxed font-medium">Demi menjaga validitas data perpustakaan, kami perlu memverifikasi bahwa Anda adalah manusia sungguhan melalui Google SSO.</p>

                    <a
                        href={route('google.login')}
                        className="flex items-center justify-center gap-4 w-full py-4 px-6 bg-slate-900 text-white rounded-2xl shadow-xl hover:bg-indigo-600 transition-all duration-300 font-bold active:scale-95"
                    >
                        <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-6 h-6" alt="G" />
                        Verifikasi Akun Google
                    </a>

                    <Link href="/" className="inline-block mt-10 text-xs font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition">
                        &larr; Kembali ke Beranda
                    </Link>
                </div>
            </div>
        );
    }

    if (flash?.success || isSubmitted) {
        return (
            <div className="min-h-screen bg-indigo-600 flex flex-col relative overflow-hidden">
                <div className="absolute top-0 -left-10 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
                <Navbar />
                <div className="flex-1 flex items-center justify-center p-4 relative z-10">
                    <div className="max-w-md w-full bg-white p-12 rounded-[3rem] shadow-2xl text-center space-y-6">
                        <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Mantap!</h2>
                        <p className="text-slate-500 font-medium leading-relaxed text-lg">Terima kasih <span className="text-indigo-600 font-black underline">{data.respondent_name}</span>. Suara Anda telah berhasil kami simpan ke dalam sistem.</p>
                        <Link href={route('home')} className="inline-block w-full py-4 px-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-indigo-600 transition shadow-xl">
                            Eksplorasi Survei Lain
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
            <Head title={survey.title} />
            <Navbar />

            {/* Hero Header */}
            <div className="bg-indigo-600 pt-32 pb-24 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <span className="px-4 py-1.5 bg-white/20 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 inline-block">Survey Participant</span>
                    <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none mb-6">
                        {survey.title}
                    </h1>
                    {survey.description && (
                        <p className="text-indigo-100/80 text-lg max-w-2xl mx-auto leading-relaxed">
                            {survey.description}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-24 relative z-20">
                <form onSubmit={submit} className="space-y-10">

                    {/* Identitas Card */}
                    <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 md:p-12">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                            </div>
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">Informasi Responden</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-slate-400 tracking-[0.1em] ml-1">Email (Locked)</label>
                                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 font-bold text-sm">
                                    {data.respondent_email}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase font-black text-slate-400 tracking-[0.1em] ml-1">NIM / NIS / ID</label>
                                <input
                                    type="text"
                                    required
                                    value={data.respondent_id}
                                    onChange={e => setData('respondent_id', e.target.value)}
                                    className="w-full bg-white border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 p-4 font-bold text-slate-700 transition-all shadow-sm"
                                    placeholder="2024010XXX"
                                />
                                {errors.respondent_id && <p className="text-red-500 text-[10px] font-bold mt-1 ml-2">{errors.respondent_id}</p>}
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-[10px] uppercase font-black text-slate-400 tracking-[0.1em] ml-1">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={data.respondent_name}
                                    onChange={e => setData('respondent_name', e.target.value)}
                                    className="w-full bg-white border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 p-4 font-bold text-slate-700 transition-all shadow-sm"
                                    placeholder="Nama Lengkap Anda"
                                />
                                <p className="text-[10px] text-slate-400 font-medium ml-2 italic">*Bisa diedit jika mengisi untuk rekan lain.</p>
                            </div>
                        </div>
                    </div>

                    {/* Pertanyaan Loop */}
                    <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 md:p-12 space-y-16">
                        {survey.questions.map((q, index) => (
                            <div key={q.id} className="relative group">
                                <div className="absolute -left-4 md:-left-16 top-0 w-10 h-10 bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all rounded-full flex items-center justify-center font-black text-sm border border-slate-100">
                                    {index + 1}
                                </div>

                                <label className="block text-xl md:text-2xl font-black text-slate-800 mb-8 leading-tight tracking-tight">
                                    {q.question_text}
                                    {q.is_required && <span className="text-indigo-500 ml-1">*</span>}
                                </label>

                                {q.type === 'text' && (
                                    <input
                                        type="text"
                                        required={q.is_required}
                                        onChange={(e) => handleInputChange(q.id, e.target.value, 'text')}
                                        className="w-full bg-slate-50/50 border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-indigo-600 px-0 py-4 text-lg font-bold text-slate-700 transition-all"
                                        placeholder="Tulis jawaban singkat di sini..."
                                    />
                                )}

                                {q.type === 'textarea' && (
                                    <textarea
                                        required={q.is_required}
                                        rows="3"
                                        onChange={(e) => handleInputChange(q.id, e.target.value, 'textarea')}
                                        className="w-full bg-slate-50 border-slate-100 rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 p-6 font-bold text-slate-700 shadow-inner transition-all"
                                        placeholder="Berikan pendapat detail Anda..."
                                    ></textarea>
                                )}

                                {(q.type === 'radio' || q.type === 'checkbox') && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {q.options.map(opt => {
                                            const isSelected = q.type === 'radio'
                                                ? data.answers[q.id] === opt.id
                                                : (data.answers[q.id] || []).includes(opt.id);

                                            return (
                                                <label key={opt.id} className={`group/opt flex items-center p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${isSelected ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-50 hover:border-slate-200 bg-slate-50/30'}`}>
                                                    <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-300'}`}>
                                                        {isSelected && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                                                    </div>
                                                    <input
                                                        type={q.type}
                                                        name={`question_${q.id}`}
                                                        value={opt.id}
                                                        className="hidden"
                                                        onChange={() => handleInputChange(q.id, opt.id, q.type)}
                                                    />
                                                    <span className={`ml-4 font-bold text-sm ${isSelected ? 'text-indigo-900' : 'text-slate-600'}`}>{opt.option_text}</span>
                                                </label>
                                            )
                                        })}
                                    </div>
                                )}

                                {q.type === 'dropdown' && (
                                    <select required={q.is_required} onChange={(e) => handleInputChange(q.id, e.target.value, 'dropdown')} className="w-full bg-slate-50 border-slate-100 rounded-2xl p-4 font-bold text-slate-700 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all">
                                        <option value="">Pilih salah satu...</option>
                                        {q.options.map(opt => (
                                            <option key={opt.id} value={opt.id}>{opt.option_text}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col items-center gap-6">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full md:w-auto md:px-12 py-5 bg-indigo-600 text-white rounded-[2rem] text-xl font-black shadow-2xl shadow-indigo-200 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                        >
                            {processing ? 'MENGIRIM...' : 'KIRIM JAWABAN SAYA →'}
                        </button>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sistem Survei DigiLibrary V3.0</p>
                    </div>
                </form>
            </div>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-500 py-12 mt-auto">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <div className="flex justify-center gap-8 mb-8">
                        <a href="#" className="hover:text-white transition">Instagram</a>
                        <a href="#" className="hover:text-white transition">Facebook</a>
                        <a href="#" className="hover:text-white transition">Twitter</a>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-4">Digitizing Literacy Experience</p>
                    <p className="text-xs">&copy; {new Date().getFullYear()} Institusi Anda. Seluruh Data Terenkripsi.</p>
                </div>
            </footer>
        </div>
    );
}
