import { createBrowserRouter, RouterProvider } from 'react-router'
import RootLayout from './layouts/RootLayout'
import { PATHS } from './routes/paths'

// Page components are not built yet; each route renders only the layout.
const router = createBrowserRouter([
  {
    path: PATHS.home,
    element: <RootLayout />,
    children: Object.values(PATHS)
      .filter((path) => path !== PATHS.home)
      .map((path) => ({ path, element: null })),
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
