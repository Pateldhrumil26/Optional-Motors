import { formatCurrency } from '@/utils/format';

export interface OrderItemTableRow {
  id?: string;
  productId?: string;
  name: string;
  qty: number;
  price: number;
}

interface OrderItemsTableProps {
  items: OrderItemTableRow[];
  compact?: boolean;
}

/**
 * Displays order/checkout line items in a clean, mobile-friendly Item | Qty | Price table.
 */
export function OrderItemsTable({
  items,
  compact = false,
}: OrderItemsTableProps) {
  return (
    <div className="om-items-table-wrap">
      <table
        className={`om-items-table${compact ? ' om-items-table--compact' : ''}`}
      >
        <thead>
          <tr>
            <th>Item</th>
            <th className="om-items-qty">Qty</th>
            <th className="om-items-price">Price</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={item.productId || item.id || `${item.name}-${idx}`}>
              <td>
                <div className="om-items-name">{item.name}</div>
                {item.qty > 1 && (
                  <div className="om-items-unit">
                    {formatCurrency(item.price)} each
                  </div>
                )}
              </td>
              <td className="om-items-qty">{item.qty}</td>
              <td className="om-items-price">
                {formatCurrency(item.price * item.qty)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
