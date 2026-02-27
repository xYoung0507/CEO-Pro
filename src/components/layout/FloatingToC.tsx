import React, { useState, useEffect, useRef, useCallback } from 'react';

interface HeadingData {
    id: string;
    text: string;
    level: number;
    element: HTMLElement;
}

interface FloatingToCProps {
    containerRef: React.RefObject<HTMLDivElement>;
}

export const FloatingToC: React.FC<FloatingToCProps> = ({ containerRef }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [headings, setHeadings] = useState<HeadingData[]>([]);
    const [activeId, setActiveId] = useState<string>('');
    const tocRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLElement | Window | null>(null);

    const extractHeadings = useCallback(() => {
        if (!containerRef.current) return;

        const elements = Array.from(containerRef.current.querySelectorAll('h1, h2, h3')) as HTMLElement[];
        const newHeadings = elements.map((el, index) => {
            if (!el.id) {
                el.id = `toc-heading-${index}-${Math.random().toString(36).substring(2, 9)}`;
            }
            const level = parseInt(el.tagName.replace('H', ''), 10);
            return {
                id: el.id,
                text: el.innerText || el.textContent || '',
                level,
                element: el
            };
        }).filter(h => h.text.trim().length > 0);

        setHeadings(newHeadings);
    }, [containerRef]);

    // Debounced mutation observer
    useEffect(() => {
        if (!containerRef.current) return;

        extractHeadings();

        let timeoutId: number;
        const observer = new MutationObserver(() => {
            clearTimeout(timeoutId);
            timeoutId = window.setTimeout(extractHeadings, 500); // 500ms debounce
        });

        observer.observe(containerRef.current, { childList: true, subtree: true, characterData: true });

        return () => {
            observer.disconnect();
            clearTimeout(timeoutId);
        };
    }, [containerRef, extractHeadings]);

    // Scroll spy logic
    useEffect(() => {
        if (headings.length === 0 || !containerRef.current) return;

        // Find the closest scrolling parent
        let scrollParent: HTMLElement | Window = window;
        let el = containerRef.current.parentElement;
        while (el) {
            const overflowY = window.getComputedStyle(el).overflowY;
            if (overflowY === 'auto' || overflowY === 'scroll') {
                scrollParent = el;
                break;
            }
            el = el.parentElement;
        }
        scrollContainerRef.current = scrollParent;

        const handleScroll = () => {
            const viewportHalf = scrollParent === window ? window.innerHeight / 3 : (scrollParent as HTMLElement).clientHeight / 3;

            let currentActiveId = '';

            // Reverse order to find the deepest visible one
            for (let i = headings.length - 1; i >= 0; i--) {
                const heading = headings[i];
                const rect = heading.element.getBoundingClientRect();

                let threshold = viewportHalf;
                if (scrollParent !== window) {
                    const parentRect = (scrollParent as HTMLElement).getBoundingClientRect();
                    threshold = parentRect.top + viewportHalf;
                }

                if (rect.top <= threshold + 50) { // +50px tolerance
                    currentActiveId = heading.id;
                    break;
                }
            }

            if (!currentActiveId && headings.length > 0) {
                currentActiveId = headings[0].id;
            }

            if (currentActiveId !== activeId) {
                setActiveId(currentActiveId);
            }
        };

        handleScroll();

        scrollParent.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            scrollParent.removeEventListener('scroll', handleScroll);
        };
    }, [headings, activeId, containerRef]);

    // Click outside to close
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (tocRef.current && !tocRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const scrollToHeading = (element: HTMLElement) => {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setIsOpen(false);
    };

    if (headings.length === 0) return null;

    return (
        <div className="floating-toc-wrapper" ref={tocRef}>
            <button
                className={`toc-toggle-btn ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                title="大纲 (Table of Contents)"
            >
                ☰ 大纲
            </button>

            {isOpen && (
                <div className="toc-panel glass-panel">
                    <div className="toc-list">
                        {headings.map((heading) => {
                            const indent = (heading.level - 1) * 12;
                            return (
                                <div
                                    key={heading.id}
                                    className={`toc-item ${activeId === heading.id ? 'active' : ''}`}
                                    style={{ paddingLeft: `${indent + 12}px` }}
                                    onClick={() => scrollToHeading(heading.element)}
                                >
                                    {heading.text}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
