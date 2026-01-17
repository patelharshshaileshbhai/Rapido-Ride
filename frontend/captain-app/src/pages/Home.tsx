import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth.store';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { LogOut, MapPin, Navigation, RefreshCw } from 'lucide-react';
import OlaMap from '../components/OlaMap';

interface TripRequest {
    id: string;
    pickupAddress: string;
    dropAddress: string;
    estimatedFare: number;
    distance: number;
    pickupLat: number;
    pickupLng: number;
}

const Home: React.FC = () => {
    const { user, logout } = useAuthStore();
    const [isOnline, setIsOnline] = useState(false);
    const [requests, setRequests] = useState<TripRequest[]>([]);
    const [currentRide, setCurrentRide] = useState<TripRequest | null>(null);
    const [loading, setLoading] = useState(false);

    // Mock Captain Location (Bangalore)
    const CAPTAIN_COORDS = { lat: 12.9716, lng: 77.5946 };

    useEffect(() => {
        fetchProfile();
    }, []);

    useEffect(() => {
        if (isOnline) {
            fetchRequests();
            updateLocation(); // Ensure location is sent when online
            const interval = setInterval(() => {
                fetchRequests();
                updateLocation();
            }, 10000); // Poll every 10s
            return () => clearInterval(interval);
        }
    }, [isOnline]);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/captain/profile');
            console.log('Captain Profile:', res.data);
            setIsOnline(res.data.status === 'ONLINE');
        } catch (err) {
            console.error('Fetch Profile Error', err);
        }
    };

    const updateLocation = async () => {
        try {
            await api.put('/captain/location', {
                lat: CAPTAIN_COORDS.lat,
                lng: CAPTAIN_COORDS.lng
            });
        } catch (err) {
            console.error('Update Location Error', err);
        }
    };

    const fetchRequests = async () => {
        try {
            // Real usage: pass actual lat/lng
            const res = await api.get('/trip/nearby/requests', {
                params: {
                    lat: CAPTAIN_COORDS.lat,
                    lng: CAPTAIN_COORDS.lng,
                    radius: 10
                }
            });
            console.log('Nearby Requests:', res.data);
            setRequests(res.data);
        } catch (err) {
            console.error('Fetch Requests Error', err);
        }
    };

    const toggleStatus = async () => {
        const newStatus = !isOnline;
        try {
            await api.put('/captain/status', {
                status: newStatus ? 'ONLINE' : 'OFFLINE'
            });
            setIsOnline(newStatus);
            toast.success(newStatus ? 'You are now ONLINE' : 'You are now OFFLINE');
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to update status');
        }
    };

    const acceptRide = async (tripId: string) => {
        try {
            setLoading(true);
            const res = await api.post(`/trip/${tripId}/accept`);
            toast.success('Trip Accepted!');
            setCurrentRide(res.data);
            setRequests([]); // Clear requests as we are on trip
        } catch (err: any) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Failed to accept ride');
        } finally {
            setLoading(false);
        }
    };

    const completeRide = async () => {
        if (!currentRide) return;
        try {
            setLoading(true);
            await api.put(`/trip/${currentRide.id}/complete`);
            toast.success('Trip Completed!');
            setCurrentRide(null);
            fetchRequests();
        } catch (err: any) {
            console.error(err);
            toast.error('Failed to complete ride');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen relative bg-gray-100 flex flex-col">
            {/* Header */}
            <div className="bg-white p-4 shadow-md flex justify-between items-center z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center font-bold">
                        {user?.name?.[0] || 'C'}
                    </div>
                    <div>
                        <h2 className="font-bold">{user?.name}</h2>
                        <p className="text-xs text-gray-500">{user?.role === 'CAPTAIN' ? 'Captain' : 'User'}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        size="sm"
                        variant={isOnline ? 'primary' : 'outline'}
                        className={isOnline ? 'bg-green-500 border-green-500 hover:bg-green-600' : 'border-gray-400 text-gray-400'}
                        onClick={toggleStatus}
                    >
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                    </Button>
                    <Button variant="ghost" className="text-red-500" onClick={logout}>
                        <LogOut size={20} />
                    </Button>
                </div>
            </div>

            {/* Map Area (Background) */}
            <div className="flex-1 relative">
                <OlaMap center={CAPTAIN_COORDS} />

                {/* Overlay for Requests */}
                {isOnline && !currentRide && (
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-transparent pointer-events-none">
                        <div className="pointer-events-auto space-y-4 max-h-[60vh] overflow-y-auto">
                            {requests.length === 0 ? (
                                <div className="bg-white p-4 rounded-xl shadow-lg text-center animate-pulse">
                                    <p className="text-gray-500">Scanning for rides...</p>
                                </div>
                            ) : (
                                requests.map(req => (
                                    <div key={req.id} className="bg-white p-5 rounded-xl shadow-xl animate-slide-up border-l-4 border-yellow-400">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    <p className="text-sm font-semibold">{req.pickupAddress || 'Pickup Location'}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                    <p className="text-sm font-semibold">{req.dropAddress || 'Drop Location'}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <h3 className="text-xl font-bold">₹{req.estimatedFare}</h3>
                                                <p className="text-xs text-gray-500">{(req.distance / 1000).toFixed(1)} km</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3 mt-4">
                                            <Button variant="outline" fullWidth className="text-gray-500">Ignore</Button>
                                            <Button fullWidth onClick={() => acceptRide(req.id)} isLoading={loading}>Accept Ride</Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Current Ride View */}
                {currentRide && (
                    <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 shadow-2xl animate-slide-up">
                        <h2 className="text-lg font-bold mb-4 text-center">Current Ride</h2>
                        <div className="space-y-4 mb-6">
                            <div className="flex items-center gap-3">
                                <Navigation className="text-blue-500" />
                                <div>
                                    <p className="text-xs text-gray-400">Heading to Drop</p>
                                    <p className="font-semibold">{currentRide.dropAddress}</p>
                                </div>
                            </div>
                        </div>
                        <Button fullWidth className="bg-green-600 hover:bg-green-700" onClick={completeRide} isLoading={loading}>
                            Complete Ride
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;
