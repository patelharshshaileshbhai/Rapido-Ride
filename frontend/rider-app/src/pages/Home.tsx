import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth.store';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { MapPin, Navigation, Menu, Bike, Car } from 'lucide-react';
import { api } from '../services/api';
import OlaMap from '../components/OlaMap';

const Home: React.FC = () => {
    const { user, logout } = useAuthStore();
    const [step, setStep] = useState<'location' | 'vehicle'>('location');
    const [pickup, setPickup] = useState('Current Location');
    const [drop, setDrop] = useState('');
    const [fares, setFares] = useState<{ bike: number; auto: number } | null>(null);
    const [loading, setLoading] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false); // Sidebar state

    // Mock Coordinates for Demo (Bangalore)
    const PICKUP_COORDS = { lat: 12.9716, lng: 77.5946 };
    const DROP_COORDS = { lat: 12.9352, lng: 77.6245 };

    const handleSearch = async () => {
        if (!drop) {
            alert('Please enter a destination');
            return;
        }
        setLoading(true);
        console.log('Sending Estimate Request...');
        try {
            // Call Estimate API with mock coords
            const res = await api.post('/trip/estimate', {
                pickupLat: PICKUP_COORDS.lat,
                pickupLng: PICKUP_COORDS.lng,
                dropLat: DROP_COORDS.lat,
                dropLng: DROP_COORDS.lng
            });
            console.log('Estimate Response:', res.data);
            setFares(res.data.fares);
            setStep('vehicle');
            toast.success('Fares calculated!');
        } catch (err: any) {
            console.error('Estimate Error:', err);
            toast.error(err.response?.data?.message || 'Failed to get estimate');
        } finally {
            setLoading(false);
        }
    };

    const handleBook = async (vehicleType: 'BIKE' | 'AUTO') => {
        try {
            await api.post('/trip/request', {
                pickupLat: PICKUP_COORDS.lat,
                pickupLng: PICKUP_COORDS.lng,
                pickupAddress: pickup,
                dropLat: DROP_COORDS.lat,
                dropLng: DROP_COORDS.lng,
                dropAddress: drop,
                vehicleType
            });
            toast.success('Ride Requested! Searching for Captain...');
        } catch (err: any) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Booking Failed');
        }
    };

    return (
        <div className="h-screen w-screen relative bg-gray-50 overflow-hidden flex flex-col">
            {/* Ola Map Background */}
            <div className="absolute inset-0 z-0">
                <OlaMap center={PICKUP_COORDS} />
            </div>

            {/* Top Bar */}
            <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
                <Button variant="secondary" className="p-2 rounded-full shadow-lg bg-white text-black" onClick={() => setIsMenuOpen(true)}>
                    <Menu size={24} />
                </Button>
                <div className="bg-white px-4 py-2 rounded-full shadow-lg font-semibold text-sm">
                    {user?.name}
                </div>
            </div>

            {/* Sidebar Menu */}
            {isMenuOpen && (
                <div className="absolute inset-0 z-50 flex">
                    {/* Backdrop */}
                    <div className="flex-1 bg-black/50" onClick={() => setIsMenuOpen(false)}></div>
                    {/* Menu Content */}
                    <div className="w-64 bg-white h-full p-6 shadow-xl animate-slide-in-left">
                        <h2 className="text-xl font-bold mb-6">Menu</h2>
                        <div className="space-y-4">
                            <div className="p-3 bg-gray-100 rounded-lg">
                                <p className="font-semibold">{user?.name}</p>
                                <p className="text-xs text-gray-500">{user?.phone}</p>
                            </div>
                            <Button variant="outline" fullWidth onClick={logout} className="border-red-500 text-red-500 hover:bg-red-50">
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bottom Sheet */}
            <div className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-10 p-6 transition-all duration-300 ${step === 'vehicle' ? 'h-[60%]' : 'h-auto'}`}>

                {step === 'location' && (
                    <div className="animate-slide-up">
                        <h2 className="text-xl font-bold mb-4">Where are you going?</h2>
                        <div className="space-y-4">
                            <div className="relative">
                                <div className="absolute left-3 top-3.5 text-green-600">
                                    <div className="w-2 h-2 rounded-full bg-green-600 ring-4 ring-green-100"></div>
                                </div>
                                <Input
                                    value={pickup}
                                    onChange={(e) => setPickup(e.target.value)}
                                    className="bg-gray-100 border-none pl-10"
                                />
                            </div>
                            <div className="relative">
                                <div className="absolute left-3 top-3.5 text-red-500">
                                    <MapPin size={20} fill="#ef4444" className="text-red-500" />
                                </div>
                                <Input
                                    placeholder="Search Destination"
                                    value={drop}
                                    onChange={(e) => setDrop(e.target.value)}
                                    className="bg-gray-100 border-none pl-12 font-semibold"
                                />
                            </div>
                            <Button fullWidth onClick={handleSearch} disabled={!drop || loading}>
                                {loading ? 'Checking Fares...' : 'Find Requests'}
                            </Button>
                        </div>
                    </div>
                )}

                {step === 'vehicle' && fares && (
                    <div className="animate-fade-in relative h-full">
                        <div className="flex items-center gap-2 mb-4 cursor-pointer" onClick={() => setStep('location')}>
                            <span className="text-gray-400 text-sm">Back</span>
                        </div>
                        <h2 className="text-xl font-bold mb-4">Choose a ride</h2>

                        <div className="space-y-3 overflow-y-auto pb-20">
                            {/* Bike Option */}
                            <div
                                className="flex items-center justify-between p-4 border-2 border-primary bg-yellow-50 rounded-xl cursor-pointer transition-transform active:scale-95"
                                onClick={() => handleBook('BIKE')}
                            >
                                <div className="flex items-center gap-4">
                                    <Bike size={32} />
                                    <div>
                                        <h3 className="font-bold">Rapido Bike</h3>
                                        <p className="text-xs text-gray-500">2 min away</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h3 className="font-bold">₹{fares.bike}</h3>
                                </div>
                            </div>

                            {/* Auto Option */}
                            <div
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-transform active:scale-95"
                                onClick={() => handleBook('AUTO')}
                            >
                                <div className="flex items-center gap-4">
                                    <Car size={32} />
                                    <div>
                                        <h3 className="font-bold">Auto</h3>
                                        <p className="text-xs text-gray-500">5 min away</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h3 className="font-bold">₹{fares.auto}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;
