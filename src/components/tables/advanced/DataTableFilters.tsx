
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ColumnConfig {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'status' | 'custom';
  filterable?: boolean;
}

interface DataTableFiltersProps {
  columns: ColumnConfig[];
  data: any[];
  filters: Record<string, any>;
  dateFilters: Record<string, { start?: Date; end?: Date }>;
  onFilterChange: (columnKey: string, value: any) => void;
  onDateFilterChange: (columnKey: string, type: 'start' | 'end', date: Date | undefined) => void;
  onResetFilters: () => void;
}

export function DataTableFilters({
  columns,
  data,
  filters,
  dateFilters,
  onFilterChange,
  onDateFilterChange,
  onResetFilters
}: DataTableFiltersProps) {
  const getUniqueValues = (columnKey: string) => {
    return [...new Set(data.map(row => row[columnKey]).filter(Boolean))];
  };

  return (
    <div className="border-t pt-4 space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="font-medium">Filtres avancés</h4>
        <Button variant="outline" size="sm" onClick={onResetFilters}>
          Réinitialiser
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.filter(col => col.filterable).map(column => (
          <div key={column.key}>
            <Label className="text-sm font-medium">{column.label}</Label>
            
            {column.type === 'date' ? (
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {dateFilters[column.key]?.start 
                        ? format(dateFilters[column.key].start!, 'dd/MM', { locale: fr })
                        : 'Début'
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={dateFilters[column.key]?.start}
                      onSelect={(date) => onDateFilterChange(column.key, 'start', date)}
                    />
                  </PopoverContent>
                </Popover>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {dateFilters[column.key]?.end 
                        ? format(dateFilters[column.key].end!, 'dd/MM', { locale: fr })
                        : 'Fin'
                      }
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={dateFilters[column.key]?.end}
                      onSelect={(date) => onDateFilterChange(column.key, 'end', date)}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            ) : column.type === 'status' ? (
              <div className="space-y-2">
                {getUniqueValues(column.key).map(value => (
                  <div key={value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${column.key}-${value}`}
                      checked={(filters[column.key] || []).includes(value)}
                      onCheckedChange={(checked) => {
                        const currentFilter = filters[column.key] || [];
                        if (checked) {
                          onFilterChange(column.key, [...currentFilter, value]);
                        } else {
                          onFilterChange(column.key, currentFilter.filter((v: any) => v !== value));
                        }
                      }}
                    />
                    <Label htmlFor={`${column.key}-${value}`} className="text-sm">
                      {value}
                    </Label>
                  </div>
                ))}
              </div>
            ) : (
              <Select
                value={filters[column.key] || 'all'}
                onValueChange={(value) => onFilterChange(column.key, value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  {getUniqueValues(column.key).map(value => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
