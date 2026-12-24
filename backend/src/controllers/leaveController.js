export async function leaveBooking(req, res) {
    return res.status(403).json({
        message: 'Vehicle exit must be confirmed by the parking provider. Please contact the provider.'
    });
}
