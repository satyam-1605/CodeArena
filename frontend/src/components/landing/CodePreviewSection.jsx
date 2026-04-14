import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { useTypingEffect } from '../../hooks/useTypingEffect';
import SectionWrapper from './SectionWrapper';

const CODE_STRING = `function bubbleSort(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j+1]] = [arr[j+1], arr[j]];
      }
    }
  }
  return arr;
}`;

const INITIAL_ARRAY = [38, 27, 43, 3, 9, 82, 10];

// Pre-compute bubble sort steps
function computeSteps(arr) {
    const steps = [{ array: [...arr], comparing: [-1, -1] }];
    const a = [...arr];
    for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < a.length - i - 1; j++) {
            steps.push({ array: [...a], comparing: [j, j + 1] });
            if (a[j] > a[j + 1]) {
                [a[j], a[j + 1]] = [a[j + 1], a[j]];
                steps.push({ array: [...a], comparing: [j, j + 1] });
            }
        }
    }
    steps.push({ array: [...a], comparing: [-1, -1] });
    return steps;
}

const SORT_STEPS = computeSteps(INITIAL_ARRAY);

// Syntax highlighting for the code
function highlightCode(text) {
    return text.split('\n').map((line, lineIdx) => {
        const highlighted = line
            .replace(/(function|for|let|if|return|const|var)/g, '<kw>$1</kw>')
            .replace(/(\/\/.*)/g, '<cm>$1</cm>')
            .replace(/(\d+)/g, '<nm>$1</nm>')
            .replace(/(bubbleSort)/g, '<fn>$1</fn>');
        return (
            <div key={lineIdx} className="flex">
                <span className="w-8 text-right pr-3 select-none text-[#555566] text-xs">{lineIdx + 1}</span>
                <span dangerouslySetInnerHTML={{
                    __html: highlighted
                        .replace(/<kw>/g, '<span style="color:#c084fc">')
                        .replace(/<\/kw>/g, '</span>')
                        .replace(/<cm>/g, '<span style="color:#555566">')
                        .replace(/<\/cm>/g, '</span>')
                        .replace(/<nm>/g, '<span style="color:#f59e0b">')
                        .replace(/<\/nm>/g, '</span>')
                        .replace(/<fn>/g, '<span style="color:#60a5fa">')
                        .replace(/<\/fn>/g, '</span>')
                }} />
            </div>
        );
    });
}

const CodePreviewSection = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const { displayedText, start } = useTypingEffect(CODE_STRING, 30);
    const [stepIdx, setStepIdx] = useState(0);

    useEffect(() => {
        if (isInView) start();
    }, [isInView, start]);

    // Advance sort steps in sync with typing
    useEffect(() => {
        if (!displayedText || displayedText.length === 0) return;
        const progress = displayedText.length / CODE_STRING.length;
        const newStep = Math.min(Math.floor(progress * SORT_STEPS.length), SORT_STEPS.length - 1);
        setStepIdx(newStep);
    }, [displayedText]);

    const currentStep = SORT_STEPS[stepIdx] || SORT_STEPS[0];
    const maxVal = Math.max(...INITIAL_ARRAY);

    return (
        <section ref={ref} className="py-24 px-4" style={{ background: '#0a0a0f' }}>
            <div className="max-w-6xl mx-auto">
                <SectionWrapper className="text-center mb-12">
                    <h2 className="font-inter text-3xl sm:text-4xl md:text-5xl font-bold text-[#f0f0f5] mb-4">
                        Watch algorithms <span className="gradient-text">come alive</span>
                    </h2>
                    <p className="font-inter text-[#8888a0] text-lg max-w-2xl mx-auto">
                        Write code and see it execute step by step with interactive visualizations.
                    </p>
                </SectionWrapper>

                <SectionWrapper className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Code Editor */}
                    <div className="rounded-2xl overflow-hidden" style={{ background: '#121218' }}>
                        {/* Title bar */}
                        <div className="flex items-center gap-2 px-4 py-3" style={{ background: '#1a1a24' }}>
                            <div className="flex gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                <span className="w-3 h-3 rounded-full bg-green-500/80" />
                            </div>
                            <span className="font-jetbrains text-xs text-[#555566] ml-2">bubbleSort.js</span>
                        </div>

                        {/* Code */}
                        <div className="p-4 font-jetbrains text-sm leading-6 text-[#c8c8d0] min-h-[280px]">
                            {highlightCode(displayedText)}
                            <span className="inline-block w-2 h-4 bg-[#3b82f6] animate-pulse ml-0.5 align-middle" />
                        </div>
                    </div>

                    {/* Visualization */}
                    <div className="rounded-2xl p-6 flex flex-col justify-center" style={{ background: '#121218' }}>
                        <div className="flex items-center justify-between mb-4">
                            <span className="font-inter text-sm font-semibold text-[#8888a0]">Bubble Sort Visualization</span>
                            <span className="font-jetbrains text-xs text-[#555566]">Step {stepIdx}/{SORT_STEPS.length - 1}</span>
                        </div>

                        <div className="flex items-end justify-center gap-2 h-48">
                            {currentStep.array.map((val, i) => {
                                const heightPct = (val / maxVal) * 100;
                                const isComparing = currentStep.comparing.includes(i);

                                return (
                                    <div key={i} className="flex flex-col items-center gap-1 flex-1">
                                        <span className="font-jetbrains text-xs text-[#8888a0]">{val}</span>
                                        <div
                                            className="w-full rounded-t-md transition-all duration-300 ease-out"
                                            style={{
                                                height: `${heightPct}%`,
                                                minHeight: 8,
                                                background: isComparing
                                                    ? 'linear-gradient(180deg, #3b82f6, #6366f1)'
                                                    : 'linear-gradient(180deg, #1e1e2e, #2a2a3e)',
                                                boxShadow: isComparing ? '0 0 12px rgba(99,102,241,0.4)' : 'none'
                                            }}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </SectionWrapper>
            </div>
        </section>
    );
};

export default CodePreviewSection;
