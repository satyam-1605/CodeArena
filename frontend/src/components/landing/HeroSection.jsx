import React, { Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import WebGLFallback from './WebGLFallback';

const HeroScene = React.lazy(() => import('./HeroScene'));

const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.15 } }
};

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }
};

const HeroSection = () => {
    const ref = useRef(null);
    const reducedMotion = useReducedMotion();
    const webglSupported = useWebGLSupport();

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start start', 'end start']
    });

    const sceneOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
    const sceneScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.95]);

    const Wrapper = reducedMotion ? 'div' : motion.div;
    const Item = reducedMotion ? 'div' : motion.div;

    return (
        <section
            ref={ref}
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(180deg, #0a0a0f 0%, #0d0d15 100%)' }}
        >
            {/* 3D Background */}
            <motion.div
                className="absolute inset-0 z-0"
                style={reducedMotion ? {} : { opacity: sceneOpacity, scale: sceneScale }}
            >
                {webglSupported ? (
                    <Suspense fallback={<WebGLFallback />}>
                        <HeroScene />
                    </Suspense>
                ) : (
                    <WebGLFallback />
                )}
            </motion.div>

            {/* Content */}
            <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
                <Wrapper
                    {...(!reducedMotion && { variants: stagger, initial: 'hidden', animate: 'visible' })}
                    className="space-y-6"
                >
                    {/* Badge */}
                    <Item {...(!reducedMotion && { variants: fadeUp })}>
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase glass text-[#8888a0]">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            The Ultimate Coding Arena
                        </span>
                    </Item>

                    {/* Headline */}
                    <Item {...(!reducedMotion && { variants: fadeUp })}>
                        <h1 className="font-inter text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
                            <span className="text-[#f0f0f5]">Master DSA.</span>
                            <br />
                            <span className="gradient-text">Win Battles. Ace Interviews.</span>
                        </h1>
                    </Item>

                    {/* Subtitle */}
                    <Item {...(!reducedMotion && { variants: fadeUp })}>
                        <p className="font-inter text-base sm:text-lg md:text-xl text-[#8888a0] max-w-2xl mx-auto leading-relaxed">
                            Practice algorithms with an AI interviewer, battle friends in real-time,
                            visualize data structures, and compete in global contests — all in one platform.
                        </p>
                    </Item>

                    {/* CTAs */}
                    <Item {...(!reducedMotion && { variants: fadeUp })} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                        <Link
                            to="/signup"
                            className="btn-shimmer px-8 py-4 text-lg font-semibold text-white rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-blue-500/25"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}
                        >
                            Start Coding Free
                        </Link>
                        <a
                            href="#features"
                            className="px-8 py-4 text-lg font-semibold text-[#f0f0f5] glass rounded-xl transition-all duration-200 hover:scale-[1.02] hover:bg-white/[0.06]"
                        >
                            Explore Features
                        </a>
                    </Item>
                </Wrapper>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
                animate={reducedMotion ? {} : { y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
                <ChevronDown className="w-6 h-6 text-[#555566]" />
            </motion.div>
        </section>
    );
};

export default HeroSection;
