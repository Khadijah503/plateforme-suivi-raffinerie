
import { useMemo } from 'react';
import { useCommercialStandards } from './useCommercialStandards';
import { Tables } from '@/integrations/supabase/types';

type CommercialStandard = Tables<'commercial_standards'>;

export interface ValidationResult {
  status: 'compliant' | 'non_compliant' | 'warning' | 'no_standard';
  message?: string;
  standard?: CommercialStandard;
}

// Mapping des paramètres de base de données vers les noms de normes
const PARAMETER_MAPPING: Record<string, string> = {
  'density': 'densité',
  'viscosity': 'viscosité',
  'sulfur_content': 'soufre',
  'octane_rating': 'octane',
  'cetane': 'cetane',
  'evaporation_95': '95_evaporation_butane',
  'tv_el': 'tv_el',
  'point_initial': 'point_initial_naphta',
  'point_final': 'point_final_naphta',
  'tv_reformat': 'tv_reformat',
  'reformat_10': '10_reformat',
  'flash_kero': 'flash_kero',
  'cristallisation': 'cristallisation',
  'trouble': '90_got',
  'flash_got': 'flash_got',
  'ecoulement_rsv': 'ecoulement_rsv'
};

export const useQualityValidation = () => {
  const { data: standards } = useCommercialStandards();

  const validateParameter = useMemo(() => {
    return (
      productName: string,
      parameterName: string,
      value: number | null,
      testDate: string
    ): ValidationResult => {
      if (!value || !standards) {
        return { status: 'no_standard' };
      }

      const testDateObj = new Date(testDate);
      
      // Mapper le nom du paramètre
      const mappedParameter = PARAMETER_MAPPING[parameterName] || parameterName;

      console.log(`Validation: ${productName} - ${mappedParameter} = ${value} à la date ${testDate}`);
      
      // Trouver toutes les normes applicables pour ce produit et cette date
      const applicableStandards = standards.filter(standard => 
        standard.product_name === productName &&
        (!standard.valid_from || new Date(standard.valid_from) <= testDateObj) &&
        (!standard.valid_to || new Date(standard.valid_to) >= testDateObj)
      );

      if (applicableStandards.length === 0) {
        console.log(`Aucune norme trouvée pour ${productName} à la date ${testDate}`);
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
        
        // Fallback vers l'ancienne structure si pas trouvé dans parameters
        if (standard.parameter_name === mappedParameter) {
          parameterLimits = {
            min: standard.min_value,
            max: standard.max_value,
            unit: standard.unit
          };
          applicableStandard = standard;
          break;
        }
      }

      if (!parameterLimits || !applicableStandard) {
        console.log(`Paramètre ${mappedParameter} non trouvé dans les normes pour ${productName}`);
        return { status: 'no_standard' };
      }

      console.log(`Limites trouvées pour ${mappedParameter}:`, parameterLimits);

      const { min, max } = parameterLimits;

      // Validation stricte
      if (min !== null && min !== undefined && value < min) {
        return {
          status: 'non_compliant',
          message: `Valeur ${value} inférieure à la limite min ${min}`,
          standard: applicableStandard
        };
      }

      if (max !== null && max !== undefined && value > max) {
        return {
          status: 'non_compliant',
          message: `Valeur ${value} supérieure à la limite max ${max}`,
          standard: applicableStandard
        };
      }

      // Zone d'avertissement (5% de marge)
      if (min !== null && min !== undefined && value < min * 1.05) {
        return {
          status: 'warning',
          message: `Valeur ${value} proche de la limite min ${min}`,
          standard: applicableStandard
        };
      }

      if (max !== null && max !== undefined && value > max * 0.95) {
        return {
          status: 'warning',
          message: `Valeur ${value} proche de la limite max ${max}`,
          standard: applicableStandard
        };
      }

      return {
        status: 'compliant',
        message: `Valeur ${value} conforme`,
        standard: applicableStandard
      };
    };
  }, [standards]);

  const getValidationColor = (status: ValidationResult['status']): string => {
    switch (status) {
      case 'compliant':
        return 'bg-green-100 border-green-500 text-green-800';
      case 'non_compliant':
        return 'bg-red-100 border-red-500 text-red-800';
      case 'warning':
        return 'bg-orange-100 border-orange-500 text-orange-800';
      case 'no_standard':
        return 'bg-gray-100 border-gray-300 text-gray-700';
      default:
        return '';
    }
  };

  return {
    validateParameter,
    getValidationColor,
    standards
  };
};
