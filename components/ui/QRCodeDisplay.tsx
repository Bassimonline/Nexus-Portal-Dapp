import React from 'react';

interface QRCodeDisplayProps {
  qrCodeUrl: string;
  size?: number;
  className?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ 
  qrCodeUrl, 
  size = 256, 
  className = '' 
}) => {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="bg-white p-4 rounded-lg shadow-lg">
        <img 
          src={qrCodeUrl} 
          alt="XUMM QR Code" 
          width={size} 
          height={size}
          className="rounded-md"
        />
      </div>
      <p className="text-sm text-slate-400 mt-3 text-center max-w-xs">
        Scan this QR code with your Xaman wallet to sign in
      </p>
    </div>
  );
};