import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function BarcodeScanner({ onScan, onClose }) {
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const containerId = 'barcode-reader-container';

  useEffect(() => {
    let scanner = null;

    const startScanner = async () => {
      try {
        scanner = new Html5Qrcode(containerId);
        scannerRef.current = scanner;
        setScanning(true);

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 280, height: 120 },
            aspectRatio: 1.7778,
          },
          (decodedText) => {
            onScan(decodedText);
            stopScanner(scanner);
          },
          () => {}
        );
      } catch (err) {
        try {
          await scanner.start(
            { facingMode: 'user' },
            {
              fps: 10,
              qrbox: { width: 280, height: 120 },
            },
            (decodedText) => {
              onScan(decodedText);
              stopScanner(scanner);
            },
            () => {}
          );
        } catch (err2) {
          setError('No se pudo acceder a la cámara. Verifique los permisos.');
          setScanning(false);
        }
      }
    };

    const stopScanner = async (s) => {
      try {
        if (s && s.isScanning) {
          await s.stop();
        }
      } catch (_) {}
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        stopScanner(scannerRef.current);
      }
    };
  }, []);

  const handleClose = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (_) {}
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Escanear Código de Barras</h3>
            <p className="text-sm text-gray-500 mt-0.5">Apunta la cámara al código de barras</p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-4">
          {error ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📷</div>
              <p className="text-red-600 font-medium">{error}</p>
              <p className="text-gray-500 text-sm mt-2">
                Asegúrese de dar permisos de cámara al navegador
              </p>
            </div>
          ) : (
            <div>
              <div
                id={containerId}
                className="w-full rounded-lg overflow-hidden"
                style={{ minHeight: '200px' }}
              />
              {scanning && (
                <div className="flex items-center gap-2 mt-3 text-sm text-gray-500 justify-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Escaneando...
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t">
          <button
            onClick={handleClose}
            className="w-full btn-secondary"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
