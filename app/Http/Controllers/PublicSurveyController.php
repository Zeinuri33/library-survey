<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PublicSurveyController extends Controller
{
    // Menampilkan halaman form survei
    public function show($slug)
    {
        $survey = Survey::where('slug', $slug)
            ->where('status', 'active')
            ->with(['questions.options'])
            ->firstOrFail();
        // Cek apakah ada data google_user di session
        if (!session()->has('google_user')) {
            // Jika belum login, paksa ke Google
            session(['url.intended' => route('survey.show', $slug)]);
            return \Inertia\Inertia::location(route('google.login'));
        }
        $googleUser = session('google_user');

        return Inertia::render('Survey/Show', [
            'survey' => $survey,
            // Kita matikan pemblokiran di awal agar form SELALU BISA DIBUKA
            // oleh siapa saja, termasuk di komputer publik perpustakaan.
            'hasSubmitted' => false,
            'googleUser' => [
                'name' => $googleUser['name'],
                'email' => $googleUser['email'],
                'avatar' => $googleUser['avatar']
            ],
        ]);
    }

    // Menyimpan jawaban responden
    public function store(Request $request, $slug)
    {
        $survey = Survey::where('slug', $slug)->where('status', 'active')->firstOrFail();

        // 1. Validasi Input dari Frontend
        $request->validate([
            'respondent_name' => 'required|string|max:255',
            'respondent_email' => 'required|email',
            'respondent_id' => 'required|string|max:255',
            'answers' => 'required|array'
        ]);

        // 2. ANTI-SPAM BARU: Berdasarkan NIM/NIS, BUKAN IP Address
        $alreadySubmitted = Response::where('survey_id', $survey->id)
            ->where('respondent_id', $request->respondent_id)
            ->exists();

        // Jika NIM tersebut sudah pernah mengisi survei ini, tolak!
        if ($alreadySubmitted) {
            return back()->withErrors(['message' => "Maaf, nomor identitas ({$request->respondent_id}) sudah tercatat pernah mengisi survei ini."]);
        }

        // 3. Simpan data jika NIM belum pernah digunakan
        $surveyResponse = Response::create([
            'survey_id' => $survey->id,
            'session_id' => session()->getId(),
            'ip_address' => $request->ip(),
            'respondent_name' => $request->respondent_name,
            'respondent_email' => session('google_user')['email'],
            'respondent_id' => $request->respondent_id,
            'completed_at' => now(),
        ]);

        foreach ($request->answers as $questionId => $answerData) {
            if (is_array($answerData)) {
                foreach ($answerData as $optId) {
                    $surveyResponse->answers()->create([
                        'question_id' => $questionId,
                        'question_option_id' => $optId,
                    ]);
                }
            } else {
                $isOptionId = is_numeric($answerData);
                $surveyResponse->answers()->create([
                    'question_id' => $questionId,
                    'question_option_id' => $isOptionId ? $answerData : null,
                    'answer_text' => !$isOptionId ? $answerData : null,
                ]);
            }
        }

        // 4. Hapus session yang lama agar form benar-benar bersih
        // jika perangkat yang sama mau dipakai orang lain lagi
        session()->regenerate();

        return back()->with('success', 'Terima kasih! Tanggapan Anda telah berhasil disimpan.');
    }
}
