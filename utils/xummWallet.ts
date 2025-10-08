// Real XUMM implementation using backend proxy
const MOCK_MODE = false; // Set to true for mock mode
const BACKEND_URL = 'http://localhost:3002';

// XUMM API configuration
const API_KEY = '178cc63a-99e8-4280-a528-e985a803dfa8';
const API_SECRET = 'fa5a7822-05cc-48de-abb4-c99d7c57aaa7';

export interface XummSignInResult {
  success: boolean;
  account?: string;
  error?: string;
  qrCode?: string;
  websocketUrl?: string;
  uuid?: string;
}

export interface XummPayloadResult {
  qrCodeUrl: string;
  qrCodeData: string;
  websocketUrl: string;
  uuid: string;
}

export class XummWallet {
  private static instance: XummWallet;
  private currentPayload: any = null;

  static getInstance(): XummWallet {
    if (!XummWallet.instance) {
      XummWallet.instance = new XummWallet();
    }
    return XummWallet.instance;
  }

  private async makeXummRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (MOCK_MODE) {
      // Mock implementation for development
      return this.mockXummResponse(endpoint, options);
    }

    // Use backend proxy for real XUMM API calls
    const url = `${BACKEND_URL}/api/xumm${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `Backend Error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Backend request failed');
    }

    return result.data;
  }

  private mockXummResponse(endpoint: string, options: RequestInit = {}): any {
    const uuid = `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    if (endpoint === '/platform/payload' && options.method === 'POST') {
      // Mock payload creation response
      return {
        uuid: uuid,
        next: {
          always: `https://xumm.app/sign/${uuid}`
        },
        refs: {
          qr_png: `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=https://xumm.app/sign/${uuid}`,
          qr_uri_quality_opts: ['m'],
          websocket_status: `wss://xumm.app/sign/${uuid}`
        },
        pushed: true
      };
    }

    if (endpoint.startsWith('/platform/payload/')) {
      // Mock payload status response
      return this.getMockPayloadStatus(uuid);
    }

    if (endpoint === '/platform/ping') {
      return {
        application: {
          name: 'Mock XUMM',
          version: '1.0.0'
        }
      };
    }

    throw new Error(`Mock endpoint not implemented: ${endpoint}`);
  }

  private payloadStatuses = new Map<string, any>();

  private getMockPayloadStatus(uuid: string): any {
    if (!this.payloadStatuses.has(uuid)) {
      this.payloadStatuses.set(uuid, {
        meta: {
          exists: true,
          uuid: uuid,
          multisign: false,
          submit: false,
          destination: '',
          resolved: false,
          signed: false,
          cancelled: false,
          expired: false,
          pushed: true,
          app_opened: false,
          return_url_app: null,
          return_url_web: null
        },
        application: {
          name: 'Nexus Water',
          description: 'Water baseline verification platform',
          disabled: 0,
          uuidv4: uuid,
          icon_url: '',
          issued_user_token: null
        },
        payload: {
          tx_type: 'SignIn',
          tx_destination: '',
          tx_destination_tag: null,
          request_json: {
            TransactionType: 'SignIn'
          },
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 300000).toISOString(), // 5 minutes
          expires_in_seconds: 300
        },
        response: {
          hex: null,
          txid: null,
          resolved_at: null,
          dispatched_to: null,
          dispatched_result: null,
          multisign_account: null,
          account: null
        }
      });
    }

    return this.payloadStatuses.get(uuid);
  }

  async createSignInPayload(): Promise<XummPayloadResult> {
    try {
      const payload = await this.makeXummRequest('/payload', {
        method: 'POST',
        body: JSON.stringify({
          txjson: {
            TransactionType: 'SignIn'
          },
          options: {
            submit: false,
            multisign: false,
            expire: 5 // 5 minutes
          }
        })
      });

      this.currentPayload = payload;

      return {
        qrCodeUrl: payload.qrCodeUrl,
        qrCodeData: payload.qrCodeData,
        websocketUrl: payload.websocketUrl,
        uuid: payload.uuid
      };
    } catch (error) {
      console.error('Error creating XUMM payload:', error);
      throw new Error('Failed to create XUMM sign-in payload');
    }
  }

  async waitForSignIn(uuid: string): Promise<XummSignInResult> {
    try {
      const result = await this.makeXummRequest(`/payload/${uuid}`);
      
      if (result.meta.resolved) {
        if (result.meta.signed) {
          return {
            success: true,
            account: result.response.account
          };
        } else {
          return {
            success: false,
            error: 'Transaction was not signed'
          };
        }
      } else {
        return {
          success: false,
          error: 'Transaction not yet resolved'
        };
      }
    } catch (error) {
      console.error('Error checking XUMM payload:', error);
      return {
        success: false,
        error: 'Failed to check payload status'
      };
    }
  }

  async subscribeToPayload(uuid: string, onUpdate: (result: XummSignInResult) => void): Promise<void> {
    try {
      if (MOCK_MODE) {
        // Simulate user interaction in mock mode
        this.simulateUserSigning(uuid, onUpdate);
        return;
      }

      // Real implementation would use WebSocket, but we'll use polling for CORS compatibility
      const pollInterval = setInterval(async () => {
        try {
          const result = await this.waitForSignIn(uuid);
          
          if (result.success || result.error !== 'Transaction not yet resolved') {
            clearInterval(pollInterval);
            onUpdate(result);
          }
        } catch (error) {
          clearInterval(pollInterval);
          onUpdate({
            success: false,
            error: 'Polling failed'
          });
        }
      }, 2000); // Poll every 2 seconds

      // Set a timeout to stop polling after 5 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        onUpdate({
          success: false,
          error: 'Sign-in request timed out'
        });
      }, 300000); // 5 minutes

    } catch (error) {
      console.error('Error subscribing to XUMM payload:', error);
      onUpdate({
        success: false,
        error: 'Failed to subscribe to payload updates'
      });
    }
  }

  private simulateUserSigning(uuid: string, onUpdate: (result: XummSignInResult) => void): void {
    // Simulate the user scanning QR and signing after a delay
    console.log('🔄 Mock Mode: Simulating XUMM sign-in process...');
    console.log('📱 In real usage, user would scan QR code with Xaman app');
    
    setTimeout(() => {
      // Generate a mock XRPL account address
      const mockAccount = this.generateMockXRPLAddress();
      
      // Update the payload status
      const status = this.payloadStatuses.get(uuid);
      if (status) {
        status.meta.resolved = true;
        status.meta.signed = true;
        status.response.account = mockAccount;
        status.response.resolved_at = new Date().toISOString();
        this.payloadStatuses.set(uuid, status);
      }

      console.log('✅ Mock sign-in successful:', mockAccount);
      
      onUpdate({
        success: true,
        account: mockAccount
      });
    }, 3000); // 3 second delay to simulate user interaction
  }

  private generateMockXRPLAddress(): string {
    // Generate a realistic-looking XRPL address for demo
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let result = 'r';
    for (let i = 0; i < 33; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  async ping(): Promise<boolean> {
    try {
      const response = await this.makeXummRequest('/ping');
      return response.application?.name !== undefined;
    } catch (error) {
      console.error('XUMM ping failed:', error);
      return false;
    }
  }
}

export const xummWallet = XummWallet.getInstance();