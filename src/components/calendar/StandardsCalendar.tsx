
import { useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useCommercialStandards } from '@/hooks/useCommercialStandards';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Configurer moment pour la localisation française
moment.locale('fr');
const localizer = momentLocalizer(moment);

interface StandardEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: any;
  allDay: boolean;
}

export function StandardsCalendar() {
  const { data: standards } = useCommercialStandards();
  const [selectedEvent, setSelectedEvent] = useState<StandardEvent | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const events: StandardEvent[] = standards?.map(standard => {
    const startDate = standard.valid_from ? new Date(standard.valid_from) : new Date();
    const endDate = standard.valid_to ? new Date(standard.valid_to) : new Date(new Date().setFullYear(new Date().getFullYear() + 1));
    
    return {
      id: standard.id,
      title: `${standard.product_name} - ${standard.parameter_name}`,
      start: startDate,
      end: endDate,
      resource: standard,
      allDay: true
    };
  }) || [];

  const handleSelectEvent = (event: StandardEvent) => {
    setSelectedEvent(event);
    setIsDetailOpen(true);
  };

  const eventStyleGetter = (event: StandardEvent) => {
    const standard = event.resource;
    const now = new Date();
    const isExpired = standard.valid_to && new Date(standard.valid_to) < now;
    const isExpiringSoon = standard.valid_to && 
      new Date(standard.valid_to) <= new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) &&
      new Date(standard.valid_to) >= now;

    let backgroundColor = '#10b981'; // green for active
    if (isExpired) {
      backgroundColor = '#ef4444'; // red for expired
    } else if (isExpiringSoon) {
      backgroundColor = '#f59e0b'; // orange for expiring soon
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  const CustomEvent = ({ event }: { event: StandardEvent }) => (
    <div className="text-xs">
      <div className="font-medium">{event.resource.product_name}</div>
      <div className="text-xs opacity-90">{event.resource.parameter_name}</div>
    </div>
  );

  return (
    <>
      <div className="h-[600px] bg-white rounded-lg border p-4">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventStyleGetter}
          components={{
            event: CustomEvent
          }}
          views={['month', 'week', 'agenda']}
          defaultView="month"
          messages={{
            next: "Suivant",
            previous: "Précédent",
            today: "Aujourd'hui",
            month: "Mois",
            week: "Semaine",
            day: "Jour",
            agenda: "Agenda",
            date: "Date",
            time: "Heure",
            event: "Événement",
            allDay: "Toute la journée",
            noEventsInRange: "Aucune norme dans cette période",
            showMore: (total) => `+ ${total} de plus`
          }}
        />
      </div>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails de la norme commerciale</DialogTitle>
          </DialogHeader>
          
          {selectedEvent && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {selectedEvent.resource.parameter_name}
                    <Badge variant={
                      selectedEvent.resource.valid_to && new Date(selectedEvent.resource.valid_to) < new Date() 
                        ? "destructive" 
                        : "default"
                    }>
                      {selectedEvent.resource.valid_to && new Date(selectedEvent.resource.valid_to) < new Date() 
                        ? "Expirée" 
                        : "Active"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <strong>Produit :</strong> {selectedEvent.resource.product_name}
                  </div>
                  <div>
                    <strong>Période de validité :</strong>
                    <div className="ml-4">
                      Du : {selectedEvent.resource.valid_from ? 
                        new Date(selectedEvent.resource.valid_from).toLocaleDateString('fr-FR') : 
                        'Non défini'}
                    </div>
                    <div className="ml-4">
                      Au : {selectedEvent.resource.valid_to ? 
                        new Date(selectedEvent.resource.valid_to).toLocaleDateString('fr-FR') : 
                        'Indéfini'}
                    </div>
                  </div>
                  
                  {selectedEvent.resource.parameters && (
                    <div>
                      <strong>Paramètres :</strong>
                      <div className="ml-4 space-y-2 mt-2">
                        {Object.entries(selectedEvent.resource.parameters).map(([param, limits]: [string, any]) => (
                          <div key={param} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="font-medium">{param}</span>
                            <div className="text-sm">
                              {limits.min !== null && limits.min !== undefined && (
                                <span>Min: {limits.min} {limits.unit}</span>
                              )}
                              {limits.min !== null && limits.min !== undefined && 
                               limits.max !== null && limits.max !== undefined && (
                                <span className="mx-2">|</span>
                              )}
                              {limits.max !== null && limits.max !== undefined && (
                                <span>Max: {limits.max} {limits.unit}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
