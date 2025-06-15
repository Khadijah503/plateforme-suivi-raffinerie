
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { Filter, Search } from 'lucide-react';
import { ExportButtons } from '@/components/common/ExportButtons';

interface DataTableHeaderProps {
  title: string;
  enableSearch: boolean;
  enableFilters: boolean;
  enableExport: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  data: any[];
  columns: any[];
}

export function DataTableHeader({
  title,
  enableSearch,
  enableFilters,
  enableExport,
  searchTerm,
  onSearchChange,
  showFilters,
  onToggleFilters,
  data,
  columns
}: DataTableHeaderProps) {
  return (
    <CardHeader>
      <div className="flex items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <div className="flex items-center gap-2">
          {enableFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleFilters}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtres
            </Button>
          )}
          {enableExport && (
            <ExportButtons
              data={data}
              filename={title.replace(/\s+/g, '_')}
              columns={columns}
            />
          )}
        </div>
      </div>

      {enableSearch && (
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-400" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="max-w-sm"
          />
        </div>
      )}
    </CardHeader>
  );
}
