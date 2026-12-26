<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('warehouse_product', 'product_variant_id')) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->unsignedBigInteger('product_variant_id')->nullable()->after('product_id');
            });
        }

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

        if (! $this->hasVariantForeignKey()) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->foreign('product_variant_id')
                    ->references('id')
                    ->on('product_variants')
                    ->cascadeOnDelete();
            });
        }

        if (Schema::hasIndex('warehouse_product', 'warehouse_product_warehouse_id_product_id_unique')) {
            Schema::table('warehouse_product', function (Blueprint $table) {
                $table->dropUnique(['warehouse_id', 'product_id']);
            });
        }
    }

    public function down(): void
    {
        DB::table('warehouse_product')->whereNotNull('product_variant_id')->delete();

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->unique(['warehouse_id', 'product_id']);
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropIndex('warehouse_product_warehouse_id_index');
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropForeign(['product_variant_id']);
        });

        Schema::table('warehouse_product', function (Blueprint $table) {
            $table->dropColumn('product_variant_id');
        });
    }

    private function hasVariantForeignKey(): bool
    {
        return collect(Schema::getForeignKeys('warehouse_product'))
            ->contains(fn (array $foreignKey) => $foreignKey['columns'] === ['product_variant_id']);
    }
};
