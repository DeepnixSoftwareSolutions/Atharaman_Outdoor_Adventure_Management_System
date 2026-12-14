const api = window.axios;


/*
|--------------------------------------------------------------------------
| Multipart helper
|--------------------------------------------------------------------------
|
| For file-capable UPDATE requests:
|
| POST + _method=PUT
|
*/

const multipartUpdate = (
    url,
    formData,
) => {

    formData.append(
        '_method',
        'PUT',
    );

    return api.post(
        url,
        formData,
    );
};


export const providerApi = {

    /*
    |--------------------------------------------------------------------------
    | GUIDE
    |--------------------------------------------------------------------------
    */

    getGuide: () =>
        api.get(
            '/api/vendor/guide',
        ),


    createGuide: (
        formData,
    ) =>
        api.post(
            '/api/vendor/guide',
            formData,
        ),


    updateGuide: (
        guideId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/guide/${guideId}`,
            formData,
        ),


    deleteGuide: (
        guideId,
    ) =>
        api.delete(
            `/api/vendor/guide/${guideId}`,
        ),


    /*
    |--------------------------------------------------------------------------
    | ACCOMMODATIONS
    |--------------------------------------------------------------------------
    */

    getAccommodations: () =>
        api.get(
            '/api/vendor/accommodations',
        ),


    createAccommodation: (
        formData,
    ) =>
        api.post(
            '/api/vendor/accommodations',
            formData,
        ),


    updateAccommodation: (
        accommodationId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/accommodations/${accommodationId}`,
            formData,
        ),


    deleteAccommodation: (
        accommodationId,
    ) =>
        api.delete(
            `/api/vendor/accommodations/${accommodationId}`,
        ),

    /*
    |--------------------------------------------------------------------------
    | RESTAURANTS & CAFES
    |--------------------------------------------------------------------------
    */

    getRestaurants: () =>
        api.get(
            '/api/vendor/restaurants',
        ),


    createRestaurant: (
        formData,
    ) =>
        api.post(
            '/api/vendor/restaurants',
            formData,
        ),


    updateRestaurant: (
        restaurantId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/restaurants/${restaurantId}`,
            formData,
        ),


    deleteRestaurant: (
        restaurantId,
    ) =>
        api.delete(
            `/api/vendor/restaurants/${restaurantId}`,
        ),

    getMenuItems: (restaurantId) =>
        api.get(`/api/vendor/restaurants/${restaurantId}/menu-items`),

    createMenuItem: (restaurantId, formData) =>
        api.post(`/api/vendor/restaurants/${restaurantId}/menu-items`, formData),

    updateMenuItem: (restaurantId, itemId, formData) =>
        multipartUpdate(`/api/vendor/restaurants/${restaurantId}/menu-items/${itemId}`, formData),

    deleteMenuItem: (restaurantId, itemId) =>
        api.delete(`/api/vendor/restaurants/${restaurantId}/menu-items/${itemId}`),

    
    /*
    |--------------------------------------------------------------------------
    | SHOPS
    |--------------------------------------------------------------------------
    */

    getShops: () =>
        api.get(
            '/api/vendor/shops',
        ),


    createShop: (
        formData,
    ) =>
        api.post(
            '/api/vendor/shops',
            formData,
        ),


    updateShop: (
        shopId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/shops/${shopId}`,
            formData,
        ),


    deleteShop: (
        shopId,
    ) =>
        api.delete(
            `/api/vendor/shops/${shopId}`,
        ),


    /*
    |--------------------------------------------------------------------------
    | SHOP ITEMS
    |--------------------------------------------------------------------------
    */

    getShopItems: (
        shopId,
    ) =>
        api.get(
            `/api/vendor/shops/${shopId}/items`,
        ),


    createShopItem: (
        shopId,
        formData,
    ) =>
        api.post(
            `/api/vendor/shops/${shopId}/items`,
            formData,
        ),


    updateShopItem: (
        shopId,
        itemId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/shops/${shopId}/items/${itemId}`,
            formData,
        ),


    deleteShopItem: (
        shopId,
        itemId,
    ) =>
        api.delete(
            `/api/vendor/shops/${shopId}/items/${itemId}`,
        ),

    
    /*
    |--------------------------------------------------------------------------
    | VEHICLES
    |--------------------------------------------------------------------------
    */

    getVehicles: () =>
        api.get(
            '/api/vendor/vehicles',
        ),


    createVehicle: (
        formData,
    ) =>
        api.post(
            '/api/vendor/vehicles',
            formData,
        ),


    updateVehicle: (
        vehicleId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/vehicles/${vehicleId}`,
            formData,
        ),


    deleteVehicle: (
        vehicleId,
    ) =>
        api.delete(
            `/api/vendor/vehicles/${vehicleId}`,
        ),
    
    
    /*
    |--------------------------------------------------------------------------
    | LOCATIONS
    |--------------------------------------------------------------------------
    */

    publicLocations: () =>
        api.get(
            '/api/catalog/locations',
            {
                params: {
                    per_page: 100,
                },
            },
        ),
};