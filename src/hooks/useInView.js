// Hook: useInView – tells whether an element is in the viewport
import { useEffect, useState, useRef } from "react";

export function useInView(options = { rootMargin: "0px 0px -100px 0px" }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && options.once) {
          observer.unobserve(node);
        }
      },
      options
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, options.rootMargin, options.threshold, options.once]);

  return [ref, inView];
}
