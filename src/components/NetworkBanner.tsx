import { IonIcon } from '@ionic/react';
import { cloudOfflineOutline, wifiOutline } from 'ionicons/icons';
import { useStore } from '../data/store';

/** Indicador permanente: "En linea" / "Sin conexion", en tiempo real. */
const NetworkBanner: React.FC = () => {
  const { online, pendingIds } = useStore();
  const n = pendingIds.length;
  return (
    <div className={`qm-net ${online ? 'on' : 'off'}`} role="status">
      <IonIcon aria-hidden="true" icon={online ? wifiOutline : cloudOfflineOutline} />
      <span>{online ? 'En linea' : 'Sin conexion'}</span>
      {n > 0 && <span>· {n} {n === 1 ? 'pendiente' : 'pendientes'}</span>}
    </div>
  );
};

export default NetworkBanner;
