<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [

            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',

                Rule::unique(
                    User::class
                )->ignore(
                    $this->user()->id
                ),
            ],

            'phone_number' => [
                'nullable',
                'string',
                'max:30',
            ],

            'nic_passport_number' => [
                'nullable',
                'string',
                'max:100',

                Rule::unique(
                    User::class,
                    'nic_passport_number'
                )->ignore(
                    $this->user()->id
                ),
            ],

            'residential_address' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'date_of_birth' => [
                'nullable',
                'date',
                'before:-18 years',
                'after:-100 years',
            ],

            'gender' => [
                'nullable',
                'in:male,female,other,prefer_not_to_say',
            ],

            /*
            |--------------------------------------------------------------------------
            | TRAVELLER PROFILE
            |--------------------------------------------------------------------------
            */

            'country' => [
                'nullable',
                'string',
                'max:255',
            ],

        ];
    }
}