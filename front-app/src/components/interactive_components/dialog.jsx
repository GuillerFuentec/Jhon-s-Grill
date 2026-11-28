"use client";

import {
    Dialog as HeadlessDialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle as HeadlessDialogTitle,
} from "@headlessui/react";

const widths = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
};

export function Dialog({ open, onClose, size = "sm", children }) {
    return (
        <HeadlessDialog open={open} onClose={onClose} className="relative z-60">
            <DialogBackdrop className="fixed inset-0 bg-black/50" />

            <div className="fixed inset-0 overflow-y-auto">
                <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4">
                    <DialogPanel
                        className={`w-full rounded-t-3xl bg-white p-6 text-gray-900 shadow-xl sm:rounded-2xl ${widths[size] ?? widths.sm}`}
                    >
                        {children}
                    </DialogPanel>
                </div>
            </div>
        </HeadlessDialog>
    );
}

export function DialogTitle({ children }) {
    return (
        <HeadlessDialogTitle className="text-xl font-bold">
            {children}
        </HeadlessDialogTitle>
    );
}

export function DialogBody({ children }) {
    return <div className="mt-4">{children}</div>;
}