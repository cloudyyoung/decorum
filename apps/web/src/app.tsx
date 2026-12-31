import {
  createBrowserRouter,
  Navigate,
  RouterProvider
} from "react-router-dom";

import Home from "./pages/home";
import Create from "./pages/create";
import Join from "./pages/join";
import Lobby from "./pages/lobby";
import HouseSetup from "./pages/game/house_setup";
import Conditions from "./pages/game/conditions";
import GameLayout from "./pages/game/layout";
import { GameContextProvider } from "./context/game_context";
import { setTransitionDirection } from "./page_transition";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/create", element: <Create /> },
  { path: "/join", element: <Join /> },
  { path: "/games/:gameId/lobby", element: <Lobby /> },
  {
    path: "/games/:gameId",
    element: <GameLayout />,
    children: [
      { path: "", index: true, element: <Navigate to="/join" replace /> },
      { path: "setup", element: <HouseSetup /> },
      { path: "conditions", element: <Conditions /> }
    ]
  },
]);

let previousPathname = router.state.location.pathname;
router.subscribe(({ location }) => {
  if (location.pathname !== previousPathname) {
    setTransitionDirection(previousPathname, location.pathname);
    previousPathname = location.pathname;
  }
});

export const App = () => {
  const setVh = () => {
    document.documentElement.style.setProperty('--vh', `${window.innerHeight}px`);
  };
  window.addEventListener('resize', setVh);
  setVh();

  return (
    <>
      <div className="max-w-screen-sm mx-auto relative">
        <GameContextProvider>
          <RouterProvider router={router} />
        </GameContextProvider>
      </div>
    </>
  )
}

export default App
