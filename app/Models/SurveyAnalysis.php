<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SurveyAnalysis extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal
    protected $fillable = [
        'survey_id',
        'result_text',
    ];

    /**
     * Relasi: Satu hasil analisis dimiliki oleh satu Survei
     */
    public function survey(): BelongsTo
    {
        return $this->belongsTo(Survey::class);
    }
}
