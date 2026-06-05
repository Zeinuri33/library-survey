<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Survey extends Model
{
    protected $fillable = ['title', 'slug', 'description', 'status', 'start_date', 'end_date'];

    public function questions()
    {
        return $this->hasMany(Question::class)->orderBy('order');
    }

    public function responses()
    {
        return $this->hasMany(Response::class);
    }

    public function latestAnalysis()
    {
        return $this->hasOne(SurveyAnalysis::class)->latestOfMany();
    }
    public function analyses(): HasMany
    {
        // Pastikan Anda menggunakan nama model 'SurveyAnalysis::class' dengan benar
        return $this->hasMany(SurveyAnalysis::class)->latest();
    }
}
