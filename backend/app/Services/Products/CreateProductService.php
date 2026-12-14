<?php

namespace App\Services\Products;

use App\Data\Catalog\StoreProductData;
use App\Models\Catalog\Product;
use App\Models\Inventory\Stock;
use App\Models\Inventory\Warehouse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateProductService
{
    public function execute(StoreProductData $data): Product
    {
        $warehouse = $this->warehouseForInitialStock($data);

        return DB::transaction(function () use ($data, $warehouse): Product {
            $product = Product::create([
                'category_id' => $data->category_id,
                'sku' => $data->sku,
                'name' => $data->name,
                'description' => $data->description,
                'short_description' => $data->short_description,
                'purchase_price' => $data->purchase_price,
                'price' => $data->price,
                'compare_price' => $data->compare_price,
                'is_active' => $data->is_active,
                'is_new' => $data->is_new,
            ]);

            foreach ([1, 2, 3, 4] as $imageNumber) {
                $product->setImage($data->{"image_{$imageNumber}"}, "image_{$imageNumber}");
            }

            foreach ($data->specs as $index => $spec) {
                $product->specs()->create([
                    'label' => $spec->label,
                    'value' => $spec->value,
                    'sort_order' => $index,
                ]);
            }

            foreach ($data->variants as $index => $variant) {
                $created = $product->variants()->create([
                    'label' => $variant->label,
                    'sort_order' => $index,
                ]);

                if ($variant->stock > 0) {
                    Stock::create([
                        'warehouse_id' => $warehouse->id,
                        'product_id' => $product->id,
                        'product_variant_id' => $created->id,
                        'quantite_interne' => $variant->stock,
                    ]);
                }
            }

            return $product;
        });
    }

    private function warehouseForInitialStock(StoreProductData $data): ?Warehouse
    {
        $needsStock = collect($data->variants)->contains(fn ($variant) => $variant->stock > 0);

        if (! $needsStock) {
            return null;
        }

        $warehouse = Warehouse::default();

        if (! $warehouse) {
            throw ValidationException::withMessages([
                'variants' => 'Créez un entrepôt avant de saisir un stock initial.',
            ]);
        }

        return $warehouse;
    }
}
