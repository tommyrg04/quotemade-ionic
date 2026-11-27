import {
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonNote,
  IonPage,
  IonSearchbar,
  IonText,
  IonTitle,
  IonToolbar,
  useIonActionSheet,
  useIonToast,
} from '@ionic/react';
import { callOutline, documentTextOutline, logoWhatsapp, mailOutline, personAdd, copyOutline } from 'ionicons/icons';
import { useMemo, useRef, useState } from 'react';
import { Client, formatMoney, quoteTotalCents, useStore } from '../data/store';
import { useLongPress } from '../gestures/useLongPress';

const ClientCard: React.FC<{ client: Client; onMenu: (c: Client) => void }> = ({ client, onMenu }) => {
  const { quotes } = useStore();
  const ref = useRef<HTMLIonCardElement>(null);

  /* Gesto 4 · Long-press para menú contextual */
  useLongPress(ref, () => onMenu(client));

  const own = quotes.filter((q) => q.clientId === client.id);
  const accepted = own.filter((q) => q.status === 'accepted').reduce((s, q) => s + quoteTotalCents(q), 0);

  return (
    <IonCard ref={ref} className="qm-no-callout">
      <IonCardHeader>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44, height: 44, borderRadius: 12, background: client.color, color: '#fff',
              display: 'grid', placeItems: 'center', fontWeight: 700,
            }}
          >
            {client.initials}
          </div>
          <div>
            <IonCardTitle style={{ fontSize: 18 }}>{client.name}</IonCardTitle>
            <IonCardSubtitle style={{ textTransform: 'none' }}>{client.contact}</IonCardSubtitle>
          </div>
        </div>
      </IonCardHeader>
      <IonCardContent>
        <IonList lines="none" className="ion-no-padding">
          <IonItem>
            <IonIcon slot="start" icon={documentTextOutline} color="medium" />
            <IonLabel>Cotizaciones</IonLabel>
            <IonNote slot="end">{own.length}</IonNote>
          </IonItem>
          <IonItem>
            <IonIcon slot="start" icon={callOutline} color="medium" />
            <IonLabel>{client.phone}</IonLabel>
          </IonItem>
          <IonItem>
            <IonIcon slot="start" icon={mailOutline} color="medium" />
            <IonLabel>{client.email}</IonLabel>
          </IonItem>
        </IonList>
        <p style={{ marginTop: 8 }}>
          Aceptado: <strong className="qm-amount">{formatMoney(accepted)}</strong>
        </p>
      </IonCardContent>
    </IonCard>
  );
};

const Clientes: React.FC = () => {
  const { clients } = useStore();
  const [search, setSearch] = useState('');
  const [presentSheet] = useIonActionSheet();
  const [presentToast] = useIonToast();

  const visible = useMemo(() => {
    const t = search.trim().toLowerCase();
    return clients.filter((c) => !t || c.name.toLowerCase().includes(t) || c.contact.toLowerCase().includes(t));
  }, [clients, search]);

  const toast = (message: string) => presentToast({ message, duration: 1700, position: 'bottom' });

  const openContextMenu = (c: Client) =>
    presentSheet({
      header: c.name,
      subHeader: c.contact,
      buttons: [
        { text: 'Nueva cotización', icon: documentTextOutline, handler: () => toast(`Nueva cotización para ${c.name}`) },
        { text: 'Escribir por WhatsApp', icon: logoWhatsapp, handler: () => toast(`Abriendo WhatsApp: ${c.phone}`) },
        { text: 'Llamar', icon: callOutline, handler: () => toast(`Llamando a ${c.phone}`) },
        { text: 'Copiar correo', icon: copyOutline, handler: () => toast('Correo copiado') },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Clientes</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar placeholder="Buscar cliente" value={search} onIonInput={(e) => setSearch(e.detail.value ?? '')} />
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="ion-padding-horizontal ion-padding-top">
          <IonText className="qm-muted">
            <small>{clients.length} clientes · mantén presionada una tarjeta para ver acciones</small>
          </IonText>
        </div>

        {visible.map((c) => (
          <ClientCard key={c.id} client={c} onMenu={openContextMenu} />
        ))}
        <div style={{ height: 90 }} />

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton aria-label="Agregar cliente" onClick={() => toast('Agregar cliente (demo)')}>
            <IonIcon icon={personAdd} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Clientes;
