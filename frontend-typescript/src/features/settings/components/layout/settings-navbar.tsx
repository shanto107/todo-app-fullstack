import {
    Building2Icon,
    ShieldCheck,
    SlidersHorizontal,
    User,
} from "lucide-react";
import { NavLink } from "react-router";

import { cn } from "@/lib/utils";

const settingsNavigation = [
    {
        label: "Personal Profile",
        description: "Manage your personal info",
        path: "/settings/profile",
        icon: User,
    },
    {
        label: "Security",
        description: "Password and account security",
        path: "/settings/security",
        icon: ShieldCheck,
    },
    {
        label: "Organization",
        description: "Office and membership details",
        path: "/settings/organization",
        icon: Building2Icon,
    },
    {
        label: "Preferences",
        description: "Customize your experience",
        path: "/settings/preferences",
        icon: SlidersHorizontal,
    },
];

export default function SettingsNavbar() {
    return (
        <aside className="w-full md:w-50 md:shrink-0">
            <nav
                aria-label="Settings navigation"
                className="flex gap-4 md:flex md:flex-col"
            >
                {settingsNavigation.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                cn(
                                    "flex min-w-0 items-start rounded-md border px-4 py-1.5 text-sm md:gap-2 md:border-transparent md:px-3 md:py-2.5",
                                    isActive
                                        ? "border-primary/20 bg-accent/80 dark:bg-chart-3 text-accent-foreground gap-2 font-medium"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                )
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon className="mt-0.5 size-4 shrink-0" />

                                    <span
                                        className={cn(
                                            "grid min-w-0 transition-all duration-200 ease-in-out",
                                            isActive
                                                ? "grid-cols-[1fr] opacity-100"
                                                : "grid-cols-[0fr] opacity-0 md:grid-cols-[1fr] md:opacity-100",
                                        )}
                                    >
                                        <span className="overflow-hidden leading-5 whitespace-nowrap">
                                            {item.label}
                                        </span>
                                    </span>
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
