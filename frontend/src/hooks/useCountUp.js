import { useState, useEffect, useRef } from 'react';

export const useCountUp = (target, duration = 2000, startOnMount = false) => {
    const [count, setCount] = useState(0);
    const [started, setStarted] = useState(startOnMount);
    const rafRef = useRef(null);

    const start = () => setStarted(true);

    useEffect(() => {
        if (!started) return;

        const startTime = performance.now();

        const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeOutExpo(progress);

            setCount(Math.floor(eased * target));

            if (progress < 1) {
                rafRef.current = requestAnimationFrame(animate);
            } else {
                setCount(target);
            }
        };

        rafRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(rafRef.current);
    }, [started, target, duration]);

    return { count, start };
};
