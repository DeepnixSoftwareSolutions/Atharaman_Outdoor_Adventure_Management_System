const api = window.axios;

const postMultipart = (url, formData, method = 'post') => {
    if (method.toLowerCase() !== 'post') formData.append('_method', method.toUpperCase());
    return api.post(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};

export const adminApi = {
    stats: () => api.get('/api/admin/stats'),

    /*
    |--------------------------------------------------------------------------
    | USERS
    |--------------------------------------------------------------------------
    */

    users: (
        params = {},
    ) =>
        api.get(
            '/api/admin/users',
            {
                params,
            },
        ),


    user: (
        userId,
    ) =>
        api.get(
            `/api/admin/users/${userId}`,
        ),


    createUser: (
        payload,
    ) =>
        api.post(
            '/api/admin/users',
            payload,
        ),


    updateUser: (
        userId,
        payload,
    ) =>
        api.put(
            `/api/admin/users/${userId}`,
            payload,
        ),


    deleteUser: (
        userId,
    ) =>
        api.delete(
            `/api/admin/users/${userId}`,
        ),


    grantBusinessRole: (
        userId,
        formData,
    ) =>
        postMultipart(
            `/api/admin/users/${userId}/business-roles`,
            formData,
        ),


    revokeBusinessRole: (
        userId,
        roleName,
    ) =>
        api.delete(
            `/api/admin/users/${userId}/business-roles/${roleName}`,
        ),


    updateBusinessProfile: (
        businessProfileId,
        formData,
    ) =>
        postMultipart(
            `/api/admin/business-profiles/${businessProfileId}`,
            formData,
            'put',
        ),

    /*
    |--------------------------------------------------------------------------
    | ROLE REQUESTS
    |--------------------------------------------------------------------------
    */

    roleRequests: (
        params = {},
    ) =>
        api.get(
            '/api/admin/role-requests',
            {
                params,
            },
        ),


    reviewRequest: (
        id,
        payload,
    ) =>
        api.patch(
            `/api/admin/role-requests/${id}`,
            payload,
        ),

    
    /*
    |--------------------------------------------------------------------------
    | PROVIDERS / BUSINESS PROFILES
    |--------------------------------------------------------------------------
    */

    guideProviders: (
        params = {},
    ) =>
        api.get(
            '/api/admin/providers/guides',
            {
                params,
            },
        ),


    accommodationOwners: (
        params = {},
    ) =>
        api.get(
            '/api/admin/providers/accommodation-owners',
            {
                params,
            },
        ),


    restaurantOwners: (
        params = {},
    ) =>
        api.get(
            '/api/admin/providers/restaurant-owners',
            {
                params,
            },
        ),


    shopOwners: (
        params = {},
    ) =>
        api.get(
            '/api/admin/providers/shop-owners',
            {
                params,
            },
        ),


    vehicleOwners: (
        params = {},
    ) =>
        api.get(
            '/api/admin/providers/vehicle-owners',
            {
                params,
            },
        ),


    businessProfile: (
        id,
    ) =>
        api.get(
            `/api/admin/business-profiles/${id}`,
        ),


    /*
    |--------------------------------------------------------------------------
    | LOCATIONS
    |--------------------------------------------------------------------------
    */

    locations: (
        params = {},
    ) =>
        api.get(
            '/api/admin/locations',
            {
                params,
            },
        ),


    location: (
        id,
    ) =>
        api.get(
            `/api/admin/locations/${id}`,
        ),


    createLocation: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/locations',
            formData,
        ),


    updateLocation: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/locations/${id}`,
            formData,
            'put',
        ),


    deleteLocation: (
        id,
    ) =>
        api.delete(
            `/api/admin/locations/${id}`,
        ),

    
    /*
    |--------------------------------------------------------------------------
    | ADMIN LISTINGS
    |--------------------------------------------------------------------------
    */

    // Guides
    guides: (
        params = {},
    ) =>
        api.get(
            '/api/admin/guides',
            {
                params,
            },
        ),


    guide: (
        id,
    ) =>
        api.get(
            `/api/admin/guides/${id}`,
        ),


    createGuide: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/guides',
            formData,
        ),


    updateGuide: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/guides/${id}`,
            formData,
            'put',
        ),


    deleteGuide: (
        id,
    ) =>
        api.delete(
            `/api/admin/guides/${id}`,
        ),


    // Accommodations
    accommodations: (
        params = {},
    ) =>
        api.get(
            '/api/admin/accommodations',
            {
                params,
            },
        ),


    accommodation: (
        id,
    ) =>
        api.get(
            `/api/admin/accommodations/${id}`,
        ),


    createAccommodation: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/accommodations',
            formData,
        ),


    updateAccommodation: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/accommodations/${id}`,
            formData,
            'put',
        ),


    deleteAccommodation: (
        id,
    ) =>
        api.delete(
            `/api/admin/accommodations/${id}`,
        ),


    // Restaurants & Cafes
    restaurants: (
        params = {},
    ) =>
        api.get(
            '/api/admin/restaurants',
            {
                params,
            },
        ),


    restaurant: (
        id,
    ) =>
        api.get(
            `/api/admin/restaurants/${id}`,
        ),


    createRestaurant: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/restaurants',
            formData,
        ),


    updateRestaurant: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/restaurants/${id}`,
            formData,
            'put',
        ),


    deleteRestaurant: (
        id,
    ) =>
        api.delete(
            `/api/admin/restaurants/${id}`,
        ),

    restaurantMenuItems: (restaurantId) =>
        api.get(`/api/admin/restaurants/${restaurantId}/menu-items`),

    createRestaurantMenuItem: (restaurantId, formData) =>
        postMultipart(`/api/admin/restaurants/${restaurantId}/menu-items`, formData),

    updateRestaurantMenuItem: (restaurantId, itemId, formData) =>
        postMultipart(`/api/admin/restaurants/${restaurantId}/menu-items/${itemId}`, formData, 'put'),

    deleteRestaurantMenuItem: (restaurantId, itemId) =>
        api.delete(`/api/admin/restaurants/${restaurantId}/menu-items/${itemId}`),


    // Shops
    shops: (
        params = {},
    ) =>
        api.get(
            '/api/admin/shops',
            {
                params,
            },
        ),


    shop: (
        id,
    ) =>
        api.get(
            `/api/admin/shops/${id}`,
        ),


    createShop: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/shops',
            formData,
        ),


    updateShop: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/shops/${id}`,
            formData,
            'put',
        ),


    deleteShop: (
        id,
    ) =>
        api.delete(
            `/api/admin/shops/${id}`,
        ),


    // Vehicles
    vehicles: (
        params = {},
    ) =>
        api.get(
            '/api/admin/vehicles',
            {
                params,
            },
        ),


    vehicle: (
        id,
    ) =>
        api.get(
            `/api/admin/vehicles/${id}`,
        ),


    createVehicle: (
        formData,
    ) =>
        postMultipart(
            '/api/admin/vehicles',
            formData,
        ),


    updateVehicle: (
        id,
        formData,
    ) =>
        postMultipart(
            `/api/admin/vehicles/${id}`,
            formData,
            'put',
        ),


    deleteVehicle: (
        id,
    ) =>
        api.delete(
            `/api/admin/vehicles/${id}`,
        ),

    
    /*
    |--------------------------------------------------------------------------
    | SHOP ITEMS
    |--------------------------------------------------------------------------
    */

    shopItems: (
        params = {},
    ) =>
        api.get(
            '/api/admin/shop-items',
            {
                params,
            },
        ),


    shopItem: (
        itemId,
    ) =>
        api.get(
            `/api/admin/shop-items/${itemId}`,
        ),


    shopItemsForShop: (
        shopId,
    ) =>
        api.get(
            `/api/admin/shops/${shopId}/items`,
        ),


    createShopItem: (
        shopId,
        formData,
    ) =>
        postMultipart(
            `/api/admin/shops/${shopId}/items`,
            formData,
        ),


    updateShopItem: (
        shopId,
        itemId,
        formData,
    ) =>
        postMultipart(
            `/api/admin/shops/${shopId}/items/${itemId}`,
            formData,
            'put',
        ),


    deleteShopItem: (
        shopId,
        itemId,
    ) =>
        api.delete(
            `/api/admin/shops/${shopId}/items/${itemId}`,
        ),
    
    
    /*
    |--------------------------------------------------------------------------
    | REVIEWS
    |--------------------------------------------------------------------------
    */

    reviews: (
        params = {},
    ) =>
        api.get(
            '/api/admin/reviews',
            {
                params,
            },
        ),


    review: (
        id,
    ) =>
        api.get(
            `/api/admin/reviews/${id}`,
        ),


    deleteReview: (
        id,
    ) =>
        api.delete(
            `/api/admin/reviews/${id}`,
        ),
};