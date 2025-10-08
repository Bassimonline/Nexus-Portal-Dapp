import express from 'express';
import cors from 'cors';
import { XummSdk } from 'xumm-sdk';

const app = express();
const port = 3002;

// Initialize XUMM SDK with your credentials
const xumm = new XummSdk(
  '178cc63a-99e8-4280-a528-e985a803dfa8', // API Key
  'fa5a7822-05cc-48de-abb4-c99d7c57aaa7'  // API Secret
);

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// Test XUMM connection
app.get('/api/xumm/ping', async (req, res) => {
  try {
    const response = await xumm.ping();
    console.log('XUMM Ping Response:', response);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('XUMM Ping Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create sign-in payload
app.post('/api/xumm/payload', async (req, res) => {
  try {
    console.log('Creating XUMM payload...');
    const payload = await xumm.payload.create({
      txjson: {
        TransactionType: 'SignIn'
      },
      options: {
        submit: false,
        multisign: false,
        expire: 5 // 5 minutes
      }
    });

    console.log('XUMM Payload Created:', {
      uuid: payload.uuid,
      qr_png: payload.refs.qr_png,
      next: payload.next
    });

    res.json({
      success: true,
      data: {
        uuid: payload.uuid,
        qrCodeUrl: payload.refs.qr_png,
        qrCodeData: payload.refs.qr_uri_quality_opts,
        websocketUrl: payload.refs.websocket_status,
        next: payload.next
      }
    });
  } catch (error) {
    console.error('XUMM Payload Creation Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get payload status
app.get('/api/xumm/payload/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params;
    console.log(`Checking payload status for: ${uuid}`);
    
    const result = await xumm.payload.get(uuid);
    console.log('Payload Status:', {
      uuid: result.meta.uuid,
      resolved: result.meta.resolved,
      signed: result.meta.signed,
      account: result.response.account
    });

    res.json({
      success: true,
      data: {
        meta: result.meta,
        response: result.response,
        payload: result.payload
      }
    });
  } catch (error) {
    console.error('XUMM Payload Status Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Subscribe to payload updates via WebSocket
app.post('/api/xumm/payload/:uuid/subscribe', async (req, res) => {
  try {
    const { uuid } = req.params;
    console.log(`Setting up WebSocket subscription for: ${uuid}`);

    // Start the subscription
    const subscription = await xumm.payload.subscribe(uuid, (event) => {
      console.log('XUMM WebSocket Event:', event);
      // In a real app, you'd send this via WebSocket to the frontend
      // For now, we'll handle this via polling
    });

    res.json({
      success: true,
      message: 'Subscription started',
      websocketUrl: subscription.websocket?.url
    });

  } catch (error) {
    console.error('XUMM Subscription Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`🚀 XUMM Proxy Server running at http://localhost:${port}`);
  console.log(`📡 CORS enabled for frontend at http://localhost:3000`);
  console.log(`🔗 API Key: 178cc63a-99e8-4280-a528-e985a803dfa8`);
});

export default app;