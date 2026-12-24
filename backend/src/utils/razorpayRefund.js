export async function refundCapturedPayment({
    paymentId,
    amount,
    bookingCode,
    idempotencyKey,
    reason
}) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        throw new Error('Razorpay credentials are missing.');
    }

    if (!idempotencyKey) {
        throw new Error('Refund idempotency key is missing.');
    }

    if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error('Invalid refund amount.');
    }

    let response;

    try {
        response = await fetch(
            `https://api.razorpay.com/v1/payments/${paymentId}/refund`,
            {
                method: 'POST',
                headers: {
                    Authorization:
                        `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
                    'Content-Type': 'application/json',
                    'X-Refund-Idempotency': idempotencyKey
                },
                body: JSON.stringify({
                    amount,
                    notes: {
                        bookingCode,
                        reason: reason || 'Booking refund approved by admin'
                    }
                }),
                signal: AbortSignal.timeout(20000)
            }
        );
    } catch (error) {
        const refundError = new Error(
            'Razorpay response could not be confirmed. Refund status requires reconciliation.'
        );

        refundError.uncertain = true;
        refundError.originalError = error.message;

        throw refundError;
    }

    let result;

    try {
        result = await response.json();
    } catch {
        const refundError = new Error(
            'Invalid response from Razorpay. Refund status requires reconciliation.'
        );

        refundError.uncertain = true;

        throw refundError;
    }

    if (!response.ok) {
        const refundError = new Error(
            result.error?.description ||
            'Razorpay refund request failed.'
        );

        refundError.statusCode = response.status;
        refundError.uncertain =
            response.status === 409 || response.status >= 500;

        throw refundError;
    }

    return result;
}