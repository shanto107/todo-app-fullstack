import { createFormHook, createFormHookContexts } from "@tanstack/react-form";

import { FormAuthSubmitButton } from "./fields/form-auth-submit-button";
import { FromCombobox as FormCombobox } from "./fields/form-combobox";
import { FormDatePicker } from "./fields/form-date-picker";
import { FormInput } from "./fields/form-input";
import { FormOtpInput } from "./fields/form-otp-input";
import { FormPasswordInput } from "./fields/form-password-input";
import { FormPopoverPicker } from "./fields/form-popover-picker";
import { FormSubmitButton } from "./fields/form-submit-button";
import { FormTextarea } from "./fields/form-text-area";
import { FormTextEditor } from "./fields/form-text-editor";

const { fieldContext, formContext, useFieldContext, useFormContext } =
    createFormHookContexts();

const { useAppForm } = createFormHook({
    fieldComponents: {
        Input: FormInput,
        TextEditor: FormTextEditor,
        TextArea: FormTextarea,
        DatePicker: FormDatePicker,
        PopoverPicker: FormPopoverPicker,
        PasswordInput: FormPasswordInput,
        Combobox: FormCombobox,
        OtpInput: FormOtpInput,
    },
    formComponents: {
        SubmitButton: FormSubmitButton,
        AuthSubmitButton: FormAuthSubmitButton,
    },
    fieldContext,
    formContext,
});

export { useAppForm, useFieldContext, useFormContext };
