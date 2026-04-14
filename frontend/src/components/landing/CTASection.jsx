import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import SectionWrapper from './SectionWrapper';
import { useMobileDetect } from '../../hooks/useMobileDetect';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';

const CTAScene = React.lazy(() => import('./CTAScene'));

const CTASection = () => {
    const isMobile = useMobileDetect();
    const webglSupported = useWebGLSupport();
    const show3D = !isMobile && webglSupported;

    return (
        <section className="py-24 px-4 relative overflow-hidden" style={{ background: '#0a0a0f' }}>
            {/* Radial glow */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.08) 0%, transparent 60%)' }}
            />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-12">
                    {/* Text */}
                    <SectionWrapper className="flex-1 text-center lg:text-left">
                        <h2 className="font-inter text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#f0f0f5] mb-4 leading-tight">
                            Ready to enter
                            <br />
                            <span className="gradient-text">the Arena?</span>
                        </h2>
                        <p className="font-inter text-[#8888a0] text-lg mb-8 max-w-lg">
                            Join thousands of developers sharpening their skills. Start solving, competing, and learning — completely free.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <Link
                                to="/signup"
                                className="btn-shimmer px-8 py-4 text-lg font-semibold text-white rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-blue-500/25"
                                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}
                            >
                                Get Started Free
                            </Link>
                            <Link
                                to="/login"
                                className="px-8 py-4 text-lg font-semibold text-[#f0f0f5] glass rounded-xl transition-all duration-200 hover:scale-[1.02] hover:bg-white/[0.06]"
                            >
                                Sign In
                            </Link>
                        </div>
                    </SectionWrapper>

                    {/* 3D Scene */}
                    {show3D && (
                        <div className="w-80 h-80 flex-shrink-0">
                            <Suspense fallback={<div className="w-full h-full rounded-full" style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)' }} />}>
                                <CTAScene />
                            </Suspense>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CTASection;
