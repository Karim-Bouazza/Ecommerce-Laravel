<?php

namespace App\Data\Inventory;

use App\Models\Catalog\Product;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Optional;

class StockData extends Data
{
    public function __construct(
        public int $id,
        public string $name,
        public ?string $image,
        public int $stock_interne,
        public int $stock_reserve,
        public int $stock_en_livraison,
        public int $stock_en_retour,
        public int $confirme_sans_stock,
        public int $vendu,
        public mixed $purchase_price,
        public int|float|null $valeur_du_stock,
        public int|float $valeur_en_livraison,
        public bool $has_variants,
        public array|Optional $variants = new Optional(),
    ) {}

    public static function fromProduct(Product $product, array|Optional $variants = new Optional()): self
    {
        return new self(
            id: $product->id,
            name: $product->name,
            image: $product->mediaUrl('image_1'),
            stock_interne: $product->stock_interne,
            stock_reserve: $product->stock_reserve,
            stock_en_livraison: $product->stock_en_livraison,
            stock_en_retour: $product->stock_en_retour,
            confirme_sans_stock: $product->confirme_sans_stock,
            vendu: $product->vendu,
            purchase_price: $product->purchase_price,
            valeur_du_stock: $product->valeur_du_stock,
            valeur_en_livraison: $product->valeur_en_livraison,
            has_variants: $product->hasVariants(),
            variants: $variants,
        );
    }
}
