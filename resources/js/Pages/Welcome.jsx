import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Hero from '@/Components/Public/Hero';
import HomeBanners from '@/Components/Public/HomeBanners';
import AboutUs from '@/Components/Public/AboutUs';

export default function Welcome() {
    return (
        <PublicLayout>
            <Head title="ATHARAMAN — Explore Sri Lanka" />
            <Hero />
            <HomeBanners />
            <AboutUs />
        </PublicLayout>
    );
}
