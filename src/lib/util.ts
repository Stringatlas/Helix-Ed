export function capitalizeFirstLetter(str: string) {
        return str.charAt(0).toUpperCase() + str.slice(1);
}

// Debounce utility for optimizing frequent events (scroll, resize, etc.)
export function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    
    return function executedFunction(...args: Parameters<T>) {
        const later = () => {
            timeout = null;
            func(...args);
        };
        
        if (timeout !== null) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(later, wait);
    };
}

// Throttle utility for limiting function execution rate
export function throttle<T extends (...args: any[]) => any>(
    func: T,
    limit: number
): (...args: Parameters<T>) => void {
    let inThrottle: boolean = false;
    
    return function executedFunction(...args: Parameters<T>) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}
/** Link attributes that open forms and documents hosted elsewhere (Zeffy, Google Docs/Forms) in a new tab. On-site links get none. */
export function newTabAttrs(href: string | undefined | null): { target?: string; rel?: string } {
    return /^https?:\/\//i.test(href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
