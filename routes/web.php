<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\SurveyController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\AiAnalysisController; // Import Controller AI
use App\Http\Controllers\PublicSurveyController;
use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleController;

use Inertia\Inertia;

// --- Public Routes ---
Route::get('/', [HomeController::class, 'index'])->name('home');

// Route untuk pengisian survei oleh publik
Route::get('/s/{slug}', [PublicSurveyController::class, 'show'])->name('survey.show');
Route::post('/s/{slug}', [PublicSurveyController::class, 'store'])->name('survey.store');

// --- Google Auth Routes ---
Route::middleware('web')->group(function () {
    Route::get('auth/google', [GoogleController::class, 'redirectToGoogle'])->name('google.login');
    Route::get('auth/google/callback', [GoogleController::class, 'handleGoogleCallback']);
    // routes/web.php
});
Route::post('auth/google/logout', [GoogleController::class, 'logout'])->name('google.logout');


// --- Authenticated Routes (Profile) ---
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// --- Admin Routes (Protected by Auth & Verified) ---
Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {

    // Manajemen Survei
    Route::resource('surveys', SurveyController::class);

    // Manajemen Pertanyaan (Nested Resource)
    Route::resource('surveys.questions', QuestionController::class)->except(['index']);

    // Ekspor Data
    Route::get('surveys/{survey}/export', [SurveyController::class, 'export'])->name('surveys.export');

    // Fitur Analisis AI Gemini
    // Menggunakan POST karena fetch dari React mengirimkan data (meskipun kosong)
    Route::post('surveys/{survey}/analyze', [AiAnalysisController::class, 'analyze'])->name('surveys.analyze');
    Route::post('surveys/{survey}/save-analysis', [AiAnalysisController::class, 'store'])->name('surveys.save-analysis');
    Route::get('analysis/{analysis}/pdf', [AiAnalysisController::class, 'exportPdf'])->name('surveys.analysis.pdf');
});

require __DIR__ . '/auth.php';
