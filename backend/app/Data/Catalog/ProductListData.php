<?php

namespace App\Data\Catalog;

use App\Models\Catalog\Product;
use Spatie\LaravelData\Data;

class ProductListData extends Data
{
    public function __construct(
        public int $id,
        public ?string $image,
        public ?string $category,
        public string $name,
        public ?string $sku,
        public mixed $purchase_price,
        public mixed $price,
        public mixed $is_active,
        public bool $has_variants,
    ) {}

    public static function fromProduct(Product $product): self
    {
        return new self(
            id: $product->id,
            image: $product->mediaUrl('image_1'),
            category: $product->category?->name,
            name: $product->name,
            sku: $product->sku,
            purchase_price: $product->purchase_price,
            price: $product->price,
            is_active: $product->is_active,
            has_variants: $product->hasVariants(),
        );
    }
}
