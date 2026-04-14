import React from 'react';
import { UserPlus, Target, TrendingUp } from 'lucide-react';
import SectionWrapper, { FadeUpItem } from './SectionWrapper';

const steps = [
    {
        icon: UserPlus,
        number: '01',
        title: 'Sign Up',
        description: 'Create your free account in seconds. Jump straight into solving problems.'
    },
    {
        icon: Target,
        number: '02',
        title: 'Choose Your Arena',
        description: 'Pick your challenge — solo problems, AI interviews, multiplayer battles, or live contests.'
    },
    {
        icon: TrendingUp,
        number: '03',
        title: 'Level Up',
        description: 'Track your stats, climb the leaderboard, and build the skills to ace any technical interview.'
    }
];

const HowItWorksSection = () => {
    return (
        <section className="py-24 px-4" style={{ background: '#0a0a0f' }}>
            <div className="max-w-5xl mx-auto">
                <SectionWrapper className="text-center mb-16">
                    <h2 className="font-inter text-3xl sm:text-4xl md:text-5xl font-bold text-[#f0f0f5] mb-4">
                        How it <span className="gradient-text">works</span>
                    </h2>
                    <p className="font-inter text-[#8888a0] text-lg">
                        Get started in under a minute.
                    </p>
                </SectionWrapper>

                <SectionWrapper stagger className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                    {/* Connecting line (desktop only) */}
                    <div className="hidden md:block absolute top-16 left-[16.67%] right-[16.67%] h-px bg-gradient-to-r from-transparent via-[#1e1e2e] to-transparent" />

                    {steps.map((step, i) => (
                        <FadeUpItem key={step.number} className="relative text-center">
                            {/* Number badge */}
                            <div className="relative z-10 w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center text-sm font-bold"
                                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff' }}
                            >
                                {step.number}
                            </div>

                            <h3 className="font-inter text-xl font-semibold text-[#f0f0f5] mb-2">
                                {step.title}
                            </h3>
                            <p className="font-inter text-sm text-[#8888a0] leading-relaxed max-w-xs mx-auto">
                                {step.description}
                            </p>
                        </FadeUpItem>
                    ))}
                </SectionWrapper>
            </div>
        </section>
    );
};

export default HowItWorksSection;
