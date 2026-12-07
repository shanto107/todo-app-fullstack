import { useEffect, useRef } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type OtpInputProps = {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    length?: number;
    error?: boolean;
    autoFocus?: boolean;
};

export function FormOtpInput({
    value,
    onChange,
    disabled = false,
    length = 6,
    error = false,
    autoFocus = true,
}: OtpInputProps) {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const digits = Array.from(
        { length: length },
        (_, index) => value[index] ?? "",
    );

    function focusInput(index: number) {
        inputRefs.current[index]?.focus();
    }

    useEffect(() => {
        if (autoFocus && !disabled) {
            focusInput(0);
        }
    }, [autoFocus, disabled]);

    function handleChange(index: number, inputValue: string) {
        const pastedDigits = inputValue.replace(/\D/g, "");

        if (!pastedDigits) {
            const next = digits.slice();
            next[index] = "";
            onChange(next.join(""));
            return;
        }

        const next = digits.slice();

        // Support pasting a complete OTP into any box.
        for (let i = 0; i < pastedDigits.length; i++) {
            const targetIndex = index + i;
            if (targetIndex >= length) break;
            next[targetIndex] = pastedDigits[i]!;
        }

        onChange(next.join(""));

        const nextFocusIndex = Math.min(
            index + pastedDigits.length,
            length - 1,
        );

        focusInput(nextFocusIndex);
    }

    function handleKeyDown(
        index: number,
        event: React.KeyboardEvent<HTMLInputElement>,
    ) {
        if (event.key === "Backspace") {
            if (!digits[index] && index > 0) {
                focusInput(index - 1);
            }
            return;
        }

        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            focusInput(index - 1);
        }

        if (event.key === "ArrowRight" && index < length - 1) {
            event.preventDefault();
            focusInput(index + 1);
        }
    }

    return (
        <div className="flex justify-center gap-2 sm:gap-3">
            {digits.map((digit, index) => (
                <Input
                    key={index}
                    ref={(element) => {
                        inputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    value={digit}
                    disabled={disabled}
                    maxLength={length}
                    aria-label={`OTP digit ${index + 1}`}
                    aria-invalid={error}
                    onChange={(event) =>
                        handleChange(index, event.target.value)
                    }
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onFocus={(event) => event.target.select()}
                    className={cn(
                        "size-11 rounded-md p-0 text-center text-lg font-semibold sm:size-12",
                        error && "border-destructive",
                    )}
                />
            ))}
        </div>
    );
}
