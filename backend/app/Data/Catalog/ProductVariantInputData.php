<?php

namespace App\Data\Catalog;

use Spatie\LaravelData\Data;

class ProductVariantInputData extends Data
{
    public function __construct(
        public string $label,
        public int $stock = 0,
    ) {}
}
