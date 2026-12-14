<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::rename('warehouse_product', 'stocks');
    }

    public function down(): void
    {
        Schema::rename('stocks', 'warehouse_product');
    }
};
