import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { useAuthStore } from '../store/auth.store';

const Register: React.FC = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: state?.phone || ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/register/user', formData);
            const { accessToken, user } = res.data;
            setAuth(accessToken, user);
            navigate('/home');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col px-6 py-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Create Profile</h1>
                <p className="text-gray-500 mt-2">Finish setting up your account</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-6">
                <Input
                    label="Phone Number"
                    value={formData.phone}
                    disabled
                    className="bg-gray-100 text-gray-500"
                />

                <Input
                    label="Full Name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                />

                <Input
                    label="Email (Optional)"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                />

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <Button type="submit" fullWidth disabled={loading}>
                    Create Account
                </Button>
            </form>
        </div>
    );
};

export default Register;
