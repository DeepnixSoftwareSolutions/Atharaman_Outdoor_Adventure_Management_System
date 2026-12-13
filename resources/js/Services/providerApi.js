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
    | HOTELS
    |--------------------------------------------------------------------------
    */

    getHotels: () =>
        api.get(
            '/api/vendor/hotels',
        ),


    createHotel: (
        formData,
    ) =>
        api.post(
            '/api/vendor/hotels',
            formData,
        ),


    updateHotel: (
        hotelId,
        formData,
    ) =>
        multipartUpdate(
            `/api/vendor/hotels/${hotelId}`,
            formData,
        ),


    deleteHotel: (
        hotelId,
    ) =>
        api.delete(
            `/api/vendor/hotels/${hotelId}`,
        ),

    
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