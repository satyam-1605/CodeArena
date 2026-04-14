import { useState, useEffect, useCallback } from 'react';

export const useSpeechRecognition = () => {
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recog = new SpeechRecognition();
            recog.continuous = true;
            recog.interimResults = true;
            recog.lang = 'en-US';

            recog.onresult = (event) => {
                // Only append final results to prevent duplication
                let currentTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const result = event.results[i];
                    if (result.isFinal) {
                        currentTranscript += result[0].transcript + ' ';
                    }
                }
                if (currentTranscript) {
                    setTranscript(prev => prev + currentTranscript);
                }
            };

            recog.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
            };

            recog.onend = () => {
                setIsListening(false);
            };
        } else {
            console.error("Speech recognition not supported in this browser.");
        }
    }, []);

    const startListening = useCallback(() => {
        if (recognition && recognition.state !== 'running') {
            setTranscript('');
            recognition.start();
            setIsListening(true);
        }
    }, [recognition]);

    const stopListening = useCallback(() => {
        if (recognition) {
            recognition.stop();
            setIsListening(false);
        }
    useEffect(() => {
        return () => {
            if (recognition) {
                recognition.stop();
                recognition.onresult = null;
                recognition.onerror = null;
                recognition.onend = null;
            }
        };
    }, [recognition]);
        setTranscript('');
    }, []);

    return { transcript, isListening, startListening, stopListening, resetTranscript, supported: !!recognition };
};
