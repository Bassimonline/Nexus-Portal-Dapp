
import { Reading, User, Submission, WTRToken } from '../types';
import { MONTH_LABELS } from '../constants';

// Generates somewhat realistic seasonal water usage data
export const getMockReadings = (numMonths = 36): Reading[] => {
    const readings: Reading[] = [];
    const endDate = new Date();
    
    // Base usage and seasonal multipliers
    const baseGallons = 3000; // Gallons per month for a household
    const winterMultiplier = 0.8;
    const summerMultiplier = 1.5;
    const shoulderMultiplier = 1.1;

    for (let i = 0; i < numMonths; i++) {
        const date = new Date(endDate);
        date.setMonth(endDate.getMonth() - i);
        date.setDate(Math.floor(Math.random() * 28) + 1); // Random day in the month

        const month = date.getMonth();
        let multiplier = 1;

        if (month >= 5 && month <= 8) { // Summer months (June - Sep)
            multiplier = summerMultiplier;
        } else if (month >= 11 || month <= 1) { // Winter months (Dec - Feb)
            multiplier = winterMultiplier;
        } else { // Shoulder months
            multiplier = shoulderMultiplier;
        }

        const randomFactor = 0.85 + Math.random() * 0.3; // +/- 15% variance
        const volume = baseGallons * multiplier * randomFactor;

        readings.push({
            date,
            volume: Number(volume.toFixed(2)),
            unit: 'gal'
        });
    }

    return readings.sort((a, b) => a.date.getTime() - b.date.getTime());
};

export const getMockUsers = (count = 10): User[] => {
    const users: User[] = [];
    const now = new Date();
    for (let i = 0; i < count; i++) {
        const joinDate = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
        users.push({
            id: `user-${Date.now()}-${i}`,
            walletAddress: "r" + Array(33).fill(0).map(() => "0123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"[Math.floor(Math.random() * 58)]).join(''),
            joinDate: joinDate,
            status: Math.random() > 0.2 ? 'Active' : 'Suspended',
            submissionCount: Math.floor(Math.random() * 5),
        });
    }
    return users;
};

export const getMockSubmissions = (users: User[]): Submission[] => {
    const submissions: Submission[] = [];
    users.forEach(user => {
        const numSubmissions = Math.floor(Math.random() * 3);
        for (let i = 0; i < numSubmissions; i++) {
            const statusRandom = Math.random();
            const status: Submission['status'] = statusRandom < 0.5 ? 'Approved' : statusRandom < 0.8 ? 'Pending' : 'Rejected';
            submissions.push({
                id: `sub-${user.id}-${i}`,
                walletAddress: user.walletAddress,
                fileName: `water_bill_2023_0${i+1}.pdf`,
                fileHash: `0x${Array(64).fill(0).map(() => Math.floor(Math.random()*16).toString(16)).join('')}`,
                fileType: 'application/pdf',
                status: status,
                ocrResult: { accountNumber: `ACCT-${Math.floor(100000 + Math.random() * 900000)}`, usage: `${Math.floor(2000 + Math.random() * 5000)} gal` },
                fraudScore: Math.floor(Math.random() * 80),
                timestamp: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)),
            });
        }
    });
    return submissions;
};

export const getMockTokensForUsers = (approvedSubmissions: Submission[]): WTRToken[] => {
    return approvedSubmissions.map(sub => ({
        id: `wtr-${sub.id}`,
        ownerAddress: sub.walletAddress,
        submissionId: sub.id,
        mintDate: new Date(sub.timestamp.getTime() + 60000), // a minute after submission
        policy: {
            type: Math.random() > 0.5 ? 'fixed' : 'vested',
            fixedAmount: 100,
            vestedAmount: 1200,
            vestingPeriodDays: 365,
            releaseFrequency: 'daily',
        }
    }));
};