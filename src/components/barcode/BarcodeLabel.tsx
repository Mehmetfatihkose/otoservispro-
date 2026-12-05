'use client';

import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { formatCurrency } from '@/lib/formatters';

interface BarcodeLabelProps {
  value: string;
  productName: string;
  sku: string;
  price?: number;
  width?: number;
  height?: number;
}

export function BarcodeLabel({
  value,
  productName,
  sku,
  price,
  width = 1.8,
  height = 45,
}: BarcodeLabelProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          width,
          height,
          displayValue: true,
          fontSize: 12,
          margin: 6,
          font: 'monospace',
        });
      } catch (err) {
        console.error('Barcode generation error:', err);
      }
    }
  }, [value, width, height]);

  return (
    <div className="bg-white border-2 border-dashed border-slate-300 p-4 rounded-xl inline-flex flex-col items-center justify-center text-center shadow-xs">
      <p className="text-xs font-bold text-slate-900 max-w-[200px] truncate">{productName}</p>
      <p className="text-[10px] font-mono text-slate-500">SKU: {sku}</p>

      <div className="my-1">
        <svg ref={svgRef}></svg>
      </div>

      {price !== undefined && (
        <div className="mt-1 px-3 py-0.5 bg-slate-900 text-white rounded text-xs font-bold font-mono">
          {formatCurrency(price)}
        </div>
      )}
    </div>
  );
}
