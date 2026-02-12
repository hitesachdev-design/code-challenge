import { BrowserRouter, Routes as RouterRoutes, Route } from 'react-router-dom';

import Chat from './Chat';
import Home from './Home';

export default function Routes() {
  return (
    <BrowserRouter>
      <RouterRoutes>
        <Route path="/" element={<Home />} />
        <Route path="/chat" element={<Chat />} />

      </RouterRoutes>
    </BrowserRouter>
  );
}
