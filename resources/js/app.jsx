import '../css/app.css';
import './bootstrap';
import 'leaflet/dist/leaflet.css';

import {
    createInertiaApp,
} from '@inertiajs/react';

import {
    resolvePageComponent,
} from 'laravel-vite-plugin/inertia-helpers';

import {
    createRoot,
} from 'react-dom/client';

import {
    ConfirmProvider,
} from '@/Contexts/ConfirmContext';


const appName =
    'ATHARAMAN - Explore Sri Lanka';


createInertiaApp({

    title:
        () =>
            appName,


    resolve:
        name =>
            resolvePageComponent(
                `./Pages/${name}.jsx`,
                import.meta.glob(
                    './Pages/**/*.jsx',
                ),
            ),


    setup({
        el,
        App,
        props,
    }) {

        const root =
            createRoot(
                el,
            );


        root.render(

            <ConfirmProvider>

                <App
                    {...props}
                />

            </ConfirmProvider>
        );
    },


    progress: {
        color:
            '#166534',
    },
});