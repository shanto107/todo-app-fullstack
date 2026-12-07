export function formatMobileNumber(mobileNumber: string) {
    if (mobileNumber.length !== 14) {
        return mobileNumber;
    }
    return mobileNumber.replace(/^(\+88)(0\d{4})?(\d{6})$/, "$1 $2-$3");
}
