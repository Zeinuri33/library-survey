<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('responses', function (Blueprint $table) {
            $table->string('respondent_name')->nullable()->after('ip_address');
            $table->string('respondent_email')->nullable()->after('respondent_name'); // Untuk NIM/NIS/NIP
            $table->string('respondent_id')->nullable()->after('respondent_email'); // Untuk NIM/NIS/NIP
        });
    }

    public function down()
    {
        Schema::table('responses', function (Blueprint $table) {
            $table->dropColumn(['respondent_name', 'respondent_email', 'respondent_id']);
        });
    }
};
