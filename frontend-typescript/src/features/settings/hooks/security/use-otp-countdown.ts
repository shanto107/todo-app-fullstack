import { useEffect, useState } from "react";

export function useOtpCountdown(initialSeconds = 0) {
    const [remainingSeconds, setRemainingSeconds] = useState(() =>
        Math.max(0, Math.ceil(initialSeconds)),
    );

    useEffect(() => {
        if (remainingSeconds <= 0) return;

        const timer = window.setTimeout(() => {
            setRemainingSeconds((current) => Math.max(0, current - 1));
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [remainingSeconds]);

    function start(seconds: number) {
        setRemainingSeconds(Math.max(0, Math.ceil(seconds)));
    }

    function reset() {
        setRemainingSeconds(0);
    }

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    return {
        remainingSeconds,
        formattedTime: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
        isComplete: remainingSeconds === 0,
        start,
        reset,
    };
}
