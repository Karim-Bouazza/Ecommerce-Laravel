<?php

namespace App\Services\Warehouses;

use App\Enums\Stock\StockMovementType;
use App\Models\Inventory\Stock;
use Illuminate\Support\Facades\DB;

class AdjustStockRowService
{
    public function execute(Stock $stock, int $adjustment): void
    {
        DB::transaction(function () use ($stock, $adjustment): void {
            $row = Stock::query()->whereKey($stock->id)->lockForUpdate()->firstOrFail();

            $current = (int) $row->quantite_interne;
            $delta = max(0, $current + $adjustment) - $current;

            if ($delta !== 0) {
                app(RecordStockMovementService::class)->executeOnStock(
                    $row->id,
                    $delta > 0 ? StockMovementType::In : StockMovementType::Out,
                    abs($delta),
                );
            }
        });
    }
}
