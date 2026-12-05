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
    delayMs = 500,
    logger = console,
}: MockSmsProviderOptions = {}): SmsProvider {
    async function sendSms({ to, message }: SmsInput): Promise<void> {
        await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
        logger.info("[MOCK SMS]", { to, message });
    }
    return {
        sendSms,
    };
}

