import { useQuery } from "@tanstack/react-query";

import { getPhoneVerificationStatus } from "../../api/phone-verification.api";
import { phoneVerificationQueryKeys } from "../key-factory";

export function usePhoneStatus() {
    return useQuery({
        queryKey: phoneVerificationQueryKeys.status(),
        queryFn: getPhoneVerificationStatus,
    });
}
