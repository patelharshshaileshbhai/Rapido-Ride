import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bike } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useAuthStore } from '../store/auth.store';

const Login: React.FC = () => {
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // 1. Try Login
            const res = await api.post('/auth/login/captain', { phone });

            // 2. Success 
            const { accessToken } = res.data;
            // Since loginCaptain doesn't return user object, we mock it or use what we have
            const userMock = {
                id: 'captain_id', // Ideally from token decode
                name: 'Captain',
                phone: phone,
                role: 'CAPTAIN'
            };

            setAuth(accessToken, userMock);
            navigate('/home');

        } catch (err: any) {
            // For MVP, if login fails, maybe they need to register? 
            // Or show error
            if (err.response?.status === 404) {
                navigate('/register', { state: { phone } });
            } else {
                setError(err.response?.data?.message || 'Login failed.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col px-6 py-12">
            <div className="flex-1 flex flex-col justify-center">
                <div className="mb-10">
                    <div className="bg-primary w-16 h-16 rounded-full flex items-center justify-center mb-6">
                        <Bike size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Let's get started</h1>
                    <p className="text-gray-500 mt-2">Enter your phone number to continue</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <Input
                        type="tel"
                        placeholder="+91 98765 43210"
                        label="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                    />

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <Button type="submit" fullWidth disabled={loading} className="flex justify-between items-center group">
                        {loading ? 'Processing...' : 'Continue'}
                        {!loading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                    </Button>
                </form>
            </div>

            <div className="text-center text-xs text-gray-400">
                By continuing, you agree to our Terms of Service and Privacy Policy.
            </div>
        </div>
    );
};

export default Login;
