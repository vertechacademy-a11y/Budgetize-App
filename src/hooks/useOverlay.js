import { useState, useCallback } from 'react';

/**
 * useOverlay — lightweight hook that manages open/close state
 * for a Modal or BottomSheet.
 *
 * Usage:
 *   const overlay = useOverlay();
 *   <Modal isOpen={overlay.isOpen} onClose={overlay.close} ... />
 *   <button onClick={overlay.open}>Open</button>
 */
export function useOverlay(defaultOpen = false) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);
    const toggle = useCallback(() => setIsOpen((v) => !v), []);

    return { isOpen, open, close, toggle };
}
