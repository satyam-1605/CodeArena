import React, { useRef, useEffect } from 'react';
import { useInView } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp';

const AnimatedCounter = ({ target, suffix = '', prefix = '', duration = 2000 }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const { count, start } = useCountUp(target, duration);

    useEffect(() => {
        if (isInView) start();
    }, [isInView, start]);

    return (
        <span ref={ref} className="tabular-nums">
            {prefix}{count.toLocaleString()}{suffix}
        </span>
    );
};

export default AnimatedCounter;
