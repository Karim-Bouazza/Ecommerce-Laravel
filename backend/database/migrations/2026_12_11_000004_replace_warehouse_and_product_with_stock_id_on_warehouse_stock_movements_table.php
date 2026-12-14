<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->unsignedBigInteger('stock_id')->nullable()->after('id');
        });

        $this->fillStockId();

        $missing = DB::table('warehouse_stock_movements')
            ->whereNull('stock_id')
            ->select('warehouse_id', 'product_id')
            ->distinct()
            ->get();

        foreach ($missing as $pair) {
            DB::table('stocks')->insert([
                'warehouse_id' => $pair->warehouse_id,
                'product_id' => $pair->product_id,
                'quantite_interne' => 0,
            ]);
        }

        if ($missing->isNotEmpty()) {
            $this->fillStockId();
        }

        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->dropForeign(['warehouse_id']);
            $table->dropForeign(['product_id']);
            $table->dropIndex(['warehouse_id', 'product_id']);
        });

        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->dropColumn(['warehouse_id', 'product_id']);
        });

        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->unsignedBigInteger('stock_id')->nullable(false)->change();
            $table->foreign('stock_id')->references('id')->on('stocks')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->dropForeign(['stock_id']);
        });

        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->unsignedBigInteger('warehouse_id')->nullable()->after('id');
            $table->unsignedBigInteger('product_id')->nullable()->after('warehouse_id');
        });

        DB::table('warehouse_stock_movements')->update([
            'warehouse_id' => DB::raw('(SELECT s.warehouse_id FROM stocks s WHERE s.id = warehouse_stock_movements.stock_id)'),
            'product_id' => DB::raw('(SELECT s.product_id FROM stocks s WHERE s.id = warehouse_stock_movements.stock_id)'),
        ]);

        Schema::table('warehouse_stock_movements', function (Blueprint $table) {
            $table->unsignedBigInteger('warehouse_id')->nullable(false)->change();
            $table->unsignedBigInteger('product_id')->nullable(false)->change();
            $table->foreign('warehouse_id')->references('id')->on('warehouses')->cascadeOnDelete();
            $table->foreign('product_id')->references('id')->on('products')->cascadeOnDelete();
            $table->index(['warehouse_id', 'product_id']);
            $table->dropColumn('stock_id');
        });
    }

    private function fillStockId(): void
    {
        DB::table('warehouse_stock_movements')->whereNull('stock_id')->update([
            'stock_id' => DB::raw(
                '(SELECT MIN(s.id) FROM stocks s'
                .' WHERE s.warehouse_id = warehouse_stock_movements.warehouse_id'
                .' AND s.product_id = warehouse_stock_movements.product_id'
                .' AND s.product_variant_id IS NULL)'
            ),
        ]);
    }
};
