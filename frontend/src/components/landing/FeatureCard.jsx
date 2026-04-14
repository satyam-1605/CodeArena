import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

const FeatureCard = ({ icon: Icon, title, description, linkTo, accentColor, index = 0 }) => {
    const reducedMotion = useReducedMotion();
    const Wrapper = reducedMotion ? 'div' : motion.div;

    return (
        <Wrapper
            variants={fadeUp}
            {...(!reducedMotion && {
                whileHover: { y: -8, transition: { duration: 0.3 } }
            })}
            className="group relative glass rounded-2xl p-6 transition-all duration-300 hover:shadow-[0_0_40px_rgba(99,102,241,0.1)] hover:border-white/[0.12] cursor-pointer"
        >
            {/* Icon */}
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                style={{ background: `${accentColor}15` }}
            >
                <motion.div
                    animate={reducedMotion ? {} : { y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.5 }}
                >
                    <Icon size={24} style={{ color: accentColor }} />
                </motion.div>
            </div>

            {/* Content */}
            <h3 className="font-inter text-lg font-semibold text-[#f0f0f5] mb-2">{title}</h3>
            <p className="font-inter text-sm text-[#8888a0] leading-relaxed mb-4">{description}</p>

            {/* Link */}
            <Link
                to={linkTo}
                className="inline-flex items-center gap-1.5 text-sm font-medium transition-all duration-200 hover:gap-2.5"
                style={{ color: accentColor }}
            >
                Explore <ArrowRight size={14} />
            </Link>
        </Wrapper>
    );
};

export default FeatureCard;
