export const triggerHaptic = (type = 'light') => {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;

    // Different vibration patterns based on interaction
    switch (type) {
        case 'light': // small tap (e.g. clicking a button, opening a modal)
            navigator.vibrate(10);
            break;
        case 'medium': // standard action (e.g. saving a transaction)
            navigator.vibrate(25);
            break;
        case 'heavy': // destructive action (e.g. delete)
            navigator.vibrate([30, 50, 30]);
            break;
        case 'success': // success rhythm
            navigator.vibrate([15, 30, 25]);
            break;
        case 'error': // error rhythm
            navigator.vibrate([40, 40, 40]);
            break;
        default:
            navigator.vibrate(15);
    }
};
