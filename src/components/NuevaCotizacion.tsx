import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonModal, IonSelect, IonSelectOption, IonTitle, IonToolbar } from '@ionic/react';
import { useState } from 'react';
import { useStore } from '../data/store';

const NuevaCotizacion: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { clients, createQuote } = useStore();
  const [clientId, setClientId] = useState(clients[0].id);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const valid = title.trim() !== '' && Number(amount) > 0;

  const save = () => {
    createQuote(clientId, title.trim(), Math.round(Number(amount) * 100));
    setTitle('');
    setAmount('');
    onClose();
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start"><IonButton onClick={onClose}>Cancelar</IonButton></IonButtons>
          <IonTitle>Nueva cotización</IonTitle>
          <IonButtons slot="end"><IonButton strong disabled={!valid} onClick={save}>Guardar</IonButton></IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList inset>
          <IonItem>
            <IonSelect label="Cliente" interface="action-sheet" cancelText="Cancelar" value={clientId} onIonChange={(e) => setClientId(e.detail.value)}>
              {clients.map((c) => <IonSelectOption key={c.id} value={c.id}>{c.name}</IonSelectOption>)}
            </IonSelect>
          </IonItem>
          <IonItem><IonInput label="Título" labelPlacement="stacked" value={title} onIonInput={(e) => setTitle(e.detail.value ?? '')} /></IonItem>
          <IonItem><IonInput label="Monto (RD$)" labelPlacement="stacked" type="number" inputmode="decimal" value={amount} onIonInput={(e) => setAmount(e.detail.value ?? '')} /></IonItem>
        </IonList>
      </IonContent>
    </IonModal>
  );
};

export default NuevaCotizacion;
