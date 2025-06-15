
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Circle, Settings, Trash2, Search, Filter } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface EquipmentFilteredListProps {
  equipmentRegistry: any[];
  availabilityStatus: any[];
  onStatusChange: (equipmentTag: string, currentStatus: boolean) => void;
  onEdit: (equipment: any) => void;
  onDelete: (equipmentId: string) => void;
  isDeleting: boolean;
}

export function EquipmentFilteredList({
  equipmentRegistry,
  availabilityStatus,
  onStatusChange,
  onEdit,
  onDelete,
  isDeleting
}: EquipmentFilteredListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const getAvailabilityStatus = (equipmentTag: string) => {
    const status = availabilityStatus?.find(s => s.equipment_tag === equipmentTag);
    return status?.availability_status ?? true;
  };

  // Obtenir les valeurs uniques pour les filtres
  const uniqueTypes = useMemo(() => {
    return [...new Set(equipmentRegistry.map(eq => eq.equipment_type))];
  }, [equipmentRegistry]);

  const uniqueLocations = useMemo(() => {
    return [...new Set(equipmentRegistry.map(eq => eq.location))];
  }, [equipmentRegistry]);

  // Filtrer les équipements
  const filteredEquipment = useMemo(() => {
    return equipmentRegistry.filter(equipment => {
      const matchesSearch = searchTerm === '' || 
        equipment.equipment_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        equipment.equipment_tag.toLowerCase().includes(searchTerm.toLowerCase());
      
      const equipmentAvailability = getAvailabilityStatus(equipment.equipment_tag);
      const matchesAvailability = availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && equipmentAvailability) ||
        (availabilityFilter === 'unavailable' && !equipmentAvailability);
      
      const matchesType = typeFilter === 'all' || equipment.equipment_type === typeFilter;
      const matchesLocation = locationFilter === 'all' || equipment.location === locationFilter;

      return matchesSearch && matchesAvailability && matchesType && matchesLocation;
    });
  }, [equipmentRegistry, searchTerm, availabilityFilter, typeFilter, locationFilter, availabilityStatus]);

  // Pagination
  const totalPages = Math.ceil(filteredEquipment.length / itemsPerPage);
  const paginatedEquipment = filteredEquipment.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const resetFilters = () => {
    setSearchTerm('');
    setAvailabilityFilter('all');
    setTypeFilter('all');
    setLocationFilter('all');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Barre de recherche et bouton filtres */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Rechercher par nom ou TAG..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filtres
        </Button>
      </div>

      {/* Filtres avancés */}
      <Collapsible open={showFilters} onOpenChange={setShowFilters}>
        <CollapsibleContent>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Filtres avancés</CardTitle>
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Réinitialiser
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Disponibilité</Label>
                  <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="available">Disponible</SelectItem>
                      <SelectItem value="unavailable">Indisponible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Type d'équipement</Label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      {uniqueTypes.map(type => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Localisation</Label>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les localisations</SelectItem>
                      {uniqueLocations.map(location => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Résultats */}
      <div className="text-sm text-gray-600">
        {filteredEquipment.length} équipement(s) trouvé(s) sur {equipmentRegistry.length} total
      </div>

      {/* Grille des équipements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedEquipment.map((equipment) => {
          const isAvailable = getAvailabilityStatus(equipment.equipment_tag);
          return (
            <Card key={equipment.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{equipment.equipment_name}</span>
                  <Circle 
                    className={`w-4 h-4 ${isAvailable ? 'text-green-500 fill-green-500' : 'text-red-500 fill-red-500'}`} 
                  />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">
                    <strong>TAG:</strong> {equipment.equipment_tag}
                  </div>
                  <div className="text-sm text-gray-600">
                    <strong>Type:</strong> {equipment.equipment_type}
                  </div>
                  <div className="text-sm text-gray-600">
                    <strong>Localisation:</strong> {equipment.location}
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant={isAvailable ? "default" : "destructive"} className={isAvailable ? "bg-green-500" : ""}>
                      {isAvailable ? 'Disponible' : 'Indisponible'}
                    </Badge>
                  </div>
                  
                  <div className="flex gap-1 pt-2">
                    <Button 
                      size="sm" 
                      variant={isAvailable ? "destructive" : "default"}
                      onClick={() => onStatusChange(equipment.equipment_tag, isAvailable)}
                      className="flex-1"
                    >
                      {isAvailable ? 'Arrêter' : 'Démarrer'}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onEdit(equipment)}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onDelete(equipment.id)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Page {currentPage} sur {totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
