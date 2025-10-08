import { Reading } from '../types';

const BASE_URL = 'https://utilityapi.com/api/v2';

// Helper for making authenticated API calls
const apiFetch = async (endpoint: string, token: string, options: RequestInit = {}) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(`API Error (${response.status}): ${errorData.error || 'Failed to fetch'}`);
    }
    return response.json();
};

// Step 2: Create a Form
export const createForm = async (token: string): Promise<string> => {
    const data = await apiFetch('/forms', token, { method: 'POST' });
    if (!data.uid) {
        throw new Error('Failed to create form: No UID returned.');
    }
    return data.uid;
};

// Step 3: Simulate someone authorizing
export const testSubmit = async (token: string, formUid: string): Promise<string> => {
    const data = await apiFetch(`/forms/${formUid}/test-submit`, token, {
        method: 'POST',
        body: JSON.stringify({ utility: "DEMO", scenario: "residential" }),
    });
    if (!data.referral) {
        throw new Error('Failed to test-submit form: No referral code returned.');
    }
    return data.referral;
};

// Step 4: Get the Authorizations and Meters created
export const getAuthorizations = async (token: string, referral: string): Promise<string> => {
    const data = await apiFetch(`/authorizations?referrals=${referral}&include=meters`, token);
    const meterUid = data?.authorizations?.[0]?.meters?.meters?.[0]?.uid;
    if (!meterUid) {
        throw new Error('Failed to get meter UID from authorization.');
    }
    return meterUid;
};

// Step 5: Activate Meters to get historical data
export const startHistoricalCollection = async (token: string, meterUid: string): Promise<boolean> => {
    const data = await apiFetch('/meters/historical-collection', token, {
        method: 'POST',
        body: JSON.stringify({ meters: [meterUid] }),
    });
    return data.success === true;
};

// Step 6: Poll Meters to see status
export const pollMeterStatus = async (token: string, meterUid: string, onProgress: (status: string) => void): Promise<void> => {
    const MAX_RETRIES = 15;
    const RETRY_DELAY_MS = 3000;

    for (let i = 0; i < MAX_RETRIES; i++) {
        const data = await apiFetch(`/meters/${meterUid}`, token);
        onProgress(`Status: ${data.status}, Bills: ${data.bill_count}`);
        if (data.status === 'updated' && data.bill_count > 0) {
            return;
        }
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
    }

    throw new Error('Polling timed out. Meter data did not become available.');
};

// Step 7: Download bills
export const getBills = async (token: string, meterUid: string): Promise<any[]> => {
    const data = await apiFetch(`/bills?meters=${meterUid}`, token);
    if (!data.bills || !Array.isArray(data.bills)) {
        throw new Error('Failed to fetch bills or bills format is incorrect.');
    }
    return data.bills;
};

// Helper to transform API bill data into our app's Reading format
export const transformBillsToReadings = (bills: any[]): Reading[] => {
    // Fix: Explicitly type the returned object as Reading to ensure type compatibility.
    return bills.map((bill): Reading => ({
        date: new Date(bill.base.bill_start_date),
        volume: Number(bill.base.bill_total_volume),
        unit: 'gal', // Assuming Gallons as the API doesn't specify unit in this field
    })).sort((a, b) => a.date.getTime() - b.date.getTime());
};
