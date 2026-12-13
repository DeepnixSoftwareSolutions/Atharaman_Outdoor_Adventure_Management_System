import {
    ImageIcon
} from 'lucide-react';

import {
    useEffect,
    useState
} from 'react';


// ============================================================================
// IMAGE URL RESOLVER
// ============================================================================

function resolveImageUrl(url) {

    if (!url) {
        return null;
    }


    const value =
        String(url).trim();


    if (!value) {
        return null;
    }


    // ------------------------------------------------------------------------
    // Already a full URL
    // ------------------------------------------------------------------------

    if (
        value.startsWith('http://')
        ||
        value.startsWith('https://')
    ) {
        return value;
    }


    // ------------------------------------------------------------------------
    // Already a Laravel public storage URL
    //
    // Example:
    // /storage/location_images/file.jpg
    // ------------------------------------------------------------------------

    if (
        value.startsWith('/storage/')
    ) {
        return value;
    }


    // ------------------------------------------------------------------------
    // Stored as:
    // storage/location_images/file.jpg
    // ------------------------------------------------------------------------

    if (
        value.startsWith('storage/')
    ) {
        return `/${value}`;
    }


    // ------------------------------------------------------------------------
    // Stored only as:
    // location_images/file.jpg
    // vendor_images/file.jpg
    // shop_images/file.jpg
    //
    // Convert to Laravel's public storage URL.
    // ------------------------------------------------------------------------

    return `/storage/${value.replace(/^\/+/, '')}`;
}


// ============================================================================
// NORMALISE DATABASE IMAGES
// ============================================================================

function normaliseStoredImages(
    images = []
) {

    if (
        !Array.isArray(images)
    ) {
        return [];
    }


    return images
        .map(
            image => {


                // ----------------------------------------------------------------
                // Plain string image URL
                // ----------------------------------------------------------------

                if (
                    typeof image === 'string'
                ) {

                    return {
                        id: image,

                        url:
                            resolveImageUrl(
                                image
                            ),

                        primary:
                            false,
                    };
                }


                // ----------------------------------------------------------------
                // Image relationship object
                // ----------------------------------------------------------------

                const rawUrl =
                    image?.image_url
                    ??
                    image?.url
                    ??
                    image?.path
                    ??
                    null;


                return {

                    id:
                        image?.id
                        ??
                        rawUrl,

                    url:
                        resolveImageUrl(
                            rawUrl
                        ),

                    primary:
                        Boolean(
                            image?.is_primary
                        ),
                };
            }
        )
        .filter(
            image =>
                Boolean(
                    image.url
                )
        );
}


// ============================================================================
// COMPONENT
// ============================================================================

export default function ImagePreviewGallery({
    existingImages = [],
    newFiles = [],
    label = 'Images',
}) {

    const [
        newPreviews,
        setNewPreviews
    ] = useState([]);


    const [
        failedImages,
        setFailedImages
    ] = useState({});


    // =========================================================================
    // LOCAL FILE PREVIEWS
    // =========================================================================

    useEffect(
        () => {

            let files = [];


            // -----------------------------------------------------------------
            // Multiple File objects
            // -----------------------------------------------------------------

            if (
                Array.isArray(
                    newFiles
                )
            ) {

                files =
                    newFiles.filter(
                        file =>
                            file instanceof File
                    );
            }


            // -----------------------------------------------------------------
            // Single File object
            // -----------------------------------------------------------------

            else if (
                newFiles
                instanceof File
            ) {

                files = [
                    newFiles
                ];
            }


            // -----------------------------------------------------------------
            // Build temporary browser URLs
            // -----------------------------------------------------------------

            const previews =
                files.map(
                    file => ({

                        name:
                            file.name,

                        url:
                            URL.createObjectURL(
                                file
                            ),
                    })
                );


            setNewPreviews(
                previews
            );


            // -----------------------------------------------------------------
            // Clean up object URLs to prevent memory leaks
            // -----------------------------------------------------------------

            return () => {

                previews.forEach(
                    preview => {

                        URL.revokeObjectURL(
                            preview.url
                        );
                    }
                );
            };

        },
        [
            newFiles
        ]
    );


    // =========================================================================
    // DATABASE IMAGES
    // =========================================================================

    const storedImages =
        normaliseStoredImages(
            existingImages
        );


    // =========================================================================
    // IMAGE ERROR HANDLER
    // =========================================================================

    const handleImageError = (
        image,
        index
    ) => {

        console.error(
            'Failed image URL:',
            image.url
        );


        setFailedImages(
            previous => ({

                ...previous,

                [`${image.id}-${index}`]:
                    true,
            })
        );
    };


    // =========================================================================
    // EMPTY STATE
    // =========================================================================

    if (
        storedImages.length === 0
        &&
        newPreviews.length === 0
    ) {

        return (

            <div className="space-y-3">

                <p className="text-sm font-bold text-slate-700">
                    {label}
                </p>


                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">

                    <ImageIcon
                        className="mx-auto text-slate-400"
                        size={30}
                    />

                    <p className="mt-2 text-sm font-medium text-slate-500">
                        No image available.
                    </p>

                </div>

            </div>
        );
    }


    // =========================================================================
    // UI
    // =========================================================================

    return (

        <div className="space-y-5">

            {/* ================================================================
                LABEL
            ================================================================ */}

            <p className="text-sm font-bold text-slate-700">
                {label}
            </p>


            {/* ================================================================
                EXISTING DATABASE IMAGES
            ================================================================ */}

            {
                storedImages.length > 0
                && (

                    <div>

                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                            Current Images
                        </p>


                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">

                            {
                                storedImages.map(
                                    (
                                        image,
                                        index
                                    ) => {


                                        const errorKey =
                                            `${image.id}-${index}`;


                                        const failed =
                                            Boolean(
                                                failedImages[
                                                    errorKey
                                                ]
                                            );


                                        return (

                                            <div
                                                key={
                                                    errorKey
                                                }
                                                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                                            >

                                                {
                                                    !failed
                                                        ? (

                                                            <img
                                                                src={
                                                                    image.url
                                                                }
                                                                alt={
                                                                    `Current ${index + 1}`
                                                                }
                                                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                                onError={
                                                                    () =>
                                                                        handleImageError(
                                                                            image,
                                                                            index
                                                                        )
                                                                }
                                                            />

                                                        )
                                                        : (

                                                            <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">

                                                                <ImageIcon
                                                                    size={26}
                                                                    className="text-slate-400"
                                                                />


                                                                <p className="mt-2 text-xs font-semibold text-slate-500">
                                                                    Image unavailable
                                                                </p>


                                                                <p className="mt-1 max-w-full break-all text-[10px] text-slate-400">
                                                                    {
                                                                        image.url
                                                                    }
                                                                </p>

                                                            </div>
                                                        )
                                                }


                                                {
                                                    image.primary
                                                    && (

                                                        <span className="absolute left-2 top-2 rounded-full bg-slate-950/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                                                            Primary
                                                        </span>
                                                    )
                                                }

                                            </div>
                                        );
                                    }
                                )
                            }

                        </div>

                    </div>
                )
            }


            {/* ================================================================
                NEW LOCAL FILE PREVIEWS
            ================================================================ */}

            {
                newPreviews.length > 0
                && (

                    <div>

                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-blue-500">
                            New Selection
                        </p>


                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">

                            {
                                newPreviews.map(
                                    (
                                        preview,
                                        index
                                    ) => (

                                        <div
                                            key={
                                                `${preview.name}-${index}`
                                            }
                                            className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-blue-200 bg-blue-50"
                                        >

                                            <img
                                                src={
                                                    preview.url
                                                }
                                                alt={
                                                    preview.name
                                                }
                                                className="h-full w-full object-cover"
                                            />


                                            <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 px-2 py-1.5">

                                                <p className="truncate text-[11px] font-medium text-white">
                                                    {
                                                        preview.name
                                                    }
                                                </p>

                                            </div>

                                        </div>
                                    )
                                )
                            }

                        </div>


                        <p className="mt-2 text-xs font-medium text-blue-600">
                            These images will be uploaded when you save.
                        </p>

                    </div>
                )
            }

        </div>
    );
}