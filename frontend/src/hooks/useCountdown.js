import { useState, useEffect } from 'react';

export const useCountdown = (initialSeconds) => {
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval = null;
        if (isActive && secondsLeft > 0) {
            interval = setInterval(() => {
                setSecondsLeft((seconds) => seconds - 1);
            }, 1000);
        } else if (secondsLeft === 0) {
            clearInterval(interval);
            setIsActive(false);
        }
        return () => clearInterval(interval);
    }, [isActive, secondsLeft]);

    const startCountdown = () => setIsActive(true);
    const stopCountdown = () => setIsActive(false);
    const resetCountdown = (newSeconds = initialSeconds) => {
        setIsActive(false);
        setSecondsLeft(newSeconds);
    };

    return { secondsLeft, isActive, startCountdown, stopCountdown, resetCountdown };
};
