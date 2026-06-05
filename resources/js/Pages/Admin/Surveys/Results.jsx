import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Results({ auth, survey, totalResponses, results,latestAnalysis }) {
    // State untuk menampung hasil analisis dan status loading
    const [aiAnalysis, setAiAnalysis] = useState(latestAnalysis?.result_text || '');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
// Tambahkan state baru untuk ID analisis yang baru disimpan
const [savedAnalysisId, setSavedAnalysisId] = useState(latestAnalysis?.id || null);

const saveToDatabase = async () => {
        try {
            const response = await axios.post(route('admin.surveys.save-analysis', survey.id), {
                result_text: aiAnalysis
            });
            setSavedAnalysisId(response.data.id);
            alert("Hasil analisis terbaru telah disimpan dan menggantikan tampilan utama.");
        } catch (error) {
            alert("Gagal menyimpan.");
        }
    };


    // Fungsi untuk memanggil AI Controller
const generateAiAnalysis = async () => {
    setSavedAnalysisId(null);
    setIsAnalyzing(true);
    setAiAnalysis('');

    try {
        const response = await fetch(route('admin.surveys.analyze', survey.id), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'text/event-stream',
                // Ambil token CSRF dari meta tag
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
            },
            body: JSON.stringify({}),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Server Error:", errorText);
            alert("Terjadi kesalahan di server (500). Cek storage/logs/laravel.log");
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });

            // Regex untuk menangkap konten di dalam field "text"
            const regex = /"text":\s*"((?:[^"\\]|\\.)*)"/g;
            let match;

            while ((match = regex.exec(chunk)) !== null) {
                try {
                    // JSON.parse digunakan untuk meng-handle escape characters (\n, \t)
                    const decodedText = JSON.parse(`"${match[1]}"`);
                    setAiAnalysis((prev) => prev + decodedText);
                } catch (e) {
                    // Fallback jika parse gagal
                    setAiAnalysis((prev) => prev + match[1]);
                }
            }
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Gagal menghubungi AI. Pastikan koneksi internet aktif.");
    } finally {
        setIsAnalyzing(false);
    }
};



    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">Hasil: {survey.title}</h2>
                        {/* Tombol Ekspor */}
                        {totalResponses > 0 && (
                            <a
                                href={route('admin.surveys.export', survey.id)}
                                className="inline-flex items-center px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-700 transition"
                            >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                Export CSV
                            </a>
                        )}
                    </div>
                    <Link href={route('admin.surveys.index')} className="text-sm text-gray-600 hover:text-gray-900 underline">
                        &larr; Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title={`Hasil Survei - ${survey.title}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* KARTU AI ANALYSIS (FITUR BARU) */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 shadow-md sm:rounded-lg text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 border-b border-indigo-300 pb-4 gap-4">
                                <div>
                                    <h3 className="text-xl font-bold flex items-center gap-2">
                                        ✨ Analisis Pintar Gemini AI
                                    </h3>
                                    <p className="text-indigo-100 text-sm mt-1">
                                        Dapatkan ringkasan eksekutif dan rekomendasi otomatis berdasarkan {totalResponses} tanggapan ini.
                                    </p>
                                </div>
                                <button
                                    onClick={generateAiAnalysis}
                                    disabled={isAnalyzing || totalResponses === 0}
                                    className="px-4 py-2 bg-white text-indigo-700 font-bold rounded shadow hover:bg-indigo-50 transition disabled:opacity-50 whitespace-nowrap"
                                >
                                    {isAnalyzing ? 'Menganalisis...' : 'Mulai Analisis AI'}
                                </button>
                            </div>

         {/* Kotak Hasil AI */}
{aiAnalysis && (
    <div className="bg-white text-gray-800 p-6 rounded-lg shadow-inner prose prose-indigo max-w-none mt-4">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {aiAnalysis}
    </ReactMarkdown>
</div>
)}

{/* Actions: Simpan & Cetak */}
{aiAnalysis && !isAnalyzing && (
    <div className="mt-4 flex flex-wrap gap-3">
        {!savedAnalysisId ? (
            <button
                onClick={saveToDatabase}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded shadow hover:bg-blue-700 transition"
            >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
                </svg>
                Simpan ke Riwayat
            </button>
        ) : (
            <div className="flex gap-3">
                <span className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 text-sm font-bold rounded border border-green-200">
                    ✅ Tersimpan
                </span>
                <a
                    href={route('admin.surveys.analysis.pdf', savedAnalysisId)}
                    target="_blank"
                    className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-bold rounded shadow hover:bg-red-700 transition"
                >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6l-4-4H9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14h.01M10 11a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                    Download PDF Analisis
                </a>
            </div>
        )}
    </div>
)}

                        </div>
                    </div>

                    {/* Kartu Ringkasan */}
                    <div className="bg-white p-6 shadow-sm sm:rounded-lg flex justify-between items-center border-l-4 border-indigo-500">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Total Partisipasi</h3>
                            <p className="text-sm text-gray-500 mt-1">Status: <span className="uppercase font-semibold">{survey.status}</span></p>
                        </div>
                        <div className="text-4xl font-extrabold text-indigo-600">
                            {totalResponses} <span className="text-lg font-medium text-gray-500">responden</span>
                        </div>
                    </div>

                    {/* Render Hasil per Pertanyaan */}
                    {totalResponses === 0 ? (
                        <div className="bg-white p-12 text-center shadow-sm sm:rounded-lg text-gray-500">
                            Belum ada responden yang mengisi survei ini.
                        </div>
                    ) : (
                        results.map((item, index) => (
                            <div key={item.id} className="bg-white p-6 shadow-sm sm:rounded-lg">
                                <h4 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">
                                    {index + 1}. {item.question_text}
                                    <span className="ml-2 text-xs font-normal px-2 py-1 bg-gray-100 text-gray-600 rounded">
                                        Tipe: {item.type}
                                    </span>
                                </h4>

                                {/* Logika Tampilan untuk Tipe Pilihan (Bar Chart CSS) */}
                                {['radio', 'checkbox', 'dropdown'].includes(item.type) && (
                                    <div className="space-y-4">
                                        {item.options.map((opt, i) => (
                                            <div key={i}>
                                                <div className="flex justify-between text-sm text-gray-700 mb-1">
                                                    <span>{opt.text}</span>
                                                    <span className="font-semibold">{opt.percentage}% ({opt.count})</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                    <div
                                                        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                                                        style={{ width: `${opt.percentage}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Logika Tampilan untuk Tipe Teks */}
                                {['text', 'textarea'].includes(item.type) && (
                                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                        {item.text_answers.length === 0 ? (
                                            <p className="text-sm text-gray-500 italic">Belum ada jawaban.</p>
                                        ) : (
                                            <ul className="space-y-3">
                                                {item.text_answers.map((ans, i) => (
                                                    <li key={i} className="text-sm text-gray-700 bg-white p-3 rounded shadow-sm border border-gray-100">
                                                        "{ans}"
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                        {item.text_answers.length >= 10 && (
                                            <p className="text-xs text-gray-400 mt-4 text-center italic">*Menampilkan 10 respons terbaru.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
