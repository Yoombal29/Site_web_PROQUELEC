import { useMemo, useRef, useEffect, useState } from 'react';

interface VirtualScrollTableProps<T> {
  data: T[];
  rowHeight: number;
  containerHeight: number;
  renderRow: (item: T, index: number) => React.ReactNode;
  overscan?: number;
  className?: string;
}

export function VirtualScrollTable<T>({
  data,
  rowHeight,
  containerHeight,
  renderRow,
  overscan = 5,
  className = '',
}: VirtualScrollTableProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const endIndex = Math.min(
      data.length - 1,
      Math.ceil((scrollTop + containerHeight) / rowHeight) + overscan
    );
    return { startIndex, endIndex };
  }, [scrollTop, rowHeight, containerHeight, data.length, overscan]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const totalHeight = data.length * rowHeight;
  const offsetY = visibleRange.startIndex * rowHeight;

  return (
    <div
      ref={containerRef}
      className={`overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: offsetY,
            left: 0,
            right: 0,
          }}
        >
          {data.slice(visibleRange.startIndex, visibleRange.endIndex + 1).map((item, index) => (
            <div
              key={visibleRange.startIndex + index}
              style={{
                height: rowHeight,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {renderRow(item, visibleRange.startIndex + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface VirtualTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowHeight?: number;
  containerHeight?: number;
  className?: string;
  emptyMessage?: string;
}

export function VirtualTable<T>({
  data,
  columns,
  rowHeight = 40,
  containerHeight = 400,
  className = '',
  emptyMessage = 'Aucune donnée disponible',
}: VirtualTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className={`flex items-center justify-center h-[${containerHeight}px] ${className}`}>
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <VirtualScrollTable
      data={data}
      rowHeight={rowHeight}
      containerHeight={containerHeight}
      className={className}
      renderRow={(item, index) => (
        <div
          className={`border-b border-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
          style={{ display: 'grid', gridTemplateColumns: columns.map(c => c.width || '1fr').join(' ') }}
        >
          {columns.map((column) => (
            <div
              key={column.key}
              className={`px-4 py-2 ${column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : ''}`}
              style={{ display: 'flex', alignItems: 'center', height: '100%' }}
            >
              {column.render(item, index)}
            </div>
          ))}
        </div>
      )}
    />
  );
}