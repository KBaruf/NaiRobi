import { initCors } from '../../../utils/init-middleware';

async function singleProductHandler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ message: 'Product ID is required' });
  }

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_EXTERNAL_SINGLE_PRODUCT_API_URL}?id=${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('Single Product API Error:', error);
    return res.status(500).json({
      message: 'Failed to fetch product',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

export default initCors(singleProductHandler);
