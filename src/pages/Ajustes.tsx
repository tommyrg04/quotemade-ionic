import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenuButton,
  IonNote,
  IonPage,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import { businessOutline, cardOutline, moonOutline, notificationsOutline } from 'ionicons/icons';
import { useState } from 'react';

const Ajustes: React.FC = () => {
  const [dark, setDark] = useState(document.documentElement.classList.contains('ion-palette-dark'));

  const toggleDark = (on: boolean) => {
    setDark(on);
    document.documentElement.classList.toggle('ion-palette-dark', on);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Ajustes</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList inset>
          <IonListHeader>Tu negocio</IonListHeader>
          <IonItem>
            <IonIcon slot="start" icon={businessOutline} />
            <IonLabel>Taller Norte</IonLabel>
            <IonNote slot="end">Marca y logo</IonNote>
          </IonItem>
          <IonItem>
            <IonIcon slot="start" icon={cardOutline} />
            <IonLabel>Plan</IonLabel>
            <IonNote slot="end">Gratis · 5/mes</IonNote>
          </IonItem>
        </IonList>
        <IonList inset>
          <IonListHeader>Preferencias</IonListHeader>
          <IonItem>
            <IonIcon slot="start" icon={moonOutline} />
            <IonToggle checked={dark} onIonChange={(e) => toggleDark(e.detail.checked)}>Modo oscuro</IonToggle>
          </IonItem>
          <IonItem>
            <IonIcon slot="start" icon={notificationsOutline} />
            <IonToggle checked>Avisarme cuando abran una cotización</IonToggle>
          </IonItem>
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Ajustes;
