<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasIndex('warehouse_product', 'warehouse_product_warehouse_id_index')) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->index('warehouse_id', 'warehouse_product_warehouse_id_index');
            });
        }

        if (Schema::hasIndex('warehouse_product', 'warehouse_product_stock_unique')) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->dropUnique('warehouse_product_stock_unique');
            });
        }

        if (Schema::hasColumn('warehouse_product', 'variant_key')) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->dropColumn('variant_key');
            });
        }
    }

    public function down(): void {}
};
