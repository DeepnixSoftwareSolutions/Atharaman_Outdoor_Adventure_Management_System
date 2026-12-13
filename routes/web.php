<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================================================
// PUBLIC WEBSITE
// ============================================================================
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('home');

// Locations
Route::get(
    '/locations',
    fn () => Inertia::render('Public/Locations')
)->name('locations');

Route::get(
    '/locations/{id}',
    fn ($id) => Inertia::render(
        'Public/LocationDetails',
        [
            'locationId' => (int) $id
        ]
    )
)->name('locations.show');

// Guides
Route::get(
    '/guides',
    fn () => Inertia::render('Public/Guides')
)->name('guides');

Route::get(
    '/guides/{id}',
    fn ($id) => Inertia::render(
        'Public/GuideDetails',
        [
            'guideId' => (int) $id
        ]
    )
)->name('guides.show');

// Hotels
Route::get(
    '/hotels',
    fn () => Inertia::render('Public/Hotels')
)->name('hotels');

Route::get(
    '/hotels/{id}',
    fn ($id) => Inertia::render(
        'Public/HotelDetails',
        [
            'hotelId' => (int) $id
        ]
    )
)->name('hotels.show');

// Vehicles
Route::get(
    '/vehicles',
    fn () => Inertia::render('Public/Vehicles')
)->name('vehicles');

Route::get(
    '/vehicles/{id}',
    fn ($id) => Inertia::render(
        'Public/VehicleDetails',
        [
            'vehicleId' => (int) $id
        ]
    )
)->name('vehicles.show');


// Shop Items
Route::get(
    '/shop-items',
    fn () => Inertia::render('Public/ShopItems')
)->name('shop-items');

Route::get(
    '/shop-items/{id}',
    fn ($id) => Inertia::render(
        'Public/ShopItemDetails',
        [
            'shopItemId' => (int) $id
        ]
    )
)->name('shop-items.show');

// ============================================================================
// ACCOUNT & PROFILE
// ============================================================================
Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get(
        '/saved',
        fn () => Inertia::render('Profile/Saved')
    )->name('saved');

    // Provider Dashboard
    Route::get(
        '/provider',
        function () {

            $user =
                request()->user();


            abort_if(
                $user->role === 'admin',
                403
            );


            abort_unless(
                $user
                    ->roles()
                    ->exists(),
                403,
                'You do not currently hold a business role.'
            );


            return Inertia::render(
                'Provider/Dashboard'
            );
        }
    )->name(
        'provider.dashboard'
    );


    Route::get(
        '/provider/guide',
        function () {

            abort_unless(
                request()
                    ->user()
                    ->hasRole(
                        'guide'
                    ),
                403,
                'You do not have the Guide role.'
            );


            return Inertia::render(
                'Provider/GuideDashboard'
            );
        }
    )->name(
        'provider.guide'
    );


    Route::get(
        '/provider/hotels',
        function () {

            abort_unless(
                request()
                    ->user()
                    ->hasRole(
                        'hotel_owner'
                    ),
                403,
                'You do not have the Hotel Owner role.'
            );


            return Inertia::render(
                'Provider/HotelDashboard'
            );
        }
    )->name(
        'provider.hotels'
    );


    Route::get(
        '/provider/shops',
        function () {

            abort_unless(
                request()
                    ->user()
                    ->hasRole(
                        'shop_owner'
                    ),
                403,
                'You do not have the Shop Owner role.'
            );


            return Inertia::render(
                'Provider/ShopDashboard'
            );
        }
    )->name(
        'provider.shops'
    );


    Route::get(
        '/provider/vehicles',
        function () {

            abort_unless(
                request()
                    ->user()
                    ->hasRole(
                        'vehicle_owner'
                    ),
                403,
                'You do not have the Vehicle Owner role.'
            );


            return Inertia::render(
                'Provider/VehicleDashboard'
            );
        }
    )->name(
        'provider.vehicles'
    );
});

// ============================================================================
// ADMIN DASHBOARD
// ============================================================================
Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get(
            '/',
            fn () => Inertia::render('Admin/Dashboard')
        )->name('dashboard');

        Route::get(
            '/locations',
            fn () => Inertia::render('Admin/Locations')
        )->name('locations');

        Route::get(
            '/hotels',
            fn () => Inertia::render(
                'Admin/ManageEntities',
                ['entityType' => 'hotels']
            )
        )->name('hotels');

        Route::get(
            '/guides',
            fn () => Inertia::render(
                'Admin/ManageEntities',
                ['entityType' => 'guides']
            )
        )->name('guides');

        Route::get(
            '/vehicles',
            fn () => Inertia::render(
                'Admin/ManageEntities',
                ['entityType' => 'vehicles']
            )
        )->name('vehicles');

        Route::get(
            '/shops',
            fn () => Inertia::render(
                'Admin/ManageEntities',
                ['entityType' => 'shops']
            )
        )->name('shops');

        Route::get(
            '/shop-items',
            fn () => Inertia::render('Admin/ShopItems')
        )->name('shop-items');

        Route::get(
            '/users',
            fn () => Inertia::render('Admin/Users')
        )->name('users');

        Route::get(
            '/requests',
            fn () => Inertia::render('Admin/RoleRequests')
        )->name('requests');

        Route::get(
            '/providers/guides',
            fn () => Inertia::render(
                'Admin/ProviderDirectory',
                [
                    'providerType' => 'guides',
                ]
            )
        )->name('providers.guides');

        Route::get(
            '/providers/hotel-owners',
            fn () => Inertia::render(
                'Admin/ProviderDirectory',
                [
                    'providerType' => 'hotel_owners',
                ]
            )
        )->name('providers.hotel-owners');

        Route::get(
            '/providers/shop-owners',
            fn () => Inertia::render(
                'Admin/ProviderDirectory',
                [
                    'providerType' => 'shop_owners',
                ]
            )
        )->name('providers.shop-owners');

        Route::get(
            '/providers/vehicle-owners',
            fn () => Inertia::render(
                'Admin/ProviderDirectory',
                [
                    'providerType' => 'vehicle_owners',
                ]
            )
        )->name('providers.vehicle-owners');

        Route::get(
            '/reviews',
            fn () => Inertia::render('Admin/Reviews')
        )->name('reviews');
    });

require __DIR__.'/auth.php';
