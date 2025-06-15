
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ColumnConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'status' | 'custom';
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
  width?: string;
}

interface DataTableContentProps {
  columns: ColumnConfig[];
  data: any[];
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  onSort: (key: string) => void;
  actions?: (row: any) => React.ReactNode;
}

export function DataTableContent({
  columns,
  data,
  sortConfig,
  onSort,
  actions
}: DataTableContentProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map(column => (
            <TableHead 
              key={column.key}
              className={column.sortable ? "cursor-pointer" : ""}
              style={{ width: column.width }}
              onClick={() => column.sortable && onSort(column.key)}
            >
              <div className="flex items-center gap-2">
                {column.label}
                {column.sortable && (
                  <div className="flex flex-col">
                    {sortConfig?.key === column.key ? (
                      sortConfig.direction === 'asc' ? (
                        <ArrowUp className="w-4 h-4" />
                      ) : (
                        <ArrowDown className="w-4 h-4" />
                      )
                    ) : (
                      <ArrowUpDown className="w-4 h-4" />
                    )}
                  </div>
                )}
              </div>
            </TableHead>
          ))}
          {actions && <TableHead>Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, index) => (
          <TableRow key={index}>
            {columns.map(column => (
              <TableCell key={column.key}>
                {column.render ? (
                  column.render(row[column.key], row)
                ) : column.type === 'date' ? (
                  row[column.key] ? format(new Date(row[column.key]), 'dd/MM/yyyy HH:mm', { locale: fr }) : '-'
                ) : column.type === 'status' ? (
                  <Badge variant={row[column.key] === 'normal' ? 'default' : 'destructive'}>
                    {row[column.key]}
                  </Badge>
                ) : (
                  row[column.key] || '-'
                )}
              </TableCell>
            ))}
            {actions && <TableCell>{actions(row)}</TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
