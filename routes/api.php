<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\RoleRequestController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\GuideController;
use App\Http\Controllers\Api\GuidePortfolioController;
use App\Http\Controllers\Api\AccommodationController;
use App\Http\Controllers\Api\RestaurantController;
use App\Http\Controllers\Api\VehicleController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\PublicCatalogController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\VendorSettingsController;
use App\Http\Controllers\Api\InteractionController;

// --------------------------------------------------------
// Public Catalog & Browsing (No Auth Required)
// --------------------------------------------------------
Route::prefix('catalog')->group(function () {
    Route::get('/locations', [PublicCatalogController::class, 'getLocations']);
    Route::get('/locations/{id}/nearby', [PublicCatalogController::class, 'nearbyLocationBundle']);
    Route::get('/locations/{location}/nearby-locations', [PublicCatalogController::class, 'getNearbyLocations']);
    Route::get('/locations/{id}', [PublicCatalogController::class, 'showLocation']);

    Route::get('/accommodations', [PublicCatalogController::class, 'getAccommodations']);
    Route::get('/accommodations/{id}/nearby-locations', [PublicCatalogController::class, 'getAccommodationNearbyLocations',]);
    Route::get('/accommodations/{id}', [PublicCatalogController::class, 'showAccommodation']);

    Route::get('/restaurants', [PublicCatalogController::class, 'getRestaurants']);
    Route::get('/restaurants/{id}/nearby-locations', [PublicCatalogController::class, 'getRestaurantNearbyLocations']);
    Route::get('/restaurants/{id}', [PublicCatalogController::class, 'showRestaurant']);

    Route::get('/guides', [PublicCatalogController::class, 'getGuides']);
    Route::get('/guides/{id}', [PublicCatalogController::class, 'showGuide']);

    Route::get('/vehicles', [PublicCatalogController::class, 'getVehicles']);
    Route::get('/vehicles/{id}', [PublicCatalogController::class, 'showVehicle']);

    Route::get('/shops/{id}', [PublicCatalogController::class, 'showShop']);

    Route::get('/shop-items', [PublicCatalogController::class, 'getShopItems']);
    Route::get('/shop-items/{id}', [PublicCatalogController::class, 'showShopItem']);
});

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    // CURRENT USER
    Route::get('/user', function (Request $request) {
        return $request->user()->load([
            'roles:id,name,display_name',
            'businessProfiles.role:id,name,display_name',
        ]);
    });

    // --------------------------------------------------------
    // Traveller Listing Interactions
    // --------------------------------------------------------

    Route::get(
        '/interactions/bookmarks',
        [
            InteractionController::class,
            'bookmarks'
        ]
    );

    Route::get(
        '/interactions/{entityType}/{id}/status',
        [
            InteractionController::class,
            'status'
        ]
    );

    Route::post(
        '/interactions/{entityType}/{id}/bookmark',
        [
            InteractionController::class,
            'bookmark'
        ]
    );

    Route::delete(
        '/interactions/{entityType}/{id}/bookmark',
        [
            InteractionController::class,
            'unbookmark'
        ]
    );

    Route::post(
        '/interactions/{entityType}/{id}/contact/{contactType}',
        [
            InteractionController::class,
            'revealContact'
        ]
    );

    // Role Requests
    Route::post('/role-requests', [RoleRequestController::class, 'submitRequest']);
    Route::get('/my-role-requests', [RoleRequestController::class, 'myRequests']);

    // Reviews
    Route::post(
        '/reviews/{entityType}/{id}',
        [
            ReviewController::class,
            'store'
        ]
    );

    // Vendor Business Profiles
    Route::get('/vendor/business-profiles', [VendorSettingsController::class, 'index']);
    Route::put('/vendor/business-profiles/{roleName}', [VendorSettingsController::class, 'updateProfile']);
    Route::delete('/vendor/business-profiles/{roleName}', [VendorSettingsController::class, 'resignRole']);

    // --------------------------------------------------------
    // Vendor Portfolio Management (Self CRUD)
    // --------------------------------------------------------
    // Accommodations
    Route::get('/vendor/accommodations', [AccommodationController::class, 'myAccommodations']);
    Route::post('/vendor/accommodations', [AccommodationController::class, 'store']);
    Route::put('/vendor/accommodations/{id}', [AccommodationController::class, 'update']);
    Route::delete('/vendor/accommodations/{id}', [AccommodationController::class, 'destroy']);

    // Restaurants & Cafes
    Route::get('/vendor/restaurants', [RestaurantController::class, 'myRestaurants']);
    Route::post('/vendor/restaurants', [RestaurantController::class, 'store']);
    Route::put('/vendor/restaurants/{id}', [RestaurantController::class, 'update']);
    Route::delete('/vendor/restaurants/{id}', [RestaurantController::class, 'destroy']);

    // Restaurant Menu Items
    Route::get('/vendor/restaurants/{restaurantId}/menu-items', [RestaurantController::class, 'myMenuItems']);
    Route::post('/vendor/restaurants/{restaurantId}/menu-items', [RestaurantController::class, 'storeMenuItem']);
    Route::put('/vendor/restaurants/{restaurantId}/menu-items/{itemId}', [RestaurantController::class, 'updateMenuItem']);
    Route::delete('/vendor/restaurants/{restaurantId}/menu-items/{itemId}', [RestaurantController::class, 'destroyMenuItem']);

    // Guides
    Route::get('/vendor/guide', [GuideController::class, 'myGuide']);
    Route::post('/vendor/guide', [GuideController::class, 'store']);
    Route::put('/vendor/guide/{id}', [GuideController::class, 'update']);
    Route::delete('/vendor/guide/{id}', [GuideController::class, 'destroy']);

    // Guide Portfolio: Trips, Gallery, Calendar & Incoming Bookings
    Route::get('/vendor/guide/trips', [GuidePortfolioController::class, 'myTrips']);
    Route::post('/vendor/guide/trips', [GuidePortfolioController::class, 'storeTrip']);
    Route::delete('/vendor/guide/trips/{tripId}', [GuidePortfolioController::class, 'destroyTrip']);

    Route::get('/vendor/guide/gallery', [GuidePortfolioController::class, 'myGallery']);
    Route::post('/vendor/guide/gallery', [GuidePortfolioController::class, 'storeGalleryPhoto']);
    Route::delete('/vendor/guide/gallery/{photoId}', [GuidePortfolioController::class, 'destroyGalleryPhoto']);

    Route::get('/vendor/guide/calendar', [GuidePortfolioController::class, 'myCalendar']);
    Route::post('/vendor/guide/calendar/toggle', [GuidePortfolioController::class, 'toggleBlockedDate']);

    Route::get('/vendor/guide/bookings', [GuidePortfolioController::class, 'incomingBookings']);
    Route::patch('/vendor/guide/bookings/{bookingId}/respond', [GuidePortfolioController::class, 'respondBooking']);

    // Traveler Guide Booking Requests
    Route::post('/guides/{guideId}/booking-requests', [GuidePortfolioController::class, 'storeBooking']);
    Route::get('/my-guide-bookings', [GuidePortfolioController::class, 'myBookings']);
    Route::patch('/my-guide-bookings/{bookingId}/cancel', [GuidePortfolioController::class, 'cancelBooking']);

    // Vehicles
    Route::get('/vendor/vehicles', [VehicleController::class, 'myVehicles']);
    Route::post('/vendor/vehicles', [VehicleController::class, 'store']);
    Route::put('/vendor/vehicles/{id}', [VehicleController::class, 'update']);
    Route::delete('/vendor/vehicles/{id}', [VehicleController::class, 'destroy']);

    // Shops
    Route::get('/vendor/shops', [ShopController::class, 'myShops']);
    Route::post('/vendor/shops', [ShopController::class, 'store']);
    Route::put('/vendor/shops/{id}', [ShopController::class, 'update']);
    Route::delete('/vendor/shops/{id}', [ShopController::class, 'destroy']);

    // Shop Items
    Route::get('/vendor/shops/{shopId}/items', [ShopController::class, 'myItems']);
    Route::post('/vendor/shops/{shopId}/items', [ShopController::class, 'storeItem']);
    Route::put('/vendor/shops/{shopId}/items/{itemId}', [ShopController::class, 'updateItem']);
    Route::delete('/vendor/shops/{shopId}/items/{itemId}', [ShopController::class, 'destroyItem']);
    
    // --------------------------------------------------------
    // System Administration
    // --------------------------------------------------------
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/stats', [AdminDashboardController::class, 'stats']);

        // Service Provider / BusinessProfile
        Route::get('/providers/guides', [AdminDashboardController::class, 'guideProviders']);
        Route::get('/providers/accommodation-owners', [AdminDashboardController::class, 'accommodationOwners']);
        Route::get('/providers/restaurant-owners', [AdminDashboardController::class, 'restaurantOwners']);
        Route::get('/providers/shop-owners', [AdminDashboardController::class, 'shopOwners']);
        Route::get('/providers/vehicle-owners', [AdminDashboardController::class, 'vehicleOwners']);
        Route::get('/business-profiles/{id}', [AdminDashboardController::class, 'businessProfile']);

        // User Management
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users', [AdminUserController::class, 'store']);
        Route::get('/users/{user}', [AdminUserController::class, 'show']);
        Route::put('/users/{user}', [AdminUserController::class, 'update']);
        Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);

        // Direct Business Role Management
        Route::post('/users/{user}/business-roles', [AdminUserController::class, 'grantBusinessRole']);
        Route::delete('/users/{user}/business-roles/{roleName}', [AdminUserController::class, 'revokeBusinessRole']);
        Route::put('/business-profiles/{businessProfile}', [AdminUserController::class, 'updateBusinessProfile']);

        // Role Management
        Route::get('/role-requests', [RoleRequestController::class, 'index']);
        Route::patch('/role-requests/{id}', [RoleRequestController::class, 'reviewRequest']);

        // Location Management
        Route::get('/locations', [LocationController::class, 'index']);
        Route::get('/locations/{id}', [LocationController::class, 'show']);
        Route::post('/locations', [LocationController::class, 'store']);
        Route::put('/locations/{id}', [LocationController::class, 'update']);
        Route::delete('/locations/{id}', [LocationController::class, 'destroy']);

        // Guide Management
        Route::get('/guides', [GuideController::class, 'adminIndex']);
        Route::get('/guides/{id}', [GuideController::class, 'adminShow']);
        Route::post('/guides', [GuideController::class, 'adminStore']);
        Route::put('/guides/{id}', [GuideController::class, 'adminUpdate']);
        Route::delete('/guides/{id}', [GuideController::class, 'adminDestroy']);
        
        // Accommodation Management
        Route::get('/accommodations', [AccommodationController::class, 'adminIndex']);
        Route::get('/accommodations/{id}',[AccommodationController::class, 'adminShow']);
        Route::post('/accommodations', [AccommodationController::class, 'adminStore']);
        Route::put('/accommodations/{id}', [AccommodationController::class, 'adminUpdate']);
        Route::delete('/accommodations/{id}', [AccommodationController::class, 'adminDestroy']);

        // Restaurant & Cafe Management
        Route::get('/restaurants', [RestaurantController::class, 'adminIndex']);
        Route::get('/restaurants/{id}', [RestaurantController::class, 'adminShow']);
        Route::post('/restaurants', [RestaurantController::class, 'adminStore']);
        Route::put('/restaurants/{id}', [RestaurantController::class, 'adminUpdate']);
        Route::delete('/restaurants/{id}', [RestaurantController::class, 'adminDestroy']);

        // Restaurant Menu Item Management
        Route::get('/restaurants/{restaurantId}/menu-items', [RestaurantController::class, 'adminMenuItems']);
        Route::post('/restaurants/{restaurantId}/menu-items', [RestaurantController::class, 'adminStoreMenuItem']);
        Route::put('/restaurants/{restaurantId}/menu-items/{itemId}', [RestaurantController::class, 'adminUpdateMenuItem']);
        Route::delete('/restaurants/{restaurantId}/menu-items/{itemId}', [RestaurantController::class, 'adminDestroyMenuItem']);

        // Vehicle Management
        Route::get('/vehicles', [VehicleController::class, 'adminIndex']);
        Route::get('/vehicles/{id}', [VehicleController::class, 'adminShow']);
        Route::post('/vehicles', [VehicleController::class, 'adminStore']);
        Route::put('/vehicles/{id}', [VehicleController::class, 'adminUpdate']);
        Route::delete('/vehicles/{id}', [VehicleController::class, 'adminDestroy']);
        
        // Shop Management
        Route::get('/shops', [ShopController::class, 'adminIndex']);
        Route::get('/shops/{id}', [ShopController::class, 'adminShow']);
        Route::post('/shops', [ShopController::class, 'adminStore']);
        Route::put('/shops/{id}', [ShopController::class, 'adminUpdate']);
        Route::delete('/shops/{id}', [ShopController::class, 'adminDestroy']);
        
        // Shop Item Management
        Route::get('/shop-items', [ShopController::class, 'adminItemIndex']);
        Route::get('/shop-items/{itemId}', [ShopController::class, 'adminItemShow']);

        Route::get('/shops/{shopId}/items', [ShopController::class, 'adminItems']);
        Route::post('/shops/{shopId}/items', [ShopController::class, 'adminStoreItem']);
        Route::put('/shops/{shopId}/items/{itemId}', [ShopController::class, 'adminUpdateItem']);
        Route::delete('/shops/{shopId}/items/{itemId}', [ShopController::class, 'adminDestroyItem']);

        // Review Management
        Route::get('/reviews', [ReviewController::class, 'adminIndex']);
        Route::get('/reviews/{id}', [ReviewController::class, 'adminShow']);
        Route::delete('/reviews/{id}', [ReviewController::class, 'adminDestroy']);
    });
});