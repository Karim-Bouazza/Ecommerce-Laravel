<?php

namespace App\States\Order\Transitions;

use App\Enums\Stock\StockMovementType;
use App\Models\Inventory\Warehouse;
use App\Models\Order\Order;
use App\Services\Warehouses\RecordStockMovementService;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Spatie\ModelStates\DefaultTransition;

class DeliverOrder extends DefaultTransition
{
    public function handle(): Order
    {
        $this->writeOutMovements($this->model);

        return parent::handle();
    }

    private function writeOutMovements(Order $order): void
    {
        $fallbackWarehouse = Warehouse::default();

        foreach ($order->items()->with(['warehouse', 'product.variants'])->get() as $item) {
            $warehouse = $item->warehouse ?? $fallbackWarehouse;

            if (! $warehouse || ! $item->product_id || $item->quantity <= 0) {
                continue;
            }

            $variantId = null;

            if ($item->product && $item->product->variants->isNotEmpty()) {
                $variantId = $this->matchVariantId($item->product->variants, $item->variant);

                if ($variantId === null) {
                    Log::warning('Livraison : variante introuvable, stock non mis à jour.', [
                        'order_id' => $order->id,
                        'product_id' => $item->product_id,
                        'variant' => $item->variant,
                    ]);

                    continue;
                }
            }

            app(RecordStockMovementService::class)->execute(
                $warehouse,
                $item->product_id,
                StockMovementType::Out,
                $item->quantity,
                $variantId,
            );
        }
    }

    private function matchVariantId(Collection $variants, ?string $label): ?int
    {
        $needle = mb_strtolower(trim((string) $label));

        if ($needle === '') {
            return null;
        }

        return $variants->first(fn ($variant) => mb_strtolower(trim($variant->label)) === $needle)?->id;
    }
}
