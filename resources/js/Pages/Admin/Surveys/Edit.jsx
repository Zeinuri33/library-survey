import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Edit({ auth, survey }) {
    const { flash } = usePage().props;

    // ==========================================
    // 1. STATE UNTUK PENGATURAN UTAMA SURVEI
    // ==========================================
    const { data: surveyData, setData: setSurveyData, put, processing: isUpdating, errors: surveyErrors } = useForm({
        title: survey.title,
        description: survey.description || '',
        status: survey.status,
        start_date: survey.start_date || '',
        end_date: survey.end_date || '',
    });

    const submitSettings = (e) => {
        e.preventDefault();
        put(route('admin.surveys.update', survey.id));
    };

    // ==========================================
    // 2. STATE UNTUK BUILDER PERTANYAAN BARU
    // ==========================================
    const [qForm, setQForm] = useState({
        question_text: '',
        type: 'text',
        is_required: true,
        options: [''] // Default 1 opsi kosong
    });

    const needsOptions = ['radio', 'checkbox', 'dropdown'].includes(qForm.type);

    // Fungsi untuk menambah baris opsi
    const addOption = () => {
        setQForm({ ...qForm, options: [...qForm.options, ''] });
    };

    // Fungsi untuk menghapus baris opsi
    const removeOption = (indexToRemove) => {
        setQForm({
            ...qForm,
            options: qForm.options.filter((_, index) => index !== indexToRemove)
        });
    };

    // Fungsi untuk update teks pada opsi tertentu
    const handleOptionChange = (index, value) => {
        const newOptions = [...qForm.options];
        newOptions[index] = value;
        setQForm({ ...qForm, options: newOptions });
    };

    // Fungsi submit pertanyaan ke backend
// Fungsi submit pertanyaan ke backend
    const submitQuestion = (e) => {
        e.preventDefault();

        // Siapkan data yang akan dikirim (Payload)
        const payload = {
            question_text: qForm.question_text,
            type: qForm.type,
            is_required: qForm.is_required,
            // Hanya kirim opsi jika butuh, dan hilangkan string kosong
            options: needsOptions ? qForm.options.filter(opt => opt.trim() !== '') : []
        };

        router.post(route('admin.surveys.questions.store', survey.id), payload, {
            preserveScroll: true,
            onSuccess: () => {
                // Reset form setelah berhasil disimpan
                setQForm({ question_text: '', type: 'text', is_required: true, options: [''] });
            },
            onError: (errors) => {
                // Tampilkan alert jika Laravel menolak data (Error Validasi)
                console.error(errors);
                alert("Gagal menyimpan pertanyaan:\n" + Object.values(errors).join('\n'));
            }
        });
    };

    // Fungsi hapus pertanyaan
    const deleteQuestion = (questionId) => {
        if (confirm('Apakah Anda yakin ingin menghapus pertanyaan ini beserta jawabannya?')) {
            router.delete(route('admin.surveys.questions.destroy', [survey.id, questionId]), {
                preserveScroll: true
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Edit Survei: {survey.title}</h2>}
        >
            <Head title={`Edit - ${survey.title}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">

                    {flash?.message && (
                        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-md shadow-sm">
                            {flash.message}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* KOLOM KIRI: PENGATURAN SURVEI */}
                        <div className="lg:col-span-1 bg-white p-6 shadow-sm sm:rounded-lg h-fit">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Meta Data Survei</h3>
                            <form onSubmit={submitSettings} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Judul Survei</label>
                                    <input
                                        type="text"
                                        value={surveyData.title}
                                        onChange={(e) => setSurveyData('title', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Status</label>
                                    <select
                                        value={surveyData.status}
                                        onChange={(e) => setSurveyData('status', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                    >
                                        <option value="draft">Draft</option>
                                        <option value="active">Active</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isUpdating}
                                    className="w-full justify-center inline-flex items-center px-4 py-2 bg-gray-800 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-gray-700 transition"
                                >
                                    {isUpdating ? 'Menyimpan...' : 'Update Pengaturan'}
                                </button>
                            </form>
                        </div>

                        {/* KOLOM KANAN: BUILDER PERTANYAAN */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Form Tambah Pertanyaan Baru */}
                            <div className="bg-white p-6 shadow-sm sm:rounded-lg border-l-4 border-indigo-500">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Tambahkan Pertanyaan</h3>
                                <form onSubmit={submitQuestion} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Teks Pertanyaan</label>
                                        <input
                                            type="text"
                                            required
                                            value={qForm.question_text}
                                            onChange={(e) => setQForm({ ...qForm, question_text: e.target.value })}
                                            placeholder="Contoh: Seberapa sering Anda mengunjungi perpustakaan?"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Tipe Jawaban</label>
                                            <select
                                                value={qForm.type}
                                                onChange={(e) => setQForm({ ...qForm, type: e.target.value })}
                                                className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                            >
                                                <option value="text">Teks Pendek</option>
                                                <option value="textarea">Teks Panjang (Paragraf)</option>
                                                <option value="radio">Pilihan Ganda (Satu Jawaban)</option>
                                                <option value="checkbox">Kotak Centang (Banyak Jawaban)</option>
                                                <option value="dropdown">Dropdown Menu</option>
                                                <option value="rating">Rating (Bintang)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Wajib Diisi?</label>
                                            <select
                                                value={qForm.is_required ? 'yes' : 'no'}
                                                onChange={(e) => setQForm({ ...qForm, is_required: e.target.value === 'yes' })}
                                                className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                            >
                                                <option value="yes">Ya, Wajib</option>
                                                <option value="no">Tidak, Opsional</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Area Dinamis untuk Opsi Jawaban */}
                                    {needsOptions && (
                                        <div className="p-4 bg-gray-50 rounded-md border border-gray-200">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Opsi Pilihan:</label>
                                            <div className="space-y-2">
                                                {qForm.options.map((option, index) => (
                                                    <div key={index} className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            required
                                                            value={option}
                                                            onChange={(e) => handleOptionChange(index, e.target.value)}
                                                            placeholder={`Opsi ${index + 1}`}
                                                            className="block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                                        />
                                                        {qForm.options.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => removeOption(index)}
                                                                className="px-3 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-md transition"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={addOption}
                                                className="mt-3 text-sm text-indigo-600 hover:text-indigo-900 font-medium"
                                            >
                                                + Tambah Opsi Lainnya
                                            </button>
                                        </div>
                                    )}

                                    <div className="pt-2">
                                        <button
                                            type="submit"
                                            className="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold text-xs uppercase tracking-widest hover:bg-indigo-700 transition"
                                        >
                                            Simpan Pertanyaan
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Daftar Pertanyaan yang Sudah Dibuat */}
                            <div className="bg-white p-6 shadow-sm sm:rounded-lg">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Daftar Pertanyaan ({survey.questions.length})</h3>

                                {survey.questions.length === 0 ? (
                                    <p className="text-gray-500 text-sm text-center py-4">Belum ada pertanyaan. Mulai buat di atas!</p>
                                ) : (
                                    <div className="space-y-4">
                                        {survey.questions.map((q, index) => (
                                            <div key={q.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-medium text-gray-900">
                                                            {index + 1}. {q.question_text}
                                                            {q.is_required ? <span className="ml-2 text-red-500 text-xs">*wajib</span> : ''}
                                                        </p>
                                                        <div className="mt-1 flex gap-2 items-center">
                                                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md uppercase font-semibold">
                                                                {q.type}
                                                            </span>
                                                        </div>

                                                        {/* Tampilkan opsi jika ada */}
                                                        {q.options && q.options.length > 0 && (
                                                            <ul className="mt-3 list-disc list-inside text-sm text-gray-600 ml-2">
                                                                {q.options.map((opt) => (
                                                                    <li key={opt.id}>{opt.option_text}</li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>

                                                    <button
                                                        onClick={() => deleteQuestion(q.id)}
                                                        className="text-red-500 hover:text-red-700 text-sm font-medium bg-red-50 px-2 py-1 rounded"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
