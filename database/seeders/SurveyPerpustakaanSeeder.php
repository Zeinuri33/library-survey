<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Survey;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\Response;
use App\Models\Answer;
use Illuminate\Support\Str;
use Carbon\Carbon;

class SurveyPerpustakaanSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat Data Survei
        $survey = Survey::create([
            'title' => 'Survei Kepuasan Layanan Perpustakaan Digital 2026',
            'slug' => Str::slug('Survei Kepuasan Layanan Perpustakaan Digital 2026'),
            'description' => 'Evaluasi rutin untuk meningkatkan kualitas koleksi dan layanan perpustakaan.',
            'status' => 'active',
            'start_date' => Carbon::now()->subDays(10),
            'end_date' => Carbon::now()->addDays(20),
        ]);

        // 2. Buat Pertanyaan Pilihan Ganda (Radio)
        $q1 = Question::create([
            'survey_id' => $survey->id,
            'question_text' => 'Bagaimana kecepatan akses website perpustakaan saat ini?',
            'type' => 'radio',
            'order' => 1
        ]);

        $opts1 = [
            ['text' => 'Sangat Cepat', 'order' => 1],
            ['text' => 'Cukup Baik', 'order' => 2],
            ['text' => 'Lambat pada Jam Sibuk', 'order' => 3],
            ['text' => 'Sangat Lambat', 'order' => 4],
        ];

        foreach ($opts1 as $opt) {
            QuestionOption::create([
                'question_id' => $q1->id,
                'option_text' => $opt['text'],
                'order' => $opt['order']
            ]);
        }

        // 3. Buat Pertanyaan Rating (Dropdown/Radio)
        $q2 = Question::create([
            'survey_id' => $survey->id,
            'question_text' => 'Seberapa lengkap koleksi e-book kategori Teknologi Informasi?',
            'type' => 'dropdown',
            'order' => 2
        ]);

        $opts2 = ['Sangat Lengkap', 'Cukup Lengkap', 'Kurang Lengkap', 'Banyak Buku Lawas'];
        foreach ($opts2 as $index => $text) {
            QuestionOption::create([
                'question_id' => $q2->id,
                'option_text' => $text,
                'order' => $index + 1
            ]);
        }

        // 4. Buat Pertanyaan Teks (Saran)
        $q3 = Question::create([
            'survey_id' => $survey->id,
            'question_text' => 'Apa fitur atau koleksi yang paling Anda harapkan segera hadir?',
            'type' => 'textarea',
            'order' => 3
        ]);

        // --- 5. Simulasi Data Jawaban (Simulasi 15 Responden) ---
        $saranSampel = [
            'Mohon perbanyak buku tentang Laravel 12 dan AI.',
            'Akses login sering error di malam hari.',
            'Tambahkan fitur audiobook untuk penyandang disabilitas.',
            'Interface sudah bagus, tapi dark mode tolong diaktifkan.',
            'Katalog buku fisik kalau bisa bisa dipesan via apps.',
            'Buku-buku IS (Information Systems) banyak yang edisi lama.',
            'Kecepatan download e-book perlu ditingkatkan.',
            'Sangat membantu untuk riset tugas akhir saya.',
            'Perlu integrasi dengan jurnal internasional.',
            'Tampilan di mobile agak berantakan.'
        ];

        for ($i = 1; $i <= 15; $i++) {
            $response = Response::create([
                'survey_id' => $survey->id,
                'ip_address' => '192.168.1.' . $i,
                'completed_at' => Carbon::now()->subHours(rand(1, 100)),
            ]);

            // Jawaban Pertanyaan 1 (Kecepatan) - Dibuat bervariasi
            $optId1 = QuestionOption::where('question_id', $q1->id)->get()->random()->id;
            Answer::create([
                'response_id' => $response->id,
                'question_id' => $q1->id,
                'question_option_id' => $optId1
            ]);

            // Jawaban Pertanyaan 2 (Koleksi) - Dibuat bervariasi
            $optId2 = QuestionOption::where('question_id', $q2->id)->get()->random()->id;
            Answer::create([
                'response_id' => $response->id,
                'question_id' => $q2->id,
                'question_option_id' => $optId2
            ]);

            // Jawaban Pertanyaan 3 (Saran) - Random dari array sampel
            Answer::create([
                'response_id' => $response->id,
                'question_id' => $q3->id,
                'answer_text' => $saranSampel[array_rand($saranSampel)]
            ]);
        }
    }
}
