<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $generated = DB::getDriverName() === 'sqlite' ? 'virtualAs' : 'storedAs';

        Schema::table('warehouse_product', function (Blueprint $table) use ($generated) {
            $table->foreignId('product_variant_id')
                ->nullable()
                ->after('product_id')
                ->constrained('product_variants')
                ->cascadeOnDelete();

            $table->unsignedBigInteger('variant_key')
                ->{$generated}('COALESCE(product_variant_id, 0)')
                ->after('product_variant_id');
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->unique(['warehouse_id', 'product_id', 'variant_key'], 'warehouse_product_stock_unique');
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropUnique(['warehouse_id', 'product_id']);
        });
    }

    public function down(): void
    {
        DB::table('warehouse_product')->whereNotNull('product_variant_id')->delete();

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->unique(['warehouse_id', 'product_id']);
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropUnique('warehouse_product_stock_unique');
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropColumn('variant_key');
            $table->dropConstrainedForeignId('product_variant_id');
        });
    }
};
