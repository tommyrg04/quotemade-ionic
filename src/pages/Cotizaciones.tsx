import {
  IonBadge,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonMenuButton,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
  RefresherEventDetail,
  useIonActionSheet,
  useIonToast,
} from '@ionic/react';
import { add, copyOutline, trash } from 'ionicons/icons';
import { useMemo, useRef, useState } from 'react';
import NuevaCotizacion from '../components/NuevaCotizacion';
import {
  formatDate,
  formatMoney,
  Quote,
  quoteTotalCents,
  STATUS_COLOR,
  STATUS_LABEL,
  useStore,
} from '../data/store';

type Filter = 'all' | 'open' | 'accepted' | 'draft';

const Cotizaciones: React.FC = () => {
  const { online, pendingIds, quotes, clientById, removeQuote, restoreQuote, duplicateQuote, refreshQuotes } = useStore();
  const [newOpen, setNewOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [presentToast] = useIonToast();
  const [presentSheet] = useIonActionSheet();
  const listRef = useRef<HTMLIonListElement>(null);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes.filter((q) => {
      const byFilter =
        filter === 'all' ||
        (filter === 'open' && (q.status === 'sent' || q.status === 'viewed')) ||
        (filter === 'accepted' && q.status === 'accepted') ||
        (filter === 'draft' && q.status === 'draft');
      const client = clientById(q.clientId)?.name.toLowerCase() ?? '';
      const bySearch = !term || client.includes(term) || q.title.toLowerCase().includes(term) || q.number.toLowerCase().includes(term);
      return byFilter && bySearch;
    });
  }, [quotes, filter, search, clientById]);

  /* Gesto 1 · Swipe para eliminar (ion-item-sliding) */
  const handleDelete = async (q: Quote) => {
    await listRef.current?.closeSlidingItems();
    const removed = removeQuote(q.id);
    presentToast({
      message: `${q.number} eliminada`,
      duration: 3500,
      position: 'bottom',
      buttons: [{ text: 'Deshacer', role: 'cancel', handler: () => removed && restoreQuote(removed) }],
    });
  };

  const handleDuplicate = async (q: Quote) => {
    await listRef.current?.closeSlidingItems();
    duplicateQuote(q.id);
    presentToast({ message: `${q.number} duplicada como borrador`, duration: 1800, position: 'bottom' });
  };

  /* Gesto 2 · Pull-to-refresh (ion-refresher) */
  const handleRefresh = async (event: CustomEvent<RefresherEventDetail>) => {
    if (!online) {
      event.detail.complete();
      presentToast({ message: 'Sin conexion: se muestran los datos guardados', duration: 2200, position: 'top', color: 'warning' });
      return;
    }
    const news = await refreshQuotes();
    event.detail.complete();
    presentToast({
      message: news ?? 'Todo al día: no hay cambios',
      duration: 2200,
      position: 'top',
      color: news ? 'primary' : undefined,
    });
  };

  const openNew = () =>
    presentSheet({
      header: 'Nueva cotización',
      buttons: [
        { text: 'En blanco', handler: () => setNewOpen(true) },
        { text: 'Desde una plantilla', handler: () => presentToast({ message: 'Elige una plantilla', duration: 1500 }) },
        { text: 'Duplicar la última', handler: () => quotes[0] && handleDuplicate(quotes[0]) },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });

  const openCount = quotes.filter((q) => q.status === 'sent' || q.status === 'viewed').length;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Cotizaciones</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            placeholder="Buscar cliente o título"
            value={search}
            onIonInput={(e) => setSearch(e.detail.value ?? '')}
          />
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={filter} onIonChange={(e) => setFilter(e.detail.value as Filter)}>
            <IonSegmentButton value="all"><IonLabel>Todas</IonLabel></IonSegmentButton>
            <IonSegmentButton value="open"><IonLabel>Abiertas</IonLabel></IonSegmentButton>
            <IonSegmentButton value="accepted"><IonLabel>Aceptadas</IonLabel></IonSegmentButton>
            <IonSegmentButton value="draft"><IonLabel>Borradores</IonLabel></IonSegmentButton>
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent pullingText="Desliza para ver si tus clientes respondieron" refreshingSpinner="crescent" refreshingText="Consultando…" />
        </IonRefresher>

        <div className="ion-padding-horizontal ion-padding-top">
          <IonText className="qm-muted">
            <small>{openCount} abiertas · desliza una cotización a la izquierda para eliminarla</small>
          </IonText>
        </div>

        <IonList ref={listRef} inset>
          {visible.map((q) => {
            const client = clientById(q.clientId);
            return (
              <IonItemSliding key={q.id}>
                <IonItemOptions side="start">
                  <IonItemOption color="primary" onClick={() => handleDuplicate(q)}>
                    <IonIcon slot="top" icon={copyOutline} />
                    Duplicar
                  </IonItemOption>
                </IonItemOptions>

                <IonItem routerLink={`/cotizaciones/${q.id}`} detail={false} button>
                  <IonLabel>
                    <h2>{client?.name}</h2>
                    <p>{q.number} · {q.title}</p>
                    <p>{formatDate(q.updatedAt)}</p>
                  </IonLabel>
                  <div slot="end" style={{ textAlign: 'right' }}>
                    <div className="qm-amount">{formatMoney(quoteTotalCents(q))}</div>
                    <IonBadge color={STATUS_COLOR[q.status]}>{STATUS_LABEL[q.status]}</IonBadge>
                    {pendingIds.includes(q.id) && <div><IonBadge color="warning">Pendiente</IonBadge></div>}
                  </div>
                </IonItem>

                <IonItemOptions side="end" onIonSwipe={() => handleDelete(q)}>
                  <IonItemOption color="danger" expandable onClick={() => handleDelete(q)}>
                    <IonIcon slot="top" icon={trash} />
                    Eliminar
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            );
          })}
          {visible.length === 0 && (
            <IonItem lines="none">
              <IonLabel className="ion-text-center qm-muted">No hay cotizaciones con ese filtro</IonLabel>
            </IonItem>
          )}
        </IonList>
        <div style={{ height: 90 }} />

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton aria-label="Nueva cotización" onClick={openNew}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
        <NuevaCotizacion isOpen={newOpen} onClose={() => setNewOpen(false)} />
      </IonContent>
    </IonPage>
  );
};

export default Cotizaciones;
