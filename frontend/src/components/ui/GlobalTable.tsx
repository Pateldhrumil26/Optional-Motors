import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { GlobalInput } from '@/components/ui/GlobalInput';
import { GlobalPagination } from '@/components/ui/GlobalNavigation';
import { EmptyState } from '@/components/ui/GlobalFeedback';
import { SkeletonBlock } from '@/components/ui/AdminSkeletons';

export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  render?: (row: T) => ReactNode;
}

export interface GlobalTableProps<T extends object> {
  data: T[];
  columns: TableColumn<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

export function GlobalTable<T extends object>({
  data,
  columns,
  searchable = true,
  searchPlaceholder = 'Search table...',
  pageSize = 10,
  loading = false,
  emptyMessage = 'No records found.',
  onRowClick,
}: GlobalTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return data;
    return data.filter((row) =>
      Object.values(row).some((val) =>
        String(val ?? '')
          .toLowerCase()
          .includes(term),
      ),
    );
  }, [data, search]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey];
      const bv = (b as Record<string, unknown>)[sortKey];
      const cmp = String(av ?? '').localeCompare(String(bv ?? ''), undefined, {
        numeric: true,
      });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div>
      {searchable && (
        <div style={{ maxWidth: 320, marginBottom: '0.75rem' }}>
          <GlobalInput
            type="search"
            size="sm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            leftIcon={<Search size={15} />}
            containerClassName="!mb-0"
          />
        </div>
      )}

      <div className="om-table-wrapper">
        <table className="om-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const keyStr = String(col.key);
                const isSorted = sortKey === keyStr;
                return (
                  <th
                    key={keyStr}
                    onClick={col.sortable ? () => handleSort(keyStr) : undefined}
                    style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      {col.header}
                      {col.sortable && isSorted && (
                        sortDir === 'asc' ? (
                          <ArrowUp size={13} />
                        ) : (
                          <ArrowDown size={13} />
                        )
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx}>
                  {columns.map((col, cIdx) => (
                    <td key={String(col.key)}>
                      {cIdx === 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <SkeletonBlock width="80%" height={14} tone="strong" />
                          <SkeletonBlock width="52%" height={10} tone="muted" />
                        </div>
                      ) : cIdx === columns.length - 1 ? (
                        <SkeletonBlock width={68} height={24} radius={999} tone="muted" />
                      ) : (
                        <SkeletonBlock width="72%" height={14} tone="muted" />
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState message={emptyMessage} />
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={idx}
                  onClick={
                    onRowClick
                      ? (e) => {
                          const target = e.target as HTMLElement | null;
                          if (
                            target?.closest(
                              'button, a, input, select, textarea, [role="menu"]',
                            )
                          ) {
                            return;
                          }
                          onRowClick(row);
                        }
                      : undefined
                  }
                  style={onRowClick ? { cursor: 'pointer' } : undefined}
                >
                  {columns.map((col) => (
                    <td key={String(col.key)}>
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[String(col.key)] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div style={{ marginTop: '1rem' }}>
          <GlobalPagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
