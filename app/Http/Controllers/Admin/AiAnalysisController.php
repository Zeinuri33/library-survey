<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Survey;
use App\Models\SurveyAnalysis;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Barryvdh\DomPDF\Facade\Pdf;

class AiAnalysisController extends Controller
{
    /**
     * Memproses data survei dan meminta analisis ke AI Gemini (Streaming)
     */
    public function analyze(Survey $survey)
    {
        // 1. Load data dengan relasi lengkap
        $survey->load(['questions.options', 'responses']);
        $totalResponses = $survey->responses->count();

        if ($totalResponses === 0) {
            return response()->json(['analysis' => 'Belum ada data untuk dianalisis.'], 200);
        }

        // 2. Menyusun Data Konteks Jawaban untuk AI secara detail
        $dataContext = "Judul Survei: {$survey->title}\nTotal Responden: {$totalResponses}\n\nRingkasan Jawaban:\n";

        foreach ($survey->questions as $index => $question) {
            $dataContext .= ($index + 1) . ". Pertanyaan: {$question->question_text}\n";

            if (in_array($question->type, ['radio', 'checkbox', 'dropdown'])) {
                $optionCounts = DB::table('answers')
                    ->where('question_id', $question->id)
                    ->select('question_option_id', DB::raw('count(*) as total'))
                    ->groupBy('question_option_id')
                    ->pluck('total', 'question_option_id');

                foreach ($question->options as $option) {
                    $count = $optionCounts->get($option->id) ?? 0;
                    $dataContext .= "   - {$option->option_text}: {$count} suara\n";
                }
            } else {
                $textAnswers = DB::table('answers')
                    ->where('question_id', $question->id)
                    ->whereNotNull('answer_text')
                    ->latest()
                    ->take(10)
                    ->pluck('answer_text')
                    ->implode(' | ');
                $dataContext .= "   - Sampel Jawaban: {$textAnswers}\n";
            }
            $dataContext .= "\n";
        }

        // 3. Membangun Prompt Strategis & Aturan Format
        $prompt = "Buatlah Laporan Analisis Evaluasi Perpustakaan yang objektif, profesional, dan strategis berdasarkan data hasil survei pemustaka berikut:\n\n{$dataContext}\n";

        $prompt .= "TUGAS UTAMA ANDA:\n";
        $prompt .= "1. Kesimpulan Eksekutif: Berikan ringkasan padat mengenai kondisi perpustakaan saat ini berdasarkan sentimen responden.\n";
        $prompt .= "2. Area Prioritas Peningkatan: Identifikasi masalah kritis yang paling mendesak untuk diperbaiki, kaitkan argumen Anda langsung dengan data persentase atau sampel keluhan di atas.\n";
        $prompt .= "3. Rekomendasi Program Kerja Inovatif: Berikan 3 solusi teknis atau strategis yang sangat kompeten, modern (mengikuti tren IT/Pendidikan), dan aplikatif untuk dieksekusi oleh manajemen.\n\n";

        // Aturan ketat agar gaya bahasa resmi dan format UI/PDF rapi
        $prompt .= "ATURAN GAYA BAHASA & FORMATTING WAJIB:\n";
        $prompt .= "- BUKA laporan langsung dengan kalimat pengantar objektif (Contoh: 'Berdasarkan hasil survei kepuasan pemustaka...').\n";
        $prompt .= "- DILARANG KERAS menggunakan sudut pandang orang pertama (seperti: 'Saya selaku konsultan', 'Menurut saya', 'Kami menyarankan').\n";
        $prompt .= "- DILARANG menggunakan kalimat basa-basi pembuka/penutup seperti 'Berikut adalah analisisnya' atau 'Semoga laporan ini bermanfaat'.\n";
        $prompt .= "- Gunakan format Markdown murni.\n";
        $prompt .= "- JANGAN gunakan spasi ganda atau indentasi berlebih untuk meratakan baris kalimat.\n";
        $prompt .= "- Gunakan list (bullet points) untuk merincikan area peningkatan dan rekomendasi.\n";
        $prompt .= "- Gunakan bahasa Indonesia baku dan administratif.";

        // 4. Return StreamedResponse untuk efek mengetik di frontend
        return new StreamedResponse(function () use ($prompt) {
            set_time_limit(0);
            $apiKey = config('services.gemini.key') ?? env('GEMINI_API_KEY');
            $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:streamGenerateContent?key=" . $apiKey;

            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                'contents' => [['parts' => [['text' => $prompt]]]]
            ]));

            // Matikan buffering server
            if (function_exists('apache_setenv')) apache_setenv('no-gzip', '1');
            ini_set('zlib.output_compression', '0');

            curl_setopt($ch, CURLOPT_WRITEFUNCTION, function ($ch, $data) {
                echo $data;
                if (ob_get_level() > 0) ob_flush();
                flush();
                return strlen($data);
            });

            curl_exec($ch);
            curl_close($ch);
        }, 200, [
            'Cache-Control' => 'no-cache',
            'Content-Type' => 'text/event-stream',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    /**
     * Menyimpan hasil teks AI ke database secara permanen
     */
    public function store(Request $request, Survey $survey)
    {
        $request->validate([
            'result_text' => 'required|string'
        ]);

        $analysis = SurveyAnalysis::create([
            'survey_id' => $survey->id,
            'result_text' => $request->result_text
        ]);

        return response()->json([
            'message' => 'Analisis berhasil disimpan!',
            'id' => $analysis->id
        ]);
    }

    /**
     * Generate PDF dari hasil analisis yang sudah disimpan
     */
    public function exportPdf(SurveyAnalysis $analysis)
    {
        // Load relasi survei agar data $survey->title bisa dipanggil di view
        $analysis->load('survey');

        $pdf = Pdf::loadView('pdf.analysis', [
            'analysis' => $analysis,
            'survey' => $analysis->survey
        ]);

        return $pdf->download("Analisis_{$analysis->survey->slug}_{$analysis->id}.pdf");
    }
}
