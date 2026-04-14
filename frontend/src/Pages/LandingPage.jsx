import React from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import CodePreviewSection from '../components/landing/CodePreviewSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import StatsSection from '../components/landing/StatsSection';
import CTASection from '../components/landing/CTASection';
import LandingFooter from '../components/landing/LandingFooter';

const SectionDivider = () => (
    <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.15), transparent)' }} />
);

const LandingPage = () => {
    return (
        <div className="font-inter" style={{ background: '#0a0a0f', color: '#f0f0f5' }}>
            <Navbar />
            <HeroSection />
            <SectionDivider />
            <FeaturesSection />
            <SectionDivider />
            <CodePreviewSection />
            <SectionDivider />
            <HowItWorksSection />
            <SectionDivider />
            <StatsSection />
            <SectionDivider />
            <CTASection />
            <LandingFooter />
        </div>
    );
};

export default LandingPage;
