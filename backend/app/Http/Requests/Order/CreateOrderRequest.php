<?php

namespace App\Http\Requests\Order;

use App\Enums\Order\DeliveryType;
use App\Services\Fraud\FraudDetectionService;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateOrderRequest extends FormRequest
{

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => ['required'],

            'last_name' => ['required'],

            'phone_number' => ['required'],

            'wilaya_id' => ['required', 'exists:wilayas,id'],

            'commune_id' => ['nullable', 'exists:communes,id'],

            'provider_wilaya_id' => ['nullable', 'integer'],

            'provider_commune_id' => ['nullable', 'integer'],

            'delivery_type' => ['nullable', Rule::in(array_column(DeliveryType::cases(), 'value'))],

            'delivery_price' => ['nullable', 'integer', 'min:0'],

            'note' => ['nullable', 'string'],

            'items' => ['required', 'array', 'min:1'],

            'items.*.product_id' => ['required', 'exists:products,id'],

            'items.*.variant' => ['nullable', 'string', 'max:255'],

            'items.*.quantity' => ['required', 'integer', 'min:1'],

            'fingerprint' => ['nullable', 'string', 'max:128'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        app(FraudDetectionService::class)->handleValidationFailure($this, $this->only([
            'phone_number',
            'provider_wilaya_id',
            'provider_commune_id',
            'fingerprint',
        ]));

        parent::failedValidation($validator);
    }
}
