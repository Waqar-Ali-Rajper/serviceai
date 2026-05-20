import emailjs from '@emailjs/browser';

const SERVICE_ID = 'service_qd9mrr9';
const TEMPLATE_ID = 'template_czkd70b';
const PUBLIC_KEY = 'HSxa_oL76LPKKq0qZ';

export const sendBookingEmail = async (data: {
  customerName: string;
  customerEmail: string;
  bookingId: string;
  serviceType: string;
  providerName: string;
  location: string;
  price: number;
}) => {
  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      customer_name: data.customerName,
      customer_email: data.customerEmail,
      booking_id: data.bookingId,
      service_type: data.serviceType,
      provider_name: data.providerName,
      location: data.location,
      price: data.price,
    }, PUBLIC_KEY);
    console.log('Email sent ✅');
    return true;
  } catch (error) {
    console.log('Email error:', error);
    return false;
  }
};