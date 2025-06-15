
import { cn } from '@/lib/utils';
import { useQualityValidation } from '@/hooks/useQualityValidation';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface ValidatedValueProps {
  productName: string;
  parameterName: string;
  value: number | null;
  testDate: string;
  unit?: string;
  className?: string;
}

export function ValidatedValue({
  productName,
  parameterName,
  value,
  testDate,
  unit,
  className
}: ValidatedValueProps) {
  const { validateParameter, getValidationColor } = useQualityValidation();

  if (!value) {
    return <span className={cn("text-gray-500", className)}>-</span>;
  }

  const validation = validateParameter(productName, parameterName, value, testDate);
  const colorClass = getValidationColor(validation.status);

  const displayValue = `${value}${unit ? ` ${unit}` : ''}`;

  if (validation.status === 'no_standard') {
    return <span className={className}>{displayValue}</span>;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={cn(
          "px-3 py-1 rounded-md border-2 cursor-help font-medium transition-colors",
          colorClass,
          className
        )}>
          {displayValue}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <div className="text-sm space-y-1">
          <p><strong>Paramètre:</strong> {parameterName}</p>
          <p><strong>Valeur:</strong> {displayValue}</p>
          {validation.standard && (
            <>
              <p><strong>Limite min:</strong> {validation.standard.min_value !== null ? `${validation.standard.min_value} ${validation.standard.unit || ''}` : 'N/A'}</p>
              <p><strong>Limite max:</strong> {validation.standard.max_value !== null ? `${validation.standard.max_value} ${validation.standard.unit || ''}` : 'N/A'}</p>
              <p><strong>Norme valide:</strong> {validation.standard.valid_from} → {validation.standard.valid_to || 'Indéfini'}</p>
            </>
          )}
          <p><strong>Statut:</strong> <span className={
            validation.status === 'compliant' ? 'text-green-600 font-semibold' :
            validation.status === 'non_compliant' ? 'text-red-600 font-semibold' :
            validation.status === 'warning' ? 'text-orange-600 font-semibold' : ''
          }>{validation.message}</span></p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
