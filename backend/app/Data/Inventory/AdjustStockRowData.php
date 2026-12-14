<?php

namespace App\Data\Inventory;

use Spatie\LaravelData\Data;

class AdjustStockRowData extends Data
{
    public function __construct(
        public int $adjustment,
    ) {}

    public static function rules(): array
    {
        return [
            'adjustment' => ['required', 'integer'],
        ];
    }
}
