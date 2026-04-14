import { useState, useEffect, useRef, useCallback } from 'react';

export const useTypingEffect = (text, speed = 40, startOnMount = false) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);
    const [started, setStarted] = useState(startOnMount);
    const indexRef = useRef(0);
    const timerRef = useRef(null);

    const start = useCallback(() => {
        indexRef.current = 0;
        setDisplayedText('');
        setIsComplete(false);
        setStarted(true);
    }, []);

    const restart = useCallback(() => {
        indexRef.current = 0;
        setDisplayedText('');
        setIsComplete(false);
        setStarted(true);
    }, []);

    useEffect(() => {
        if (!started || !text) return;
        
        // Reset on text/start change
        indexRef.current = 0;
        setDisplayedText('');
        setIsComplete(false);

        timerRef.current = setInterval(() => {
            indexRef.current += 1;
            if (indexRef.current >= text.length) {
                setDisplayedText(text);
                setIsComplete(true);
                clearInterval(timerRef.current);
            } else {
                setDisplayedText(text.slice(0, indexRef.current));
            }
        }, speed);

        return () => clearInterval(timerRef.current);
    }, [started, text, speed]);

    return { displayedText, isComplete, start, restart };
};
