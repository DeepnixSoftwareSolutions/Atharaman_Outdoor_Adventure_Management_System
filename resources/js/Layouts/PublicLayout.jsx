import Navbar from '@/Components/Public/Navbar';
import Footer from '@/Components/Public/Footer';

export default function PublicLayout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <Navbar />
            <main className="flex-grow">
                {children}
            </main>
            <Footer />
        </div>
    );
}