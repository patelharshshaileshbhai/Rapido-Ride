import React from 'react';
import { motion } from 'framer-motion';
import { Bike } from 'lucide-react';

const SplashScreen: React.FC = () => {
    return (
        <div className="h-screen w-screen bg-primary flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Circles */}
            <motion.div
                className="absolute w-96 h-96 bg-white opacity-10 rounded-full"
                animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, type: "spring" }}
                className="z-10 bg-black p-6 rounded-full shadow-2xl"
            >
                <Bike size={64} className="text-primary" />
            </motion.div>

            <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-4xl font-bold mt-6 tracking-tight text-secondary"
            >
                Rapido
            </motion.h1>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-sm font-medium mt-2 text-gray-800 uppercase tracking-widest"
            >
                Bike Taxi
            </motion.p>
        </div>
    );
};

export default SplashScreen;
