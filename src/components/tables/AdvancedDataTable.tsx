
import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { DataTableHeader } from './advanced/DataTableHeader';
import { DataTableFilters } from './advanced/DataTableFilters';
import { DataTableContent } from './advanced/DataTableContent';
import { DataTablePagination } from './advanced/DataTablePagination';

interface ColumnConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'status' | 'custom';
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
  width?: string;
}

interface AdvancedDataTableProps {
  data: any[];
  columns: ColumnConfig[];
  title: string;
  enableSearch?: boolean;
  enableFilters?: boolean;
  enableExport?: boolean;
  pageSize?: number;
  actions?: (row: any) => React.ReactNode;
}

export function AdvancedDataTable({
  data,
  columns,
  title,
  enableSearch = true,
  enableFilters = true,
  enableExport = true,
  pageSize = 10,
  actions
}: AdvancedDataTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [dateFilters, setDateFilters] = useState<Record<string, { start?: Date; end?: Date }>>({});

  // Données filtrées et triées
  const processedData = useMemo(() => {
    let filtered = [...data];

    // Recherche globale
    if (searchTerm) {
      filtered = filtered.filter(row =>
        columns.some(col => {
          const value = row[col.key];
          return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Filtres par colonnes
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        filtered = filtered.filter(row => {
          const rowValue = row[key];
          if (Array.isArray(value)) {
            return value.includes(rowValue);
          }
          return rowValue === value;
        });
      }
    });

    // Filtres par dates
    Object.entries(dateFilters).forEach(([key, dateRange]) => {
      if (dateRange.start || dateRange.end) {
        filtered = filtered.filter(row => {
          const rowDate = new Date(row[key]);
          if (dateRange.start && rowDate < dateRange.start) return false;
          if (dateRange.end && rowDate > dateRange.end) return false;
          return true;
        });
      }
    });

    // Tri
    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        
        if (aValue === bValue) return 0;
        
        const comparison = aValue < bValue ? -1 : 1;
        return sortConfig.direction === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  }, [data, searchTerm, filters, dateFilters, sortConfig, columns]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / pageSize);
  const paginatedData = processedData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Gestion du tri
  const handleSort = (key: string) => {
    setSortConfig(prevConfig => {
      if (prevConfig?.key === key) {
        if (prevConfig.direction === 'asc') {
          return { key, direction: 'desc' };
        } else if (prevConfig.direction === 'desc') {
          return null;
        }
      }
      return { key, direction: 'asc' };
    });
  };

  // Gestion des filtres
  const handleFilterChange = (columnKey: string, value: any) => {
    setFilters(prev => ({ ...prev, [columnKey]: value }));
    setCurrentPage(1);
  };

  const handleDateFilterChange = (columnKey: string, type: 'start' | 'end', date: Date | undefined) => {
    setDateFilters(prev => ({
      ...prev,
      [columnKey]: {
        ...prev[columnKey],
        [type]: date
      }
    }));
    setCurrentPage(1);
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({});
    setDateFilters({});
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <Card>
      <DataTableHeader
        title={title}
        enableSearch={enableSearch}
        enableFilters={enableFilters}
        enableExport={enableExport}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        data={processedData}
        columns={columns}
      />

      {showFilters && enableFilters && (
        <div className="px-6">
          <DataTableFilters
            columns={columns}
            data={data}
            filters={filters}
            dateFilters={dateFilters}
            onFilterChange={handleFilterChange}
            onDateFilterChange={handleDateFilterChange}
            onResetFilters={resetFilters}
          />
        </div>
      )}

      {/* Résumé des résultats */}
      <div className="px-6 pb-2">
        <div className="text-sm text-gray-600">
          {processedData.length} résultat(s) sur {data.length} total
          {Object.keys(filters).length > 0 || searchTerm ? ' (filtré)' : ''}
        </div>
      </div>

      <CardContent>
        <DataTableContent
          columns={columns}
          data={paginatedData}
          sortConfig={sortConfig}
          onSort={handleSort}
          actions={actions}
        />

        <DataTablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </CardContent>
    </Card>
  );
}
