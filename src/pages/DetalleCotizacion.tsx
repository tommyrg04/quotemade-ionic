import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonFabList,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { linkOutline, logoWhatsapp, mailOutline, shareOutline } from 'ionicons/icons';
import { useMemo } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { formatMoney, quoteTotalCents, STATUS_COLOR, STATUS_LABEL, useStore } from '../data/store';
import { quotePreviewDataUri } from '../data/quotePreview';
import PinchZoom from '../gestures/PinchZoom';

const DetalleCotizacion: React.FC<RouteComponentProps<{ id: string }>> = ({ match }) => {
  const { quotes, clientById } = useStore();
  const [presentToast] = useIonToast();
  const quote = quotes.find((q) => q.id === match.params.id);
  const client = quote ? clientById(quote.clientId) : undefined;
  const preview = useMemo(() => (quote ? quotePreviewDataUri(quote, client) : ''), [quote, client]);

  const share = (channel: string) =>
    presentToast({ message: `Enlace de ${quote?.number} listo para ${channel}`, duration: 1800, position: 'bottom' });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/cotizaciones" text="Cotizaciones" />
          </IonButtons>
          <IonTitle>{quote?.number ?? 'Cotización'}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {!quote ? (
          <IonCard>
            <IonCardContent>Esta cotización ya no existe.</IonCardContent>
          </IonCard>
        ) : (
          <>
            {/* Resumen */}
            <IonCard>
              <IonCardHeader>
                <IonCardSubtitle style={{ textTransform: 'none' }}>
                  {client?.name} · válida hasta {quote.validUntil}
                </IonCardSubtitle>
                <IonCardTitle>{quote.title}</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="qm-amount" style={{ fontSize: 26, color: 'var(--ion-text-color)' }}>
                    {formatMoney(quoteTotalCents(quote))}
                  </span>
                  <IonBadge color={STATUS_COLOR[quote.status]}>{STATUS_LABEL[quote.status]}</IonBadge>
                </div>
              </IonCardContent>
            </IonCard>

            {/* Conceptos */}
            <IonList inset>
              {quote.lines.map((l, i) => (
                <IonItem key={i}>
                  <IonLabel>
                    <h3>{l.description}</h3>
                    <p>{l.qty} × {formatMoney(l.unitCents)}</p>
                  </IonLabel>
                  <IonNote slot="end" className="qm-amount" color="dark">{formatMoney(l.qty * l.unitCents)}</IonNote>
                </IonItem>
              ))}
              <IonItem lines="none">
                <IonLabel><strong>Total</strong></IonLabel>
                <IonNote slot="end" className="qm-amount" color="dark"><strong>{formatMoney(quoteTotalCents(quote))}</strong></IonNote>
              </IonItem>
            </IonList>

            {/* Vista previa del PDF con pinch/zoom */}
            <IonCard>
              <IonCardHeader>
                <IonCardSubtitle style={{ textTransform: 'none' }}>Así la verá tu cliente</IonCardSubtitle>
                <IonCardTitle style={{ fontSize: 18 }}>Vista previa del PDF</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <PinchZoom src={preview} alt={`Vista previa de ${quote.number}`} />
              </IonCardContent>
            </IonCard>
            <div style={{ height: 90 }} />

            {/* Compartir */}
            <IonFab slot="fixed" vertical="bottom" horizontal="end">
              <IonFabButton aria-label="Compartir cotización">
                <IonIcon icon={shareOutline} />
              </IonFabButton>
              <IonFabList side="top">
                <IonFabButton aria-label="WhatsApp" onClick={() => share('WhatsApp')}>
                  <IonIcon icon={logoWhatsapp} />
                </IonFabButton>
                <IonFabButton aria-label="Correo" onClick={() => share('correo')}>
                  <IonIcon icon={mailOutline} />
                </IonFabButton>
                <IonFabButton aria-label="Copiar enlace" onClick={() => share('copiar')}>
                  <IonIcon icon={linkOutline} />
                </IonFabButton>
              </IonFabList>
            </IonFab>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DetalleCotizacion;
