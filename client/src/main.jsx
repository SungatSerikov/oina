import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@fontsource-variable/onest';
import './styles/base.css';
import './styles/parts.css';
import './styles/store.css';
import './styles/pages.css';
import App, { CrashPage, NotFoundPage } from './App.jsx';
import AccountPage from './pages/AccountPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import CartPage from './pages/CartPage.jsx';
import GameFormPage from './pages/GameFormPage.jsx';
import GamePage from './pages/GamePage.jsx';
import LibraryPage from './pages/LibraryPage.jsx';
import ManagePage from './pages/ManagePage.jsx';
import StorePage from './pages/StorePage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';

// The part of the address after # never reaches the server, so it only has to serve one page.
const router = createHashRouter([
  {
    element: <App />,
    errorElement: <CrashPage />,
    children: [
      {
        errorElement: <CrashPage />,
        children: [
          { index: true, path: '/', element: <StorePage /> },
          { path: '/browse', element: <BrowsePage /> },
          { path: '/games/new', element: <GameFormPage key="new" /> },
          { path: '/games/:id', element: <GamePage /> },
          { path: '/games/:id/edit', element: <GameFormPage key="edit" /> },
          { path: '/studios/:id', element: <StudioPage /> },
          { path: '/cart', element: <CartPage /> },
          { path: '/library', element: <LibraryPage /> },
          { path: '/wishlist', element: <WishlistPage /> },
          { path: '/account', element: <AccountPage /> },
          { path: '/login', element: <AuthPage key="login" mode="login" /> },
          { path: '/register', element: <AuthPage key="register" mode="register" /> },
          { path: '/manage', element: <ManagePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
