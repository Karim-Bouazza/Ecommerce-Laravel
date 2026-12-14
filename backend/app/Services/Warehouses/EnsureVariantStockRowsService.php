<?php

namespace App\Services\Warehouses;

use App\Models\Catalog\Product;
use App\Models\Inventory\Stock;
use Illuminate\Support\Facades\DB;

class EnsureVariantStockRowsService
{
    public function execute(Product $product, int $warehouseId): void
    {
        $product->loadMissing('variants');

        if ($product->variants->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($product, $warehouseId): void {
            Product::query()->whereKey($product->id)->lockForUpdate()->first();

            $existing = Stock::query()
                ->where('warehouse_id', $warehouseId)
                ->where('product_id', $product->id)
                ->whereNotNull('product_variant_id')
                ->pluck('product_variant_id')
                ->all();

            foreach ($product->variants as $variant) {
                if (in_array($variant->id, $existing, true)) {
                    continue;
                }

                Stock::create([
                    'warehouse_id' => $warehouseId,
                    'product_id' => $product->id,
                    'product_variant_id' => $variant->id,
                    'quantite_interne' => 0,
                ]);
            }
        });
    }
}
