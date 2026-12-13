export function resolveImageUrl(
    image,
    fallback
) {
    if (!image) {
        return fallback;
    }


    const raw =
        typeof image === 'string'
            ? image
            : image.image_url
                ?? image.url
                ?? null;


    if (!raw) {
        return fallback;
    }


    if (
        raw.startsWith('http://')
        ||
        raw.startsWith('https://')
    ) {
        return raw;
    }


    if (
        raw.startsWith('/storage/')
    ) {
        return raw;
    }


    if (
        raw.startsWith('storage/')
    ) {
        return `/${raw}`;
    }


    return `/storage/${raw.replace(/^\/+/, '')}`;
}


export function getMainImage(
    entity,
    fallback
) {
    const images =
        Array.isArray(entity?.images)
            ? entity.images
            : [];


    const primary =
        images.find(
            image =>
                image?.is_primary
        )
        ?? images[0];


    return resolveImageUrl(
        primary,
        fallback
    );
}


export function ratingValue(
    value
) {
    const rating =
        Number(value);

    return Number.isFinite(rating)
        ? rating
        : 0;
}


export function prettyValue(
    value
) {
    if (!value) {
        return '';
    }

    return String(value)
        .replaceAll('_', ' ')
        .replace(
            /\b\w/g,
            character =>
                character.toUpperCase()
        );
}