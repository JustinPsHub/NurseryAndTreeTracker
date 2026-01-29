import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeImageProps {
  value: string;
  size?: number;
}

export function QRCodeImage({ value, size = 120 }: QRCodeImageProps) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;

    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: {
        dark: '#143223',
        light: '#F8F4EA'
      }
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setDataUrl('');
        }
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div className="flex h-[120px] w-[120px] items-center justify-center rounded-2xl bg-cream text-xs text-forest-700">
        Generating...
      </div>
    );
  }

  return <img src={dataUrl} alt="QR code" width={size} height={size} />;
}
