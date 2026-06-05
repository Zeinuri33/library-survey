<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Facades\Session;

class GoogleController extends Controller
{

    public function redirectToGoogle()
    {
        // Tambahkan parameter setScopes dan with agar Google selalu memunculkan pilihan akun
        return Socialite::driver('google')
            ->with(['prompt' => 'select_account'])
            ->redirect();
    }

    // 2. Menangkap data dari Google setelah login sukses
    public function handleGoogleCallback()
    {
        try {
            $user = Socialite::driver('google')->user();

            // Simpan data Google ke dalam Session
            // agar bisa digunakan di form survei tanpa harus simpan ke DB User dulu
            Session::put('google_user', [
                'name' => $user->getName(),
                'email' => $user->getEmail(),
                'avatar' => $user->getAvatar(),
            ]);

            // Arahkan kembali ke halaman survei yang sedang dibuka
            // return redirect()->intended();
            return redirect()->intended(route('home'));
        } catch (\Exception $e) {
            return redirect('/')->with('error', 'Gagal login dengan Google.');
        }
    }


    // app/Http/Controllers/Auth/GoogleController.php
    public function logout()
    {
        // Hapus data user google dari session
        session()->forget('google_user');

        // Opsional: Hapus session intended jika ada
        session()->forget('url.intended');
        // Siram semua session agar benar-benar bersih
        session()->flush();
        return redirect()->route('home')->with('success', 'Berhasil keluar dari akun Google.');
    }
}
