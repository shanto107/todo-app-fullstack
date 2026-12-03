import { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCcw, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getInitials } from "../../helpers/name";
import {
    useResetProfileImage,
    useUploadProfileImage,
} from "../../hooks/profile/use-profile-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

type ProfileImageControlProps = {
    name?: string | null;
    image?: string | null;
};

export default function UploadImageCard({
    name,
    image,
}: ProfileImageControlProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const uploadMutation = useUploadProfileImage();
    const resetMutation = useResetProfileImage();

    const isBusy = uploadMutation.isPending || resetMutation.isPending;

    useEffect(() => {
        if (!previewUrl) return;

        return () => {
            URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        // Allow choosing the same file again.
        event.target.value = "";

        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            toast.error("Choose a JPG, PNG, or WebP image.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            toast.error("Image must be 5 MB or smaller.");
            return;
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    }

    function handleUpload() {
        if (!selectedFile) return;

        uploadMutation.mutate(selectedFile, {
            onSuccess: () => {
                setSelectedFile(null);
                setPreviewUrl(null);
                toast.success("Profile photo updated.");
            },
        });
    }

    function handleReset() {
        resetMutation.mutate(undefined, {
            onSuccess: () => {
                setSelectedFile(null);
                setPreviewUrl(null);
                toast.success("Profile photo reset.");
            },
        });
    }

    function cancelSelection() {
        setSelectedFile(null);
        setPreviewUrl(null);
    }

    return (
        <Card className="bg-accent-foreground dark:bg-card w-full rounded-sm p-6">
            <CardHeader className="p-0">
                <CardTitle className="text-accent/80 dark:text-chart-2 text-[1rem] font-semibold">
                    Profile Picture
                </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
                <div className="flex flex-col justify-between gap-5 rounded-sm sm:flex-row sm:items-center">
                    {/* Photo and description */}
                    <div className="flex items-center gap-4">
                        <Input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        <Avatar className="border-accent size-20 shrink-0 border-2">
                            <AvatarImage
                                src={previewUrl ?? image ?? undefined}
                                alt={name ?? "Profile"}
                            />
                            <AvatarFallback className="text-2xl font-semibold">
                                {getInitials(name)}
                            </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0">
                            <p className="text-sm font-medium tracking-wide text-wrap">
                                {name || "Your profile photo"}
                            </p>

                            <p className="text-muted-foreground text-sm">
                                JPG, PNG, or WebP · Max 5 MB
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        {selectedFile ? (
                            <>
                                <Button
                                    type="button"
                                    onClick={handleUpload}
                                    disabled={isBusy}
                                    className={"rounded-lg px-4 tracking-wide"}
                                >
                                    <Upload className="mr-1 size-3.5" />
                                    {uploadMutation.isPending
                                        ? "Uploading..."
                                        : "Upload"}
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={cancelSelection}
                                    disabled={isBusy}
                                    className={"rounded-lg px-4 tracking-wide"}
                                >
                                    <X className="mr-1 size-4" />
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isBusy}
                                className={"rounded-lg px-4 tracking-wide"}
                            >
                                <ImagePlus className="mr-1 size-4" />
                                {isBusy ? "Please wait..." : "Change photo"}
                            </Button>
                        )}

                        <Button
                            type="button"
                            variant="ghost"
                            onClick={handleReset}
                            disabled={isBusy || !!selectedFile}
                            className={"rounded-lg px-4 tracking-wide"}
                        >
                            <RotateCcw className="mr-2 size-4" />
                            {resetMutation.isPending ? "Resetting..." : "Reset"}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
