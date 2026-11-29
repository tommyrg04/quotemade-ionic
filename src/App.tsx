import { IonApp, IonRouterOutlet, IonSplitPane } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import Menu from './components/Menu';
import Cotizaciones from './pages/Cotizaciones';
import Clientes from './pages/Clientes';
import DetalleCotizacion from './pages/DetalleCotizacion';
import Ajustes from './pages/Ajustes';
import NetworkBanner from './components/NetworkBanner';
import { StoreProvider } from './data/store';

const App: React.FC = () => (
  <IonApp>
    <StoreProvider>
      <IonReactRouter>
        {/* En tablet/escritorio (≥768 px) el menú queda fijo a la izquierda */}
        <IonSplitPane contentId="main" when="md">
          <Menu />
          <IonRouterOutlet id="main">
            <Route path="/cotizaciones" exact component={Cotizaciones} />
            <Route path="/cotizaciones/:id" exact component={DetalleCotizacion} />
            <Route path="/clientes" exact component={Clientes} />
            <Route path="/ajustes" exact component={Ajustes} />
            <Route path="/" exact>
              <Redirect to="/cotizaciones" />
            </Route>
          </IonRouterOutlet>
        </IonSplitPane>
      </IonReactRouter>
      <NetworkBanner />
    </StoreProvider>
  </IonApp>
);

export default App;
