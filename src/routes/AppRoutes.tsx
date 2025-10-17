import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import Home from "../pages/Home";
import PostPage from "../pages/Post";
import AuthorPosts from "../pages/AuthorPosts";
import LoginPage from "../pages/Login";
import AuthorDashboard from "../pages/AuthorDashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "post/:id", element: <PostPage /> },
      { path: "author/:id", element: <AuthorPosts /> },
      { path: "login", element: <LoginPage /> },
      { path: "dashboard", element: <AuthorDashboard /> },
    ],
  },
]);
