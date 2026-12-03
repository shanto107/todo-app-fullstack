import { Check } from "lucide-react";

type PasswordStrengthIndicatorProps = {
    password: string;
};

const requirements = [
    {
        label: "At least 8 characters",
        test: (password: string) => password.length >= 8,
    },
    {
        label: "Contains a lowercase letter",
        test: (password: string) => /[a-z]/.test(password),
    },
    {
        label: "Contains a uppercase letters",
        test: (password: string) => /[A-Z]/.test(password),
    },
    {
        label: "Contains a number",
        test: (password: string) => /\d/.test(password),
    },
    {
        label: "Contains a special character",
        test: (password: string) => /[^A-Za-z0-9]/.test(password),
    },
];

export default function PasswordStrengthIndicator({
    password,
}: PasswordStrengthIndicatorProps) {
    if (!password) return null;

    const score = requirements.filter((item) => item.test(password)).length;

    const strength =
        score <= 2
            ? {
                  label: "Weak",
                  color: "bg-destructive",
                  text: "text-destructive",
              }
            : score === 3
              ? {
                    label: "Fair",
                    color: "bg-orange-500",
                    text: "text-orange-500",
                }
              : score === 4
                ? {
                      label: "Good",
                      color: "bg-yellow-500",
                      text: "text-yellow-600 dark:text-yellow-400",
                  }
                : {
                      label: "Strong",
                      color: "bg-emerald-500",
                      text: "text-emerald-600 dark:text-emerald-400",
                  };

    return (
        <div className="mt-2 space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs">
                    Password strength
                </span>

                <span className={`text-xs font-medium ${strength.text}`}>
                    {strength.label}
                </span>
            </div>

            <div className="flex gap-1.5">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div
                        key={index}
                        className={`h-1 flex-1 rounded-full ${
                            index < score ? strength.color : "bg-muted"
                        }`}
                    />
                ))}
            </div>

            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {requirements.map((requirement) => {
                    const passed = requirement.test(password);

                    return (
                        <li
                            key={requirement.label}
                            className="flex items-center gap-2 text-xs"
                        >
                            <div
                                className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                                    passed
                                        ? "border-emerald-500 bg-emerald-500 text-white"
                                        : "border-muted-foreground/40"
                                }`}
                            >
                                {passed && (
                                    <Check className="size-3" strokeWidth={3} />
                                )}
                            </div>

                            <span
                                className={
                                    passed
                                        ? "text-foreground"
                                        : "text-muted-foreground"
                                }
                            >
                                {requirement.label}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
