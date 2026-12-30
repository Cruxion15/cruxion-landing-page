/** Lucide shapes, always 20px with a 1.85 line. */
const I = ({ d }: { d: string }) => <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const ArrowRight = () => <I d="M5 12h14M12 5l7 7-7 7" />;
export const ArrowDown = () => <I d="M12 5v14M19 12l-7 7-7-7" />;
export const Contrast = () => <I d="M12 18a6 6 0 0 0 0-12v12zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20" />;
