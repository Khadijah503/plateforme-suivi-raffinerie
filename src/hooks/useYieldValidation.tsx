
import { useMemo } from 'react';
import { useYieldStandards } from './useYieldStandards';
import { Tables } from '@/integrations/supabase/types';

type YieldStandard = Tables<'yield_standards'>;

export interface YieldValidationResult {
  status: 'compliant' | 'non_compliant' | 'no_standard';
  message?: string;
  standard?: YieldStandard;
}

// Mapping des paramètres de rendement
const YIELD_PARAMETER_MAPPING: Record<string, string> = {
  'butane_yield': 'butane',
  'el_yield': 'essence_legere',
  'naphta_yield': 'naphta',
  'kero_yield': 'kerosene',
  'got_yield': 'got',
  'rsv_yield': 'rsv'
};

export const useYieldValidation = () => {
  const { data: standards } = useYieldStandards();

  const validateYieldParameter = useMemo(() => {
    return (
      parameterName: string,
      value: number | null,
      testDate: string
    ): YieldValidationResult => {
      if (!value || !standards) {
        return { status: 'no_standard' };
      }

      const testDateObj = new Date(testDate);
      
      // Mapper le nom du paramètre
      const mappedParameter = YIELD_PARAMETER_MAPPING[parameterName] || parameterName;

      console.log(`Validation rendement: ${mappedParameter} = ${value} à la date ${testDate}`);
      
      // Trouver toutes les normes applicables pour cette date
      const applicableStandards = standards.filter(standard => 
        (!standard.valid_from || new Date(standard.valid_from) <= testDateObj) &&
        (!standard.valid_to || new Date(standard.valid_to) >= testDateObj)
      );

      if (applicableStandards.length === 0) {
        console.log(`Aucune norme de rendement trouvée à la date ${testDate}`);
        return { status: 'no_standard' };
      }

      // Chercher le paramètre dans les normes applicables
      let parameterLimits = null;
      let applicableStandard = null;

      for (const standard of applicableStandards) {
        if (standard.parameters && typeof standard.parameters === 'object') {
          const params = standard.parameters as Record<string, any>;
          if (params[mappedParameter]) {
            parameterLimits = params[mappedParameter];
            applicableStandard = standard;
            break;
          }
        }
      }

      if (!parameterLimits || !applicableStandard) {
        console.log(`Paramètre ${mappedParameter} non trouvé dans les normes de rendement`);
        return { status: 'no_standard' };
      }

      console.log(`Limites trouvées pour ${mappedParameter}:`, parameterLimits);

      const { min, max } = parameterLimits;

      // Validation stricte
      if (min !== null && min !== undefined && value < min) {
        return {
          status: 'non_compliant',
          message: `Valeur ${value}% inférieure à la limite min ${min}%`,
          standard: applicableStandard
        };
      }

      if (max !== null && max !== undefined && value > max) {
        return {
          status: 'non_compliant',
          message: `Valeur ${value}% supérieure à la limite max ${max}%`,
          standard: applicableStandard
        };
      }

      return {
        status: 'compliant',
        message: `Valeur ${value}% conforme`,
        standard: applicableStandard
      };
    };
  }, [standards]);

  const getValidationColor = (status: YieldValidationResult['status']): string => {
    switch (status) {
      case 'compliant':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'non_compliant':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'no_standard':
        return 'text-gray-600 bg-white border-gray-200';
      default:
        return 'text-gray-600 bg-white border-gray-200';
    }
  };

  return {
    validateYieldParameter,
    getValidationColor,
    standards
  };
};
