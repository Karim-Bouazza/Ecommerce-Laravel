<?php

namespace App\Services\Warehouses;

use App\Enums\Stock\StockMovementType;
use App\Models\Catalog\ProductVariant;
use App\Models\Inventory\Stock;
use App\Models\Inventory\Warehouse;
use App\Models\Inventory\WarehouseStockMovement;
use RuntimeException;

class RecordStockMovementService
{
    public function execute(
        Warehouse $warehouse,
        int $productId,
        StockMovementType $type,
        int $quantity,
        ?int $variantId = null,
    ): WarehouseStockMovement {
        if ($variantId === null && ProductVariant::where('product_id', $productId)->exists()) {
            throw new RuntimeException('Ce produit a des variantes : gérez son stock depuis la page Stock.');
        }

        $row = Stock::lockRow($warehouse->id, $productId, $variantId);

        return $this->record($row->id, (int) $row->quantite_interne, $type, $quantity);
    }

    public function executeOnStock(int $stockId, StockMovementType $type, int $quantity): WarehouseStockMovement
    {
        $row = Stock::query()->whereKey($stockId)->lockForUpdate()->firstOrFail();

        return $this->record($row->id, (int) $row->quantite_interne, $type, $quantity);
    }

    private function record(int $stockId, int $current, StockMovementType $type, int $quantity): WarehouseStockMovement
    {
        $movement = WarehouseStockMovement::create([
            'stock_id' => $stockId,
            'type' => $type,
            'quantity' => $quantity,
        ]);

        Stock::query()
            ->whereKey($stockId)
            ->update(['quantite_interne' => max(0, $current + $movement->signedQuantity())]);

        return $movement;
    }
}
