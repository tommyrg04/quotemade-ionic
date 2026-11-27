import {
  IonContent,
  IonFooter,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  useIonToast,
} from '@ionic/react';
import {
  documentTextOutline,
  documentTextSharp,
  logOutOutline,
  peopleOutline,
  peopleSharp,
  settingsOutline,
  settingsSharp,
  helpCircleOutline,
} from 'ionicons/icons';
import { useLocation } from 'react-router-dom';
import { QLogo } from './QLogo';
import { useStore } from '../data/store';

interface MenuOption {
  title: string;
  url: string;
  iosIcon: string;
  mdIcon: string;
}

const options: MenuOption[] = [
  { title: 'Cotizaciones', url: '/cotizaciones', iosIcon: documentTextOutline, mdIcon: documentTextSharp },
  { title: 'Clientes', url: '/clientes', iosIcon: peopleOutline, mdIcon: peopleSharp },
  { title: 'Ajustes', url: '/ajustes', iosIcon: settingsOutline, mdIcon: settingsSharp },
];

const Menu: React.FC = () => {
  const location = useLocation();
  const { quotes } = useStore();
  const [presentToast] = useIonToast();
  const open = quotes.filter((q) => q.status === 'sent' || q.status === 'viewed').length;

  return (
    <IonMenu contentId="main" type="overlay" menuId="main-menu">
      <IonContent>
        {/* Encabezado con logo y nombre */}
        <div className="qm-menu-header">
          <div className="brand">
            <QLogo size={34} bg="#174A39" />
            <div>Quote<span>Made</span></div>
          </div>
          <div className="user">
            <div className="avatar">TR</div>
            <div>
              <strong>Tommisan Regalado</strong>
              <small>Plan Gratis · 3 de 5 cotizaciones</small>
            </div>
          </div>
        </div>

        <IonList lines="none">
          <IonListHeader>Navegación</IonListHeader>
          {options.map((opt) => (
            <IonMenuToggle key={opt.url} autoHide={false}>
              <IonItem
                className={location.pathname.startsWith(opt.url) ? 'selected' : ''}
                routerLink={opt.url}
                routerDirection="root"
                detail={false}
                button
              >
                <IonIcon aria-hidden="true" slot="start" ios={opt.iosIcon} md={opt.mdIcon} />
                <IonLabel>{opt.title}</IonLabel>
                {opt.url === '/cotizaciones' && open > 0 && <IonNote slot="end">{open} abiertas</IonNote>}
              </IonItem>
            </IonMenuToggle>
          ))}
        </IonList>

        <IonList lines="none">
          <IonListHeader>Soporte</IonListHeader>
          <IonMenuToggle autoHide={false}>
            <IonItem button detail={false} onClick={() => presentToast({ message: 'Centro de ayuda (próximamente)', duration: 1600, position: 'bottom' })}>
              <IonIcon aria-hidden="true" slot="start" icon={helpCircleOutline} />
              <IonLabel>Ayuda</IonLabel>
            </IonItem>
          </IonMenuToggle>
        </IonList>
      </IonContent>

      <IonFooter className="ion-no-border">
        <IonList lines="none">
          <IonMenuToggle autoHide={false}>
            <IonItem button detail={false} onClick={() => presentToast({ message: 'Sesión cerrada (demo)', duration: 1600, position: 'bottom' })}>
              <IonIcon aria-hidden="true" slot="start" icon={logOutOutline} color="danger" />
              <IonLabel color="danger">Cerrar sesión</IonLabel>
            </IonItem>
          </IonMenuToggle>
        </IonList>
      </IonFooter>
    </IonMenu>
  );
};

export default Menu;
