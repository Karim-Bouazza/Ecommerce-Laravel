<?php

namespace App\Models\Inventory;

use App\Models\Catalog\Product;
use App\Models\Delivery\Wilaya;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Warehouse extends Model
{
    protected $fillable = [
        'name',
        'phone',
        'remark',
        'address',
        'all_wilayas',
        'all_products',
        'active',
    ];

    protected $casts = [
        'all_wilayas' => 'boolean',
        'all_products' => 'boolean',
        'active' => 'boolean',
    ];

    public function wilayas(): BelongsToMany
    {
        return $this->belongsToMany(Wilaya::class, 'warehouse_wilaya');
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'stocks');
    }

    public function stockMovements(): HasManyThrough
    {
        return $this->hasManyThrough(WarehouseStockMovement::class, Stock::class, 'warehouse_id', 'stock_id');
    }

    public function outgoingTransfers(): HasMany
    {
        return $this->hasMany(WarehouseTransfer::class, 'from_warehouse_id');
    }

    public function incomingTransfers(): HasMany
    {
        return $this->hasMany(WarehouseTransfer::class, 'to_warehouse_id');
    }

    /**
     * The "Default" warehouse (seeded once, see the seed_default_warehouse
     * migration) always takes priority when a single fallback warehouse is needed.
     */
    public static function default(): ?self
    {
        return static::query()
            ->orderByRaw("(name = 'Default') desc")
            ->orderBy('id')
            ->first();
    }
}
