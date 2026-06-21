import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import App from "./App.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx"
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx"
import { Navigate } from "react-router-dom";
import { AuthContextProvider, useAuthContext } from "./context/AuthContext.jsx";
import AuthLayout from "./components/AuthLayout.jsx";
import { ChatContextProvider } from "./context/ChatContext.jsx";




const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element:(
        <AuthLayout authentication>
          <HomePage />
        </AuthLayout>
        )
      },
      {
        path: "/login",
        element:(
        <AuthLayout authentication={false}>
          <LoginPage />
        </AuthLayout>
        )
      },
      {
        path: "/profile",
        element: (
        <AuthLayout authentication>
          <ProfilePage />
        </AuthLayout>
        )
      },
    {
  path: "/forgot-password",
  element: (
    <AuthLayout authentication={false}>
      <ForgotPasswordPage />
    </AuthLayout>
  )
},
{
  path: "/reset-password/:token",
  element: (
    <AuthLayout authentication={false}>
      <ResetPasswordPage />
    </AuthLayout>
  )
},
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
      <AuthContextProvider>
      <ChatContextProvider>
      <RouterProvider router={router} />
      </ChatContextProvider>
      </AuthContextProvider>
      
    
  </StrictMode>,
);
