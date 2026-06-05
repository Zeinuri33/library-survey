<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\Survey;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function store(Request $request, Survey $survey)
    {
        $validated = $request->validate([
            'question_text' => 'required|string',
            'type' => 'required|string|in:text,textarea,radio,checkbox,dropdown,rating',
            'is_required' => 'boolean',
            'options' => 'array|required_if:type,radio,checkbox,dropdown',
            'options.*' => 'string|max:255',
        ]);

        // Hitung urutan terakhir
        $lastOrder = $survey->questions()->max('order') ?? 0;

        // Simpan pertanyaan
        $question = $survey->questions()->create([
            'question_text' => $validated['question_text'],
            'type' => $validated['type'],
            'is_required' => $validated['is_required'] ?? true,
            'order' => $lastOrder + 1,
        ]);

        // Simpan opsi jawaban jika tipe pertanyaan membutuhkannya
        if (in_array($validated['type'], ['radio', 'checkbox', 'dropdown']) && !empty($validated['options'])) {
            foreach ($validated['options'] as $index => $optionText) {
                $question->options()->create([
                    'option_text' => $optionText,
                    'order' => $index + 1
                ]);
            }
        }

        return back()->with('message', 'Pertanyaan berhasil ditambahkan!');
    }

    public function destroy(Survey $survey, Question $question)
    {
        $question->delete();
        return back()->with('message', 'Pertanyaan berhasil dihapus!');
    }
}
