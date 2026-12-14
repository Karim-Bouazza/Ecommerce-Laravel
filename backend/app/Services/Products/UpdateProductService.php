<?php

namespace App\Services\Products;

use App\Data\Catalog\UpdateProductData;
use App\Models\Catalog\Product;
use App\Models\Inventory\Stock;
use Illuminate\Validation\ValidationException;
use Spatie\LaravelData\Optional;

class UpdateProductService
{
    public function execute(Product $product, UpdateProductData $data): Product
    {
        if (! $data->variants instanceof Optional) {
            $this->syncVariants($product, $data->variants);
        }

        $product->update($data->only(
            'category_id',
            'sku',
            'name',
            'description',
            'short_description',
            'purchase_price',
            'price',
            'compare_price',
            'is_active',
            'is_new',
        )->toArray());

        foreach ([1, 2, 3, 4] as $imageNumber) {
            $collection = "image_{$imageNumber}";
            $upload = $data->{$collection};

            if ($upload !== null) {
                $product->setImage($upload, $collection);
            } elseif (in_array($imageNumber, $data->remove_images)) {
                $product->removeImage($collection);
            }
        }

        if (! $data->specs instanceof Optional) {
            $product->specs()->delete();

            foreach ($data->specs as $index => $spec) {
                $product->specs()->create([
                    'label' => $spec->label,
                    'value' => $spec->value,
                    'sort_order' => $index,
                ]);
            }
        }

        return $product;
    }

    private function syncVariants(Product $product, array $labels): void
    {
        $wanted = collect($labels)
            ->map(fn ($label) => trim((string) $label))
            ->filter()
            ->unique(fn ($label) => mb_strtolower($label))
            ->values();

        $existing = $product->variants()->get()->keyBy(fn ($variant) => mb_strtolower($variant->label));
        $removed = $existing->diffKeys($wanted->keyBy(fn ($label) => mb_strtolower($label)));

        $hasStock = $removed->isNotEmpty() && Stock::query()
            ->whereIn('product_variant_id', $removed->pluck('id'))
            ->where('quantite_interne', '>', 0)
            ->exists();

        if ($hasStock) {
            throw ValidationException::withMessages([
                'variants' => 'Remettez le stock de la variante à 0 avant de la supprimer.',
            ]);
        }

        if ($existing->isEmpty() && $wanted->isNotEmpty()) {
            $productRows = Stock::query()->where('product_id', $product->id)->whereNull('product_variant_id');

            if ((clone $productRows)->where('quantite_interne', '>', 0)->exists()) {
                throw ValidationException::withMessages([
                    'variants' => 'Mettez le stock du produit à 0 avant d\'ajouter des variantes.',
                ]);
            }

            $productRows->delete();
        }

        $removed->each->delete();

        foreach ($wanted as $index => $label) {
            $variant = $existing->get(mb_strtolower($label));

            if ($variant) {
                $variant->update(['label' => $label, 'sort_order' => $index]);
            } else {
                $product->variants()->create(['label' => $label, 'sort_order' => $index]);
            }
        }
    }
}
