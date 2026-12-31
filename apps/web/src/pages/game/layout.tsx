import { useContext } from "react"
import Tab, { TabOption } from "./tab"
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router-dom"
import GameContext from "../../context/game_context"

export const GameLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { game, player } = useContext(GameContext)
  const { gameId } = useParams()

  if (!player || !game) {
    return <Navigate to={`/games/${gameId}/lobby`} replace />
  }

  const tab: TabOption = location.pathname.endsWith("/conditions") ? "conditions" : "setup"
  const setTab = (tab: TabOption) =>
    navigate(`/games/${gameId}/${tab}`, { replace: true, viewTransition: true })

  return (
    <>
      <section className="">
        <div className="game-tabs flex justify-center sticky top-0">
          <Tab tab={tab} setTab={setTab} />
        </div>

        <Outlet />
      </section>
    </>
  )
}

export default GameLayout
