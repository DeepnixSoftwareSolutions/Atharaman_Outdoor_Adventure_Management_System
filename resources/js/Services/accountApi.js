const api = window.axios;


/*
|--------------------------------------------------------------------------
| Multipart helpers
|--------------------------------------------------------------------------
|
| For file-capable UPDATE requests we deliberately use:
|
| POST + _method=PUT
|
| This avoids the multipart PUT parsing issue we already encountered.
|
*/

const postMultipart = (
    url,
    formData,
    spoofMethod = null,
) => {

    if (spoofMethod) {
        formData.append(
            '_method',
            spoofMethod.toUpperCase(),
        );
    }

    return api.post(
        url,
        formData,
    );
};


export const accountApi = {

    /*
    |--------------------------------------------------------------------------
    | ROLE REQUESTS
    |--------------------------------------------------------------------------
    */

    myRoleRequests: () =>
        api.get(
            '/api/my-role-requests',
        ),


    submitRoleRequest: (
        formData,
    ) =>
        postMultipart(
            '/api/role-requests',
            formData,
        ),


    /*
    |--------------------------------------------------------------------------
    | BUSINESS PROFILES
    |--------------------------------------------------------------------------
    */

    businessProfiles: () =>
        api.get(
            '/api/vendor/business-profiles',
        ),


    updateBusinessProfile: (
        roleName,
        formData,
    ) =>
        postMultipart(
            `/api/vendor/business-profiles/${roleName}`,
            formData,
            'PUT',
        ),


    resignRole: (
        roleName,
    ) =>
        api.delete(
            `/api/vendor/business-profiles/${roleName}`,
        ),
};