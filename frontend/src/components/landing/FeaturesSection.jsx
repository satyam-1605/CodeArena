import React from 'react';
import { Code2, Bot, Swords, Trophy, GitGraph, Play } from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import FeatureCard from './FeatureCard';

const features = [
    {
        icon: Code2,
        title: 'DSA Problem Solving',
        description: 'Tackle 500+ problems across all difficulty levels with real-time code execution via Judge0.',
        linkTo: '/signup',
        accentColor: '#3b82f6'
    },
    {
        icon: Bot,
        title: 'AI Mock Interviews',
        description: 'Practice verbal technical interviews with our Gemini-powered AI that evaluates your approach in real-time.',
        linkTo: '/signup',
        accentColor: '#8b5cf6'
    },
    {
        icon: Swords,
        title: 'Multiplayer Battles',
        description: 'Challenge friends to real-time coding races. First to solve wins. Built on WebSockets for zero-lag.',
        linkTo: '/signup',
        accentColor: '#ec4899'
    },
    {
        icon: Trophy,
        title: 'Live Contests',
        description: 'Compete in scheduled global contests with leaderboards, scoring, and rating systems.',
        linkTo: '/signup',
        accentColor: '#f59e0b'
    },
    {
        icon: GitGraph,
        title: 'DSA Visualizer',
        description: 'Watch algorithms come alive with step-by-step visualizations for sorting, graphs, trees, and more.',
        linkTo: '/signup',
        accentColor: '#06b6d4'
    },
    {
        icon: Play,
        title: 'Video Solutions',
        description: 'Learn from expert video walkthroughs for every problem. Understand the "why" behind each approach.',
        linkTo: '/signup',
        accentColor: '#22c55e'
    }
];

const FeaturesSection = () => {
    return (
        <section id="features" className="py-24 px-4" style={{ background: '#0d0d15' }}>
            <div className="max-w-6xl mx-auto">
                <SectionWrapper className="text-center mb-16">
                    <h2 className="font-inter text-3xl sm:text-4xl md:text-5xl font-bold text-[#f0f0f5] mb-4">
                        Everything you need to{' '}
                        <span className="gradient-text">succeed</span>
                    </h2>
                    <p className="font-inter text-[#8888a0] text-lg max-w-2xl mx-auto">
                        Comprehensive tools built for aspiring engineers to sharpen their skills and land their dream job.
                    </p>
                </SectionWrapper>

                <SectionWrapper stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <FeatureCard key={feature.title} {...feature} index={index} />
                    ))}
                </SectionWrapper>
            </div>
        </section>
    );
};

export default FeaturesSection;
