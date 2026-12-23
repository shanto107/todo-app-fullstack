import { setTimeout } from "node:timers/promises";

export type SmsInput = {
    to: string;
    message: string;
};

export type SmsProvider = {
    sendSms: (input: SmsInput) => Promise<void>;
};

type MockSmsProviderOptions = {
    delayMs?: number;
    logger?: Pick<Console, "info">;
};

export function createMockSmsProvider({
    delayMs = 2000,
    logger = console,
}: MockSmsProviderOptions = {}): SmsProvider {
    async function sendSms({ to, message }: SmsInput): Promise<void> {
        await setTimeout(delayMs);
        logger.info("[MOCK SMS]", { to, message });
    }
    return {
        sendSms,
    };
}

export const smsProvider = createMockSmsProvider();
