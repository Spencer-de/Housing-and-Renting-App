//time.tsx

import { useState, useEffect } from 'react';

export function useTimeBasedGreeting() {
    const [greeting, setGreeting] = useState<string>('');

    const getTimeBasedGreeting = () => {
        const currentHour = new Date().getHours();

        if (currentHour >= 5 && currentHour < 12) {
            return 'Good Morning';
        } else if (currentHour >= 12 && currentHour < 17) {
            return 'Good Afternoon';
        } else if (currentHour >= 17 && currentHour < 22) {
            return 'Good Evening';
        } else {
            return 'Good Night';
        }
    };

    useEffect(() => {
        // Set initial greeting
        setGreeting(getTimeBasedGreeting());

        // Update greeting every minute to ensure accuracy
        const interval = setInterval(() => {
            setGreeting(getTimeBasedGreeting());
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    return greeting;
}