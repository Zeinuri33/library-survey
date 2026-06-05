<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Survey;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SurveyController extends Controller
{
    public function index()
    {
        // Mengambil data survei terbaru dengan pagination
        $surveys = Survey::latest()->paginate(10);

        return Inertia::render('Admin/Surveys/Index', [
            'surveys' => $surveys
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Surveys/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:draft,active,closed',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        // Generate slug sederhana dari title
        $validated['slug'] = \Str::slug($validated['title'] . '-' . uniqid());

        Survey::create($validated);

        return redirect()->route('admin.surveys.index')->with('message', 'Survei berhasil dibuat!');
    }

    public function edit(Survey $survey)
    {
        // Mengambil survei beserta relasi pertanyaan dan opsi jawabannya
        $survey->load(['questions.options']);

        return Inertia::render('Admin/Surveys/Edit', [
            'survey' => $survey
        ]);
    }

    public function update(Request $request, Survey $survey)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:draft,active,closed',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $survey->update($validated);

        return back()->with('message', 'Pengaturan survei berhasil diperbarui!');
    }

    public function show(Survey $survey)
    {
        // Pastikan relasi pertanyaan dan opsi termuat
        $survey->load(['questions.options']);

        // 1. Ambil hasil analisis AI terakhir untuk survei ini (TAMBAHAN BARU)
        $latestAnalysis = $survey->analyses()->latest()->first();

        // Hitung total responden untuk survei spesifik ini
        $totalResponses = $survey->responses()->count();

        // Agregasi data jawaban untuk setiap pertanyaan
        $results = $survey->questions->map(function ($question) use ($totalResponses) {
            $questionData = [
                'id' => $question->id,
                'question_text' => $question->question_text,
                'type' => $question->type,
            ];

            if (in_array($question->type, ['radio', 'checkbox', 'dropdown'])) {
                // Jika tipe pilihan, hitung frekuensi setiap opsi (group by)
                $optionCounts = \DB::table('answers')
                    ->where('question_id', $question->id)
                    ->select('question_option_id', \DB::raw('count(*) as total'))
                    ->groupBy('question_option_id')
                    ->pluck('total', 'question_option_id');

                $questionData['options'] = $question->options->map(function ($option) use ($optionCounts, $totalResponses) {
                    $count = $optionCounts->get($option->id) ?? 0;
                    $percentage = $totalResponses > 0 ? round(($count / $totalResponses) * 100, 1) : 0;

                    return [
                        'text' => $option->option_text,
                        'count' => $count,
                        'percentage' => $percentage
                    ];
                });
            } else {
                // Jika tipe teks, ambil 10 jawaban terbaru untuk preview
                $questionData['text_answers'] = \DB::table('answers')
                    ->where('question_id', $question->id)
                    ->whereNotNull('answer_text')
                    ->latest()
                    ->take(10)
                    ->pluck('answer_text');
            }

            return $questionData;
        });

        // 2. Kirim 'latestAnalysis' ke React (TAMBAHAN BARU)
        return Inertia::render('Admin/Surveys/Results', [
            'survey' => $survey,
            'totalResponses' => $totalResponses,
            'results' => $results,
            'latestAnalysis' => $latestAnalysis,
        ]);
    }

    public function export(Survey $survey)
    {
        // Tarik semua data yang berelasi
        $survey->load(['questions', 'responses.answers.option']);

        $fileName = 'hasil_survei_' . $survey->slug . '_' . date('Ymd') . '.csv';

        $headers = array(
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        );

        // Siapkan Kolom Header (Baris pertama CSV)
        $columns = ['ID Responden', 'Waktu Pengisian'];
        foreach ($survey->questions as $q) {
            $columns[] = $q->question_text; // Jadikan pertanyaan sebagai header kolom
        }

        $callback = function () use ($survey, $columns) {
            $file = fopen('php://output', 'w');

            // Tambahkan BOM agar Excel bisa membaca karakter khusus dengan benar
            fputs($file, "\xEF\xBB\xBF");

            fputcsv($file, $columns);

            // Looping data jawaban dari setiap responden
            foreach ($survey->responses as $response) {
                $row = [
                    $response->id,
                    $response->completed_at ? \Carbon\Carbon::parse($response->completed_at)->format('Y-m-d H:i:s') : ''
                ];

                foreach ($survey->questions as $q) {
                    // Cari jawaban responden untuk pertanyaan ini
                    $answers = $response->answers->where('question_id', $q->id);

                    if ($answers->count() > 0) {
                        if (in_array($q->type, ['radio', 'checkbox', 'dropdown'])) {
                            // Jika pilihan, ambil teks opsinya (gabungkan dengan koma jika checkbox)
                            $optionsText = $answers->map(function ($a) {
                                return $a->option ? $a->option->option_text : '';
                            })->implode(', ');
                            $row[] = $optionsText;
                        } else {
                            // Jika teks biasa
                            $row[] = $answers->first()->answer_text;
                        }
                    } else {
                        // Jika tidak diisi
                        $row[] = '-';
                    }
                }
                fputcsv($file, $row);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
