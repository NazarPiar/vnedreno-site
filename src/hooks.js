import { useEffect, useRef } from "react";

export function useReveal() {
    useEffect(() => {
        const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
        if (!nodes.length) return undefined;
        if (!("IntersectionObserver" in window)) {
            nodes.forEach(node => node.classList.add("is-visible"));
            return undefined;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: .12,
            rootMargin: "0px 0px -8% 0px"
        });
        nodes.forEach(node => observer.observe(node));
        return () => observer.disconnect();
    }, []);
}

export function useSpotlight() {
    useEffect(() => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
        let frame = 0;
        let active = null;
        let lastEvent = null;
        const update = () => {
            frame = 0;
            if (!active || !lastEvent) return;
            const rect = active.getBoundingClientRect();
            active.style.setProperty("--mx", `${(lastEvent.clientX - rect.left) / rect.width * 100}%`);
            active.style.setProperty("--my", `${(lastEvent.clientY - rect.top) / rect.height * 100}%`);
        };
        const onMove = event => {
            const target = event.target.closest?.("[data-spot]");
            if (target !== active) {
                active?.classList.remove("is-hovered");
                active = target;
                active?.classList.add("is-hovered");
            }
            if (!active) return;
            lastEvent = event;
            if (!frame) frame = requestAnimationFrame(update);
        };
        document.addEventListener("pointermove", onMove, {
            passive: true
        });
        return () => {
            document.removeEventListener("pointermove", onMove);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);
}

export function useScrollEffects(headerRef, progressRef) {
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const doc = document.documentElement;
            const max = doc.scrollHeight - window.innerHeight;
            const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
            headerRef.current?.classList.toggle("is-scrolled", window.scrollY > 18);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, {
            passive: true
        });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [ headerRef, progressRef ]);
}

export function useMediaQuery(query) {
    const ref = useRef(false);
    useEffect(() => {
        const mql = window.matchMedia(query);
        const update = () => {
            ref.current = mql.matches;
        };
        update();
        mql.addEventListener("change", update);
        return () => mql.removeEventListener("change", update);
    }, [ query ]);
    return ref;
}
