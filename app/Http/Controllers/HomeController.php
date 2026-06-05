<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

class HomeController extends Controller
{
    public function index()
    {
        // Ambil semua survei yang statusnya 'active'
        $activeSurveys = Survey::where('status', 'active')
            ->orderBy('created_at', 'desc')
            ->get();

        // Hitung total semua partisipasi responden di database
        $totalResponses = Response::count();

        return Inertia::render('Welcome', [
            'canLogin' => Route::has('login'),
            'activeSurveys' => $activeSurveys,
            'stats' => [
                'active_surveys_count' => $activeSurveys->count(),
                'total_responses' => $totalResponses,
            ]
        ]);
    }
}
