export type SessionDeviceInfo = {
    browser: string;
    operatingSystem: string;
    deviceType: "mobile" | "tablet" | "desktop" | "unknown";
};

export function getSessionDeviceInfo(
    userAgent?: string | null,
): SessionDeviceInfo {
    // Implementation for determining session device info based on user agent
    if (!userAgent) {
        return {
            browser: "Unknown browser",
            operatingSystem: "Unknown device",
            deviceType: "unknown",
        };
    }

    const ua = userAgent.toLowerCase();

    let browser = "Unknown browser";

    if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
    else if (/OPR\//i.test(ua)) browser = "Opera";
    else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
    else if (/CriOS/i.test(ua)) browser = "Chrome";
    else if (/FxiOS/i.test(ua)) browser = "Firefox";
    else if (/Chrome\//i.test(ua)) browser = "Chrome";
    else if (/Firefox\//i.test(ua)) browser = "Firefox";
    else if (/Safari\//i.test(ua)) browser = "Safari";

    let operatingSystem = "Unknown OS";

    if (/Windows NT/i.test(ua)) {
        operatingSystem = "Windows";
    } else if (
        /iPhone|iPad|iPod/i.test(ua) ||
        (/Macintosh/i.test(ua) && /Mobile/i.test(ua))
    ) {
        operatingSystem = "iOS";
    } else if (/Android/i.test(ua)) {
        operatingSystem = "Android";
    } else if (/Mac OS X|Macintosh/i.test(ua)) {
        operatingSystem = "macOS";
    } else if (/Linux/i.test(ua)) {
        operatingSystem = "Linux";
    }

    let deviceType: SessionDeviceInfo["deviceType"] = "unknown";

    if (/iPad|Tablet/i.test(ua)) {
        deviceType = "tablet";
    } else if (/Mobile|iPhone|Android/i.test(ua)) {
        deviceType = "mobile";
    } else if (/Windows|Macintosh|Linux/i.test(ua)) {
        deviceType = "desktop";
    }

    return {
        browser,
        operatingSystem,
        deviceType,
    };
}
