import { ENDPOINTS } from "@/constants/endpoints";
import { apiFetch } from "@/lib/api/client";

import {
    type Designation,
    type Profile,
    type UpdateProfilePayload,
} from "../types/profile.types";

export function getProfile() {
    return apiFetch<Profile>(ENDPOINTS.api.settings.profile.me);
}

export function updateProfileSettings(payload: UpdateProfilePayload) {
    const options: RequestInit = {
        method: "PATCH",
        body: JSON.stringify(payload),
    };

    return apiFetch<Profile>(ENDPOINTS.api.settings.profile.me, options);
}

export function getDesignations() {
    return apiFetch<Designation[]>(ENDPOINTS.api.settings.profile.designations);
}

export function uploadProfileImage(file: File) {
    const formData = new FormData();

    formData.append("image", file);

    return apiFetch<Profile>(`${ENDPOINTS.api.settings.profile.image}`, {
        method: "POST",
        body: formData,
    });
}

export function resetProfileImage() {
    return apiFetch<Profile>(`${ENDPOINTS.api.settings.profile.image}`, {
        method: "DELETE",
    });
}
