import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type RevokeSessionsDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel: string;
    isPending?: boolean;
    onConfirm: () => void;
};

export default function RevokeSessionsDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel,
    isPending = false,
    onConfirm,
}: RevokeSessionsDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="rounded-sm p-6">
                <AlertDialogHeader className="space-y-2">
                    <AlertDialogTitle className="text-lg">
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="mt-2 flex flex-row justify-between">
                    <AlertDialogCancel
                        disabled={isPending}
                        className="rounded-sm"
                    >
                        Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                        disabled={isPending}
                        onClick={(event) => {
                            event.preventDefault();
                            onConfirm();
                        }}
                        className="rounded-sm bg-destructive/80 hover:bg-destructive"
                    >
                        {isPending ? "Please wait..." : confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
