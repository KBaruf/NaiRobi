import { initCors } from '../../utils/init-middleware';

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { shipping_fee, total_amount } = req.body;

    if (!shipping_fee || !total_amount) {
      return res.status(400).json({ 
        message: 'Missing required fields: shipping_fee and total_amount' 
      });
    }

    const calculateOrderAmount = () => {
      return shipping_fee + total_amount;
    };
    
    const totalAmount = calculateOrderAmount();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmount,
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Payment Intent Error:', error);
    res.status(500).json({ 
      message: 'Failed to create payment intent',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

export default initCors(handler);
