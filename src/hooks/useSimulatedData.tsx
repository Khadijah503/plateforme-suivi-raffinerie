
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSimulatedData = () => {
  const { toast } = useToast();

  const generateWaterTreatmentData = useMutation({
    mutationFn: async () => {
      const waterTreatmentData = [];
      
      // Données pour eau de refroidissement
      for (let i = 0; i < 20; i++) {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        
        waterTreatmentData.push({
          equipment_name: `Circuit refroidissement ${String.fromCharCode(65 + (i % 5))}`,
          equipment_type: 'circulation',
          equipment_tag: `CR-${(100 + i).toString().padStart(3, '0')}`,
          ph_level: 8.1 + Math.random() * 0.2,
          ta_level: 20 + Math.random() * 20,
          tac_level: 40 + Math.random() * 30,
          cond_level: 500 + Math.random() * 1000,
          th_level: Math.random() * 0.2,
          sio2_level: 50 + Math.random() * 100,
          chlore_libre: Math.random() * 0.2,
          status: Math.random() > 0.8 ? 'attention' : 'normal',
          timestamp: date.toISOString()
        });
      }

      // Données pour chaudières
      for (let i = 0; i < 15; i++) {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 30));
        const chaudiereNumber = (i % 4) + 1;
        const chaudiereNames = ['H302N', 'H341', 'E143', 'D242'];
        
        waterTreatmentData.push({
          equipment_name: chaudiereNames[chaudiereNumber - 1],
          equipment_type: 'chaudiere',
          equipment_tag: `CH-${chaudiereNumber}`,
          chaudiere_number: chaudiereNumber,
          ph_level: 10.5 + Math.random() * 1.5,
          ta_level: 30 + Math.random() * 30,
          tac_level: 60 + Math.random() * 60,
          cond_level: 1000 + Math.random() * 4000,
          sio2_level: 20 + Math.random() * 20,
          phosphates: 30 + Math.random() * 30,
          status: Math.random() > 0.8 ? 'critique' : 'normal',
          timestamp: date.toISOString()
        });
      }

      const { error } = await supabase
        .from('water_treatment_data')
        .insert(waterTreatmentData);

      if (error) throw error;
      return waterTreatmentData.length;
    },
    onSuccess: (count) => {
      toast({
        title: "Succès",
        description: `${count} enregistrements de traitement des eaux générés`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Erreur lors de la génération des données",
        variant: "destructive",
      });
      console.error('Error generating water treatment data:', error);
    },
  });

  const generateEquipmentData = useMutation({
    mutationFn: async () => {
      // Vérifier s'il y a déjà des données
      const { data: existingData } = await supabase
        .from('equipment_registry')
        .select('id')
        .limit(1);

      if (existingData && existingData.length > 0) {
        throw new Error('Des données existent déjà dans le registre des équipements');
      }

      const equipmentTypes = ['pompe', 'compresseur', 'échangeur', 'réacteur', 'distillation', 'four'];
      const locations = ['Unité A', 'Unité B', 'Unité C', 'Utilités', 'Stockage'];
      
      const equipmentData = [];
      for (let i = 1; i <= 50; i++) {
        const type = equipmentTypes[Math.floor(Math.random() * equipmentTypes.length)];
        const location = locations[Math.floor(Math.random() * locations.length)];
        
        equipmentData.push({
          equipment_name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${i}`,
          equipment_tag: `${type.substring(0, 2).toUpperCase()}-${i.toString().padStart(3, '0')}`,
          equipment_type: type,
          location: location,
          is_critical: Math.random() > 0.7,
          is_available: Math.random() > 0.1
        });
      }

      const { data: insertedEquipment, error: equipmentError } = await supabase
        .from('equipment_registry')
        .insert(equipmentData)
        .select();

      if (equipmentError) throw equipmentError;

      // Générer des problèmes d'équipements
      const problemsData = [];
      for (let i = 0; i < 30; i++) {
        const equipment = insertedEquipment[Math.floor(Math.random() * insertedEquipment.length)];
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 60));
        
        problemsData.push({
          equipment_tag: equipment.equipment_tag,
          equipment_type: equipment.equipment_type,
          location: equipment.location,
          planned_action: `Action corrective pour ${equipment.equipment_name}`,
          responsible: `Technicien ${Math.floor(Math.random() * 5) + 1}`,
          status: ['pending', 'in_progress', 'completed'][Math.floor(Math.random() * 3)],
          date_time: date.toISOString(),
          deadline: new Date(date.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completion_percentage: Math.floor(Math.random() * 101)
        });
      }

      const { error: problemsError } = await supabase
        .from('equipment_problems')
        .insert(problemsData);

      if (problemsError) throw problemsError;

      // Générer des incidents
      const incidentsData = [];
      for (let i = 0; i < 20; i++) {
        const equipment = insertedEquipment[Math.floor(Math.random() * insertedEquipment.length)];
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 90));
        
        incidentsData.push({
          equipment_tag: equipment.equipment_tag,
          equipment_type: equipment.equipment_type,
          location: equipment.location,
          incident_type: ['panne', 'fuite', 'surchauffe', 'vibration'][Math.floor(Math.random() * 4)],
          planned_action: `Investigation et réparation de ${equipment.equipment_name}`,
          responsible: `Ingénieur ${Math.floor(Math.random() * 3) + 1}`,
          status: ['pending', 'in_progress', 'completed'][Math.floor(Math.random() * 3)],
          date_time: date.toISOString(),
          deadline: new Date(date.getTime() + Math.random() * 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completion_percentage: Math.floor(Math.random() * 101),
          cause_analysis: Math.random() > 0.5
        });
      }

      const { error: incidentsError } = await supabase
        .from('equipment_incidents')
        .insert(incidentsData);

      if (incidentsError) throw incidentsError;

      // Générer des travaux planifiés
      const worksData = [];
      for (let i = 0; i < 25; i++) {
        const equipment = insertedEquipment[Math.floor(Math.random() * insertedEquipment.length)];
        const plannedDate = new Date();
        plannedDate.setDate(plannedDate.getDate() + Math.floor(Math.random() * 180));
        
        worksData.push({
          equipment_tag: equipment.equipment_tag,
          equipment_type: equipment.equipment_type,
          location: equipment.location,
          planned_action: `Maintenance préventive de ${equipment.equipment_name}`,
          responsible: `Équipe ${Math.floor(Math.random() * 4) + 1}`,
          status: ['pending', 'scheduled', 'completed'][Math.floor(Math.random() * 3)],
          date_planned: plannedDate.toISOString().split('T')[0],
          deadline: new Date(plannedDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completion_percentage: Math.floor(Math.random() * 101)
        });
      }

      const { error: worksError } = await supabase
        .from('equipment_works')
        .insert(worksData);

      if (worksError) throw worksError;

      return {
        equipment: equipmentData.length,
        problems: problemsData.length,
        incidents: incidentsData.length,
        works: worksData.length
      };
    },
    onSuccess: (counts) => {
      toast({
        title: "Succès",
        description: `Données générées: ${counts.equipment} équipements, ${counts.problems} problèmes, ${counts.incidents} incidents, ${counts.works} travaux`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la génération des données",
        variant: "destructive",
      });
      console.error('Error generating equipment data:', error);
    },
  });

  return {
    generateWaterTreatmentData,
    generateEquipmentData,
  };
};
