import {
    Head,
} from '@inertiajs/react';

import {
    BadgeCheck,
    Camera,
    CircleAlert,
    Eye,
    Loader2,
    MapPin,
    Mountain,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/Admin/DataTable';
import LocationMapPicker from '@/Components/Common/LocationMapPicker';

import {
    adminApi,
} from '@/Services/adminApi';

import {
    useConfirm,
} from '@/Contexts/ConfirmContext';


/*
|--------------------------------------------------------------------------
| CONSTANTS
|--------------------------------------------------------------------------
*/

const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


const PROVINCE_DISTRICTS = {
    'Central Province': [
        'Kandy',
        'Matale',
        'Nuwara Eliya',
    ],

    'Eastern Province': [
        'Ampara',
        'Batticaloa',
        'Trincomalee',
    ],

    'North Central Province': [
        'Anuradhapura',
        'Polonnaruwa',
    ],

    'Northern Province': [
        'Jaffna',
        'Kilinochchi',
        'Mannar',
        'Mullaitivu',
        'Vavuniya',
    ],

    'North Western Province': [
        'Kurunegala',
        'Puttalam',
    ],

    'Sabaragamuwa Province': [
        'Kegalle',
        'Ratnapura',
    ],

    'Southern Province': [
        'Galle',
        'Hambantota',
        'Matara',
    ],

    'Uva Province': [
        'Badulla',
        'Monaragala',
    ],

    'Western Province': [
        'Colombo',
        'Gampaha',
        'Kalutara',
    ],
};

const LOCATION_TYPES = [

    [
        'mountain_trek',
        'Mountain Trek',
    ],

    [
        'waterfall',
        'Waterfall',
    ],

    [
        'tea_estate',
        'Tea Estate',
    ],

    [
        'lake_reservoir',
        'Lake / Reservoir',
    ],

    [
        'beach_coastal',
        'Beach / Coastal',
    ],

    [
        'wildlife_safari',
        'Wildlife Safari',
    ],

    [
        'rainforest',
        'Rainforest',
    ],

    [
        'ancient_ruins',
        'Ancient Ruins',
    ],

    [
        'religious_site',
        'Religious Site',
    ],

    [
        'botanical_garden',
        'Botanical Garden',
    ],

    [
        'urban_city',
        'Urban / City',
    ],

    [
        'campsite',
        'Campsite',
    ],

    [
        'village_getaway',
        'Village Getaway',
    ],
];


const TERRAIN_OPTIONS = [

    [
        'easy',
        'Easy',
    ],

    [
        'moderate',
        'Moderate',
    ],

    [
        'challenging',
        'Challenging',
    ],

    [
        'extreme',
        'Extreme',
    ],
];


const emptyForm = {

    name:
        '',

    description:
        '',

    province:
        '',

    district:
        '',

    location_type:
        'mountain_trek',

    terrain_difficulty:
        'moderate',

    requires_4x4:
        false,

    requires_guide:
        false,

    elevation_meters:
        '',

    latitude:
        '',

    longitude:
        '',

    images:
        [],
};


/*
|--------------------------------------------------------------------------
| PAGE
|--------------------------------------------------------------------------
*/

export default function Locations() {

    const confirm =
        useConfirm();

    /*
    |--------------------------------------------------------------------------
    | LIST
    |--------------------------------------------------------------------------
    */

    const [
        rows,
        setRows,
    ] =
        useState([]);


    const [
        meta,
        setMeta,
    ] =
        useState(null);


    const [
        page,
        setPage,
    ] =
        useState(1);


    const [
        search,
        setSearch,
    ] =
        useState('');


    const [
        typeFilter,
        setTypeFilter,
    ] =
        useState('');


    const [
        terrainFilter,
        setTerrainFilter,
    ] =
        useState('');


    const [
        loading,
        setLoading,
    ] =
        useState(false);


    const [
        error,
        setError,
    ] =
        useState(null);


    const [
        success,
        setSuccess,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | FORM
    |--------------------------------------------------------------------------
    */

    const [
        formOpen,
        setFormOpen,
    ] =
        useState(false);


    const [
        editing,
        setEditing,
    ] =
        useState(null);


    const [
        form,
        setForm,
    ] =
        useState({
            ...emptyForm,
        });


    const [
        saving,
        setSaving,
    ] =
        useState(false);


    const [
        formError,
        setFormError,
    ] =
        useState(null);


    const [
        imagePreviews,
        setImagePreviews,
    ] =
        useState([]);


    /*
    |--------------------------------------------------------------------------
    | VIEW
    |--------------------------------------------------------------------------
    */

    const [
        viewing,
        setViewing,
    ] =
        useState(null);


    const [
        viewLoading,
        setViewLoading,
    ] =
        useState(false);


    const [
        deleting,
        setDeleting,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | ERROR
    |--------------------------------------------------------------------------
    */

    const messageFromError =
        requestError => {

            const response =
                requestError.response?.data;


            if (
                response?.errors
            ) {

                return Object.values(
                    response.errors,
                )
                    .flat()
                    .join(' ');
            }


            return response?.message
                ??
                'Something went wrong.';
        };


    /*
    |--------------------------------------------------------------------------
    | IMAGE PREVIEW
    |--------------------------------------------------------------------------
    */

    const clearPreviews =
        () => {

            imagePreviews.forEach(
                preview => {

                    if (
                        preview.startsWith(
                            'blob:',
                        )
                    ) {

                        URL.revokeObjectURL(
                            preview,
                        );
                    }
                },
            );


            setImagePreviews(
                [],
            );
        };


    const selectImages =
        event => {

            clearPreviews();


            const selected =
                Array.from(
                    event.target.files
                    ??
                    [],
                ).slice(
                    0,
                    10,
                );


            setForm(
                previous => ({
                    ...previous,
                    images:
                        selected,
                }),
            );


            setImagePreviews(
                selected.map(
                    file =>
                        URL.createObjectURL(
                            file,
                        ),
                ),
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD
    |--------------------------------------------------------------------------
    */

    const load =
        async () => {

            try {

                setLoading(
                    true,
                );

                setError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .locations({

                            page,

                            search:
                                search.trim()
                                ||
                                undefined,

                            location_type:
                                typeFilter
                                ||
                                undefined,

                            terrain_difficulty:
                                terrainFilter
                                ||
                                undefined,
                        });


                setRows(
                    data.data
                    ??
                    [],
                );


                setMeta(
                    data,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setLoading(
                    false,
                );
            }
        };


    useEffect(
        () => {

            const timeout =
                setTimeout(
                    load,
                    250,
                );


            return () =>
                clearTimeout(
                    timeout,
                );

        },
        [
            page,
            search,
            typeFilter,
            terrainFilter,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    const create =
        () => {

            clearPreviews();

            setEditing(
                null,
            );

            setForm({
                ...emptyForm,
            });

            setFormError(
                null,
            );

            setError(
                null,
            );

            setSuccess(
                null,
            );

            setFormOpen(
                true,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | EDIT
    |--------------------------------------------------------------------------
    */

    const edit =
        async row => {

            try {

                clearPreviews();

                setSaving(
                    true,
                );

                setFormError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .location(
                            row.id,
                        );


                setEditing(
                    data,
                );


                setForm({

                    name:
                        data.name
                        ??
                        '',

                    description:
                        data.description
                        ??
                        '',

                    province:
                        data.province
                        ??
                        '',

                    district:
                        data.district
                        ??
                        '',

                    location_type:
                        data.location_type
                        ??
                        'mountain_trek',

                    terrain_difficulty:
                        data.terrain_difficulty
                        ??
                        'moderate',

                    requires_4x4:
                        Boolean(
                            data.requires_4x4,
                        ),

                    requires_guide:
                        Boolean(
                            data.requires_guide,
                        ),

                    elevation_meters:
                        data.elevation_meters
                        ??
                        '',

                    latitude:
                        data.latitude
                        ??
                        '',

                    longitude:
                        data.longitude
                        ??
                        '',

                    images:
                        [],
                });


                setFormOpen(
                    true,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | VIEW
    |--------------------------------------------------------------------------
    */

    const view =
        async row => {

            try {

                setViewing(
                    row,
                );

                setViewLoading(
                    true,
                );

                setError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .location(
                            row.id,
                        );


                setViewing(
                    data,
                );

            }
            catch (
                requestError
            ) {

                setViewing(
                    null,
                );

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setViewLoading(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | SAVE
    |--------------------------------------------------------------------------
    */

    const submit =
        async event => {

            event.preventDefault();


            if (
                !form.latitude
                ||
                !form.longitude
            ) {

                setFormError(
                    'Select the Location on the map.',
                );

                return;
            }


            if (
                !editing
                &&
                form.images.length === 0
            ) {

                setFormError(
                    'At least one Location image is required.',
                );

                return;
            }


            try {

                setSaving(
                    true,
                );

                setFormError(
                    null,
                );


                const data =
                    new FormData();


                data.append(
                    'name',
                    form.name,
                );

                data.append(
                    'description',
                    form.description,
                );

                data.append(
                    'province',
                    form.province,
                );

                data.append(
                    'district',
                    form.district,
                );

                data.append(
                    'location_type',
                    form.location_type,
                );

                data.append(
                    'terrain_difficulty',
                    form.terrain_difficulty,
                );

                data.append(
                    'requires_4x4',
                    form.requires_4x4
                        ? '1'
                        : '0',
                );

                data.append(
                    'requires_guide',
                    form.requires_guide
                        ? '1'
                        : '0',
                );


                if (
                    form.elevation_meters !== ''
                ) {

                    data.append(
                        'elevation_meters',
                        form.elevation_meters,
                    );
                }


                data.append(
                    'latitude',
                    form.latitude,
                );

                data.append(
                    'longitude',
                    form.longitude,
                );


                form.images.forEach(
                    image =>
                        data.append(
                            'images[]',
                            image,
                        ),
                );


                const response =
                    editing
                        ? await adminApi
                            .updateLocation(
                                editing.id,
                                data,
                            )
                        : await adminApi
                            .createLocation(
                                data,
                            );


                setSuccess(
                    response.data.message
                    ??
                    'Location saved successfully.',
                );


                closeForm();


                await load();

            }
            catch (
                requestError
            ) {

                setFormError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    const remove =
        async location => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Location?',

                    message:
                        `Delete "${location.name}" permanently?\n\nIts images, reviews and Guide-location associations will also be removed.`,

                    confirmText:
                        'Delete Location',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {

                return;
            }


            try {

                setDeleting(
                    true,
                );

                setError(
                    null,
                );


                const response =
                    await adminApi
                        .deleteLocation(
                            location.id,
                        );


                setViewing(
                    null,
                );


                setSuccess(
                    response.data.message
                    ??
                    'Location deleted successfully.',
                );


                await load();

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setDeleting(
                    false,
                );
            }
        };


    const closeForm =
        () => {

            clearPreviews();

            setFormOpen(
                false,
            );

            setEditing(
                null,
            );

            setFormError(
                null,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | TABLE
    |--------------------------------------------------------------------------
    */

    const columns =
        useMemo(
            () => [

                {
                    key:
                        'name',

                    label:
                        'Location',

                    render:
                        (
                            value,
                            row,
                        ) => (

                            <div>

                                <p className="font-bold text-slate-900">
                                    {
                                        value
                                    }
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    {
                                        row.district
                                    }, {
                                        row.province
                                    }
                                </p>

                            </div>
                        ),
                },


                {
                    key:
                        'location_type',

                    label:
                        'Type',

                    render:
                        value => (

                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                {
                                    locationTypeLabel(
                                        value,
                                    )
                                }
                            </span>
                        ),
                },


                {
                    key:
                        'terrain_difficulty',

                    label:
                        'Terrain',

                    render:
                        value => (

                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                                {
                                    pretty(
                                        value,
                                    )
                                }
                            </span>
                        ),
                },


                {
                    key:
                        'requires_guide',

                    label:
                        'Requirements',

                    render:
                        (
                            _,
                            row,
                        ) => (

                            <div className="flex flex-wrap gap-1.5">

                                {
                                    row.requires_guide
                                    &&
                                    (

                                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                                            Guide
                                        </span>
                                    )
                                }


                                {
                                    row.requires_4x4
                                    &&
                                    (

                                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700">
                                            4x4
                                        </span>
                                    )
                                }


                                {
                                    !row.requires_guide
                                    &&
                                    !row.requires_4x4
                                    &&
                                    (

                                        <span className="text-xs text-slate-400">
                                            None
                                        </span>
                                    )
                                }

                            </div>
                        ),
                },


                {
                    key:
                        'elevation_meters',

                    label:
                        'Elevation',

                    render:
                        value =>
                            value !== null
                            &&
                            value !== undefined
                                ? `${value} m`
                                : '—',
                },


                {
                    key:
                        'reviews_avg_rating',

                    label:
                        'Rating',

                    render:
                        (
                            value,
                            row,
                        ) => (

                            <div>

                                <p className="font-bold text-slate-800">
                                    {
                                        value !== null
                                        &&
                                        value !== undefined
                                            ? `${Number(
                                                value,
                                            ).toFixed(
                                                1,
                                            )} / 5`
                                            : 'No ratings'
                                    }
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    {
                                        row.reviews_count
                                        ??
                                        0
                                    } reviews
                                </p>

                            </div>
                        ),
                },


                {
                    key:
                        'id',

                    label:
                        'Actions',

                    render:
                        (
                            _,
                            row,
                        ) => (

                            <div className="flex gap-2">

                                <button
                                    type="button"
                                    onClick={
                                        () =>
                                            view(
                                                row,
                                            )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                                >

                                    <Eye
                                        size={14}
                                    />

                                    View

                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        () =>
                                            edit(
                                                row,
                                            )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                                >

                                    <Pencil
                                        size={14}
                                    />

                                    Edit

                                </button>

                            </div>
                        ),
                },
            ],
            [],
        );


    return (

        <AdminLayout>

            <Head
                title="Locations"
            />


            {/* HEADER */}

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                        <MapPin
                            size={22}
                        />

                    </div>


                    <h1 className="text-2xl font-black text-slate-950">
                        Locations
                    </h1>

                </div>


                <button
                    type="button"
                    onClick={
                        create
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >

                    <Plus
                        size={17}
                    />

                    Add Location

                </button>

            </div>


            {
                success
                &&
                (

                    <Message
                        success
                        text={
                            success
                        }
                    />
                )
            }


            {
                error
                &&
                (

                    <Message
                        text={
                            error
                        }
                    />
                )
            }


            {/* FILTERS */}

            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_220px_220px]">

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">

                    <Search
                        size={18}
                        className="text-slate-400"
                    />


                    <input
                        value={
                            search
                        }
                        onChange={
                            event => {

                                setSearch(
                                    event.target.value,
                                );

                                setPage(
                                    1,
                                );
                            }
                        }
                        placeholder="Search name, district or province..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>


                <select
                    value={
                        typeFilter
                    }
                    onChange={
                        event => {

                            setTypeFilter(
                                event.target.value,
                            );

                            setPage(
                                1,
                            );
                        }
                    }
                    className={
                        inputClass
                    }
                >

                    <option value="">
                        All Types
                    </option>


                    {
                        LOCATION_TYPES.map(
                            ([
                                value,
                                label,
                            ]) => (

                                <option
                                    key={
                                        value
                                    }
                                    value={
                                        value
                                    }
                                >
                                    {
                                        label
                                    }
                                </option>
                            )
                        )
                    }

                </select>


                <select
                    value={
                        terrainFilter
                    }
                    onChange={
                        event => {

                            setTerrainFilter(
                                event.target.value,
                            );

                            setPage(
                                1,
                            );
                        }
                    }
                    className={
                        inputClass
                    }
                >

                    <option value="">
                        All Terrain Levels
                    </option>


                    {
                        TERRAIN_OPTIONS.map(
                            ([
                                value,
                                label,
                            ]) => (

                                <option
                                    key={
                                        value
                                    }
                                    value={
                                        value
                                    }
                                >
                                    {
                                        label
                                    }
                                </option>
                            )
                        )
                    }

                </select>

            </div>


            <DataTable
                rows={
                    rows
                }
                loading={
                    loading
                }
                meta={
                    meta
                }
                onPage={
                    setPage
                }
                columns={
                    columns
                }
            />


            {/* FORM MODAL */}

            {
                formOpen
                &&
                (

                    <Modal
                        title={
                            editing
                                ? 'Edit Location'
                                : 'Add Location'
                        }
                        onClose={
                            closeForm
                        }
                    >

                        <LocationForm
                            form={
                                form
                            }
                            setForm={
                                setForm
                            }
                            editing={
                                editing
                            }
                            saving={
                                saving
                            }
                            error={
                                formError
                            }
                            imagePreviews={
                                imagePreviews
                            }
                            selectImages={
                                selectImages
                            }
                            onSubmit={
                                submit
                            }
                            onCancel={
                                closeForm
                            }
                        />

                    </Modal>
                )
            }


            {/* VIEW MODAL */}

            {
                viewing
                &&
                (

                    <Modal
                        title={
                            viewing.name
                            ??
                            'Location'
                        }
                        onClose={
                            () =>
                                setViewing(
                                    null,
                                )
                        }
                    >

                        {
                            viewLoading
                                ? (

                                    <div className="py-16 text-center">

                                        <Loader2
                                            size={30}
                                            className="mx-auto animate-spin text-blue-600"
                                        />

                                    </div>
                                )
                                : (

                                    <LocationDetails
                                        location={
                                            viewing
                                        }
                                        deleting={
                                            deleting
                                        }
                                        onEdit={
                                            () => {

                                                const current =
                                                    viewing;


                                                setViewing(
                                                    null,
                                                );


                                                edit(
                                                    current,
                                                );
                                            }
                                        }
                                        onDelete={
                                            () =>
                                                remove(
                                                    viewing,
                                                )
                                        }
                                    />
                                )
                        }

                    </Modal>
                )
            }

        </AdminLayout>
    );
}


/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

function LocationForm({
    form,
    setForm,
    editing,
    saving,
    error,
    imagePreviews,
    selectImages,
    onSubmit,
    onCancel,
}) {

    const set =
        (
            key,
            value,
        ) =>
            setForm(
                previous => ({
                    ...previous,
                    [key]:
                        value,
                }),
            );


    const PROVINCE_OPTIONS =
        Object.keys(
            PROVINCE_DISTRICTS,
        ).map(
            province => [
                province,
                province,
            ],
        );

    
    const districtOptions =
        (
            PROVINCE_DISTRICTS[
                form.province
            ]
            ??
            []
        ).map(
            district => [
                district,
                district,
            ],
        );


    const existingImages =
        editing?.images
        ??
        [];


    return (

        <form
            onSubmit={
                onSubmit
            }
            className="space-y-6"
        >

            {
                error
                &&
                (

                    <Message
                        text={
                            error
                        }
                    />
                )
            }


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Location Name *"
                    value={
                        form.name
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'name',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Province *"
                    value={
                        form.province
                    }
                    options={[
                        [
                            '',
                            'Select Province',
                        ],
                        ...PROVINCE_OPTIONS,
                    ]}
                    onChange={
                        value => {

                            setForm(
                                previous => ({
                                    ...previous,

                                    province:
                                        value,

                                    district:
                                        '',
                                }),
                            );
                        }
                    }
                />


                <SelectField
                    label="District *"
                    value={
                        form.district
                    }
                    options={[
                        [
                            '',
                            form.province
                                ? 'Select District'
                                : 'Select Province First',
                        ],
                        ...districtOptions,
                    ]}
                    disabled={
                        !form.province
                    }
                    onChange={
                        value =>
                            set(
                                'district',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Elevation (metres)"
                    value={
                        form.elevation_meters
                    }
                    step="1"
                    onChange={
                        value =>
                            set(
                                'elevation_meters',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Location Type *"
                    value={
                        form.location_type
                    }
                    options={
                        LOCATION_TYPES
                    }
                    onChange={
                        value =>
                            set(
                                'location_type',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Terrain Difficulty *"
                    value={
                        form.terrain_difficulty
                    }
                    options={
                        TERRAIN_OPTIONS
                    }
                    onChange={
                        value =>
                            set(
                                'terrain_difficulty',
                                value,
                            )
                    }
                />

            </div>


            <TextareaField
                label="Description"
                value={
                    form.description
                }
                onChange={
                    value =>
                        set(
                            'description',
                            value,
                        )
                }
            />


            {/* REQUIREMENTS */}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                <h3 className="font-black text-slate-900">
                    Travel Requirements
                </h3>


                <div className="mt-4 grid gap-3 sm:grid-cols-2">

                    <CheckboxField
                        label="Requires Guide"
                        checked={
                            form.requires_guide
                        }
                        onChange={
                            value =>
                                set(
                                    'requires_guide',
                                    value,
                                )
                        }
                    />


                    <CheckboxField
                        label="Requires 4x4 Vehicle"
                        checked={
                            form.requires_4x4
                        }
                        onChange={
                            value =>
                                set(
                                    'requires_4x4',
                                    value,
                                )
                        }
                    />

                </div>

            </div>


            {/* MAP */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <h3 className="font-black text-slate-900">
                    Location Coordinates
                </h3>


                <p className="mt-1 text-sm text-slate-500">
                    Search or select the destination on the map.
                </p>


                <div className="mt-4">

                    <LocationMapPicker
                        latitude={
                            form.latitude
                            ||
                            null
                        }
                        longitude={
                            form.longitude
                            ||
                            null
                        }
                        onChange={({
                            latitude,
                            longitude,
                        }) => {

                            setForm(
                                previous => ({
                                    ...previous,

                                    latitude:
                                        Number(
                                            latitude,
                                        ).toFixed(
                                            6,
                                        ),

                                    longitude:
                                        Number(
                                            longitude,
                                        ).toFixed(
                                            6,
                                        ),
                                }),
                            );
                        }}
                    />

                </div>


                <div className="mt-5 grid gap-4 sm:grid-cols-2">

                    <InfoBox
                        label="Latitude"
                        value={
                            form.latitude
                        }
                    />

                    <InfoBox
                        label="Longitude"
                        value={
                            form.longitude
                        }
                    />

                </div>

            </div>


            {/* IMAGES */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <div className="flex items-start gap-3">

                    <Camera
                        size={20}
                        className="mt-0.5 text-blue-600"
                    />


                    <div>

                        <h3 className="font-black text-slate-900">
                            Location Images
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {
                                editing
                                    ? 'Current images are shown below. Selecting new images replaces the complete gallery.'
                                    : 'Upload between 1 and 10 images.'
                            }
                        </p>

                    </div>

                </div>


                {
                    existingImages.length > 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-wide text-slate-400">
                                Current Images
                            </p>


                            <ImageGrid
                                images={
                                    existingImages.map(
                                        image => ({
                                            id:
                                                image.id,

                                            url:
                                                image.image_url,
                                        }),
                                    )
                                }
                            />

                        </div>
                    )
                }


                {
                    imagePreviews.length > 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-wide text-blue-600">
                                New Image Preview
                            </p>


                            <ImageGrid
                                images={
                                    imagePreviews.map(
                                        (
                                            url,
                                            index,
                                        ) => ({
                                            id:
                                                index,

                                            url,
                                        }),
                                    )
                                }
                            />

                        </div>
                    )
                }


                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">

                    <Camera
                        size={16}
                    />

                    {
                        editing
                            ? 'Replace Images'
                            : 'Select Images'
                    }


                    <input
                        type="file"
                        hidden
                        multiple
                        accept="image/jpeg,image/png,image/jpg"
                        onChange={
                            selectImages
                        }
                    />

                </label>

            </div>


            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

                <button
                    type="button"
                    onClick={
                        onCancel
                    }
                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                    Cancel
                </button>


                <button
                    type="submit"
                    disabled={
                        saving
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >

                    {
                        saving
                        &&
                        (

                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        )
                    }

                    {
                        editing
                            ? 'Save Changes'
                            : 'Create Location'
                    }

                </button>

            </div>

        </form>
    );
}


/*
|--------------------------------------------------------------------------
| DETAILS
|--------------------------------------------------------------------------
*/

function LocationDetails({
    location,
    deleting,
    onEdit,
    onDelete,
}) {

    const images =
        (
            location.images
            ??
            []
        ).map(
            image => ({
                id:
                    image.id,

                url:
                    image.image_url,
            }),
        );


    return (

        <div className="space-y-7">

            <ImageGallery
                images={
                    images
                }
                name={
                    location.name
                }
            />


            <DetailSection
                title="Location Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Name"
                        value={
                            location.name
                        }
                    />

                    <Info
                        label="Province"
                        value={
                            location.province
                        }
                    />

                    <Info
                        label="District"
                        value={
                            location.district
                        }
                    />

                    <Info
                        label="Location Type"
                        value={
                            locationTypeLabel(
                                location.location_type,
                            )
                        }
                    />

                    <Info
                        label="Terrain Difficulty"
                        value={
                            pretty(
                                location.terrain_difficulty,
                            )
                        }
                    />

                    <Info
                        label="Elevation"
                        value={
                            location.elevation_meters !== null
                            &&
                            location.elevation_meters !== undefined
                                ? `${location.elevation_meters} m`
                                : null
                        }
                    />

                    <Info
                        label="Requires Guide"
                        value={
                            location.requires_guide
                                ? 'Yes'
                                : 'No'
                        }
                    />

                    <Info
                        label="Requires 4x4"
                        value={
                            location.requires_4x4
                                ? 'Yes'
                                : 'No'
                        }
                    />

                    <Info
                        label="Average Rating"
                        value={
                            ratingText(
                                location,
                            )
                        }
                    />

                    <Info
                        label="Reviews"
                        value={
                            location.reviews_count
                            ??
                            0
                        }
                    />

                    <Info
                        label="Associated Guides"
                        value={
                            location.guides_count
                            ??
                            location.guides?.length
                            ??
                            0
                        }
                    />

                    <Info
                        label="Latitude"
                        value={
                            location.latitude
                        }
                    />

                    <Info
                        label="Longitude"
                        value={
                            location.longitude
                        }
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Description"
            >

                <LongText
                    value={
                        location.description
                    }
                />

            </DetailSection>


            {
                location.guides?.length > 0
                &&
                (

                    <DetailSection
                        title="Associated Guides"
                    >

                        <div className="flex flex-wrap gap-2">

                            {
                                location.guides.map(
                                    guide => (

                                        <span
                                            key={
                                                guide.id
                                            }
                                            className="rounded-full bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                                        >
                                            {
                                                guide
                                                    .business_profile
                                                    ?.display_name
                                                ??
                                                guide.specialty
                                                ??
                                                `Guide #${guide.id}`
                                            }
                                        </span>
                                    )
                                )
                            }

                        </div>

                    </DetailSection>
                )
            }


            <DetailSection
                title="Record Information"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Location ID"
                        value={
                            location.id
                        }
                    />

                    <Info
                        label="Created"
                        value={
                            formatDateTime(
                                location.created_at,
                            )
                        }
                    />

                    <Info
                        label="Last Updated"
                        value={
                            formatDateTime(
                                location.updated_at,
                            )
                        }
                    />

                </div>

            </DetailSection>


            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-6">

                <button
                    type="button"
                    onClick={
                        onEdit
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >

                    <Pencil
                        size={16}
                    />

                    Edit

                </button>


                <button
                    type="button"
                    disabled={
                        deleting
                    }
                    onClick={
                        onDelete
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >

                    {
                        deleting
                            ? (

                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            )
                            : (

                                <Trash2
                                    size={16}
                                />
                            )
                    }

                    Delete

                </button>

            </div>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| DISPLAY HELPERS
|--------------------------------------------------------------------------
*/

function locationTypeLabel(
    value,
) {

    return LOCATION_TYPES.find(
        option =>
            option[0] === value,
    )?.[1]
        ??
        pretty(
            value,
        );
}


function pretty(
    value,
) {

    if (
        !value
    ) {

        return null;
    }


    return String(
        value,
    )
        .replaceAll(
            '_',
            ' ',
        )
        .replace(
            /\b\w/g,
            letter =>
                letter.toUpperCase(),
        );
}


function ratingText(
    location,
) {

    const rating =
        location.reviews_avg_rating;


    return rating !== null
    &&
    rating !== undefined
        ? `${Number(
            rating,
        ).toFixed(
            1,
        )} / 5`
        : 'No ratings yet';
}


function formatDateTime(
    value,
) {

    if (
        !value
    ) {

        return 'Not available';
    }


    const date =
        new Date(
            value,
        );


    return Number.isNaN(
        date.getTime(),
    )
        ? value
        : date.toLocaleString();
}


/*
|--------------------------------------------------------------------------
| IMAGE COMPONENTS
|--------------------------------------------------------------------------
*/

function ImageGrid({
    images,
}) {

    return (

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">

            {
                images.map(
                    image => (

                        <img
                            key={
                                image.id
                            }
                            src={
                                image.url
                            }
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-36 w-full rounded-xl border border-slate-200 object-cover"
                        />
                    )
                )
            }

        </div>
    );
}


function ImageGallery({
    images,
    name,
}) {

    if (
        !images.length
    ) {

        return (

            <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">

                <div className="text-center">

                    <Camera
                        size={30}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm font-semibold text-slate-500">
                        No Location images.
                    </p>

                </div>

            </div>
        );
    }


    return (

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {
                images.map(
                    (
                        image,
                        index,
                    ) => (

                        <img
                            key={
                                image.id
                            }
                            src={
                                image.url
                            }
                            alt={`${name} ${index + 1}`}
                            loading="lazy"
                            decoding="async"
                            className={
                                index === 0
                                    ? 'h-64 w-full rounded-2xl border border-slate-200 object-cover sm:col-span-2'
                                    : 'h-48 w-full rounded-2xl border border-slate-200 object-cover'
                            }
                        />
                    )
                )
            }

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| SMALL COMPONENTS
|--------------------------------------------------------------------------
*/

function DetailSection({
    title,
    children,
}) {

    return (

        <section className="border-t border-slate-100 pt-6">

            <h3 className="mb-4 font-black text-slate-900">
                {
                    title
                }
            </h3>

            {
                children
            }

        </section>
    );
}


function Field({
    label,
    children,
}) {

    return (

        <label className="block">

            <span className="text-sm font-black text-slate-700">
                {
                    label
                }
            </span>

            <div className="mt-2">
                {
                    children
                }
            </div>

        </label>
    );
}


function TextField({
    label,
    value,
    onChange,
    required = false,
}) {

    return (

        <Field label={label}>

            <input
                type="text"
                value={
                    value
                    ??
                    ''
                }
                required={
                    required
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function NumberField({
    label,
    value,
    onChange,
    step = 'any',
}) {

    return (

        <Field label={label}>

            <input
                type="number"
                step={
                    step
                }
                value={
                    value
                    ??
                    ''
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function SelectField({
    label,
    value,
    options,
    onChange,
    disabled = false,
}) {

    return (

        <Field label={label}>

            <select
                value={
                    value
                }
                disabled={
                    disabled
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    `${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`
                }
            >

                {
                    options.map(
                        ([
                            optionValue,
                            optionLabel,
                        ]) => (

                            <option
                                key={
                                    optionValue
                                }
                                value={
                                    optionValue
                                }
                            >
                                {
                                    optionLabel
                                }
                            </option>
                        )
                    )
                }

            </select>

        </Field>
    );
}


function TextareaField({
    label,
    value,
    onChange,
}) {

    return (

        <Field label={label}>

            <textarea
                rows={5}
                value={
                    value
                    ??
                    ''
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function CheckboxField({
    label,
    checked,
    onChange,
}) {

    return (

        <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">

            <input
                type="checkbox"
                checked={
                    Boolean(
                        checked,
                    )
                }
                onChange={
                    event =>
                        onChange(
                            event.target.checked,
                        )
                }
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />

            <span className="text-sm font-bold text-slate-700">
                {
                    label
                }
            </span>

        </label>
    );
}


function Info({
    label,
    value,
}) {

    const hasValue =
        value !== null
        &&
        value !== undefined
        &&
        value !== '';


    return (

        <div>

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>

            <p className="mt-1 break-words text-sm font-semibold leading-6 text-slate-700">
                {
                    hasValue
                        ? value
                        : 'Not provided'
                }
            </p>

        </div>
    );
}


function InfoBox({
    label,
    value,
}) {

    return (

        <div className="rounded-xl bg-slate-50 p-4">

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
                {
                    value
                    ||
                    'Not selected'
                }
            </p>

        </div>
    );
}


function LongText({
    value,
}) {

    return (

        <div className="rounded-xl bg-slate-50 p-4">

            {
                value
                    ? (

                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                            {
                                value
                            }
                        </p>
                    )
                    : (

                        <p className="text-sm text-slate-400">
                            Not provided
                        </p>
                    )
            }

        </div>
    );
}


function Message({
    success = false,
    text,
}) {

    return (

        <div
            className={
                `mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm font-semibold ${
                    success
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                }`
            }
        >

            {
                success
                    ? (
                        <BadgeCheck
                            size={18}
                            className="shrink-0"
                        />
                    )
                    : (
                        <CircleAlert
                            size={18}
                            className="shrink-0"
                        />
                    )
            }

            {
                text
            }

        </div>
    );
}


function Modal({
    title,
    children,
    onClose,
}) {

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">

            <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">

                    <h2 className="text-lg font-black text-slate-950">
                        {
                            title
                        }
                    </h2>


                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                    >

                        <X
                            size={20}
                        />

                    </button>

                </div>


                <div className="p-6">
                    {
                        children
                    }
                </div>

            </div>

        </div>
    );
}