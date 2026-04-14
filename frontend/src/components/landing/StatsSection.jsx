import React from 'react';
import { Code2, Users, Send, Bot } from 'lucide-react';
import SectionWrapper, { FadeUpItem } from './SectionWrapper';
import AnimatedCounter from './AnimatedCounter';

const stats = [
    { icon: Code2, target: 500, suffix: '+', label: 'Problems', color: '#3b82f6' },
    { icon: Users, target: 10000, suffix: '+', label: 'Active Users', color: '#8b5cf6' },
    { icon: Send, target: 50000, suffix: '+', label: 'Submissions', color: '#06b6d4' },
    { icon: Bot, target: 24, suffix: '/7', label: 'AI Interviews', color: '#22c55e' }
];

const StatsSection = () => {
    return (
        <section className="py-24 px-4" style={{ background: '#0d0d15' }}>
            <div className="max-w-5xl mx-auto">
                <SectionWrapper className="text-center mb-12">
                    <h2 className="font-inter text-3xl sm:text-4xl font-bold text-[#f0f0f5] mb-4">
                        Trusted by developers <span className="gradient-text">worldwide</span>
                    </h2>
                </SectionWrapper>

                <SectionWrapper stagger className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {stats.map((stat) => (
                        <FadeUpItem key={stat.label}>
                            <div className="glass rounded-2xl p-6 text-center">
                                <stat.icon size={28} className="mx-auto mb-3" style={{ color: stat.color }} />
                                <div className="font-inter text-3xl sm:text-4xl font-extrabold text-[#f0f0f5] mb-1">
                                    <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                                </div>
                                <p className="font-inter text-sm text-[#8888a0]">{stat.label}</p>
                            </div>
                        </FadeUpItem>
                    ))}
                </SectionWrapper>
            </div>
        </section>
    );
};

export default StatsSection;
