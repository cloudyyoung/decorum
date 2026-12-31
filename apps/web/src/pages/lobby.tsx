import { useContext, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom";
import clsx from 'clsx'

import P1 from "/src/assets/objects/DEC-Player-1.png"
import P2 from "/src/assets/objects/DEC-Player-2.png"
import P3 from "/src/assets/objects/DEC-Player-3.png"
import P4 from "/src/assets/objects/DEC-Player-4.png"

import { Heading, Subheading } from "../components/heading";
import { Button } from "../components/button";
import { useEffectOnce } from "react-use";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import GameContext from "../context/game_context";
import { DescriptionDetails, DescriptionList, DescriptionTerm } from "../components/description-list";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "../components/alert";
import { trpc, type PlayerId } from "../trpc";

const PLAYER_IMAGES = [P1, P2, P3, P4]

interface PlayerButtonProps {
  player: number
  isSelected: boolean
  setSelectedPlayer?: (player: number | undefined) => void
}

const PlayerButton = ({ player, isSelected, setSelectedPlayer }: PlayerButtonProps) => {
  const playerName = `Player ${player}`
  const playerImage = PLAYER_IMAGES[player - 1]

  const onClick = () => {
    if (isSelected) {
      setSelectedPlayer?.(undefined)
    } else {
      setSelectedPlayer?.(player)
    }
  }

  return (
    <div className="col-span-1 w-full">
      <button
        className={clsx(
          "w-full flex justify-center items-center p-2 rounded-lg shadow outline outline-2 transition-all",
          player === 1 && isSelected && "bg-player1", player === 1 && "outline-player1",
          player === 2 && isSelected && "bg-player2", player === 2 && "outline-player2",
          player === 3 && isSelected && "bg-player3", player === 3 && "outline-player3",
          player === 4 && isSelected && "bg-player4", player === 4 && "outline-player4",
        )}
        onClick={onClick}
      >
        <img src={playerImage} alt={playerName} className="h-10" />
      </button>
    </div>
  )
}

export const Lobby = () => {
  const location = useLocation();
  const navigate = useNavigate()
  const { gameId } = useParams();
  const [selectedPlayer, setSelectedPlayer] = useState<number | undefined>(undefined)
  const { game, setGame, setPlayer } = useContext(GameContext)

  const [errorMessage, setErrorMessage] = useState<string>("")
  const [isErrorAlertOpen, setIsErrorAlertOpen] = useState<boolean>(false)

  const showError = (error: unknown) => {
    setErrorMessage((error as Error).message)
    setIsErrorAlertOpen(true)
  }

  const { state } = location;

  useEffectOnce(() => {
    window.scrollTo(0, 0)

    if (state) {
      setGame(state)
    } else {
      const fetch = async () => {
        setGame(await trpc.games.get.query({ gameId: gameId! }))
      }
      fetch().catch(showError)
    }
  })

  const onCloseError = () => {
    setIsErrorAlertOpen(false)
    if (!game) navigate("/join", { replace: true, viewTransition: true })
  }

  const errorAlert = (
    <Alert open={isErrorAlertOpen} onClose={onCloseError}>
      <AlertTitle>Failed to join the game</AlertTitle>
      <AlertDescription>{errorMessage}</AlertDescription>
      <AlertActions>
        <Button onClick={onCloseError}>Okay</Button>
      </AlertActions>
    </Alert>
  )

  if (!game) {
    return errorAlert
  }

  const onEnterGame = async () => {
    const playerId = `p${selectedPlayer}` as PlayerId
    try {
      setPlayer(await trpc.games.getPlayer.query({ gameId: game.id, playerId }))
      navigate(`/games/${game.id}/setup`, { viewTransition: true })
    } catch (error) {
      showError(error)
    }
  }

  return (
    <>
      <section className="p-4 h-screen">
        <Heading>Game Information</Heading>
        <Subheading>Share Game ID to invite your friends</Subheading>

        <div className="mt-4">
          <DescriptionList>
            <DescriptionTerm>Game ID</DescriptionTerm>
            <DescriptionDetails>{game.id}</DescriptionDetails>

            <DescriptionTerm>Number of players</DescriptionTerm>
            <DescriptionDetails>{game.num_of_players}</DescriptionDetails>

            <DescriptionTerm>Game difficulty</DescriptionTerm>
            <DescriptionDetails>{game.total_difficulty_points}</DescriptionDetails>

            <DescriptionTerm>Game seed</DescriptionTerm>
            <DescriptionDetails>{game.seed}</DescriptionDetails>
          </DescriptionList>
        </div>
      </section>

      <div className="sticky bottom-0 left-0 right-0 p-4 bg-white">
        <div className="">
          <Subheading>Select your player</Subheading>
          <div className="flex gap-x-2 mt-2">
            {
              Array.from({ length: game.num_of_players }).map((_, index) => (
                <PlayerButton key={index} player={index + 1} isSelected={selectedPlayer === index + 1} setSelectedPlayer={setSelectedPlayer} />
              ))
            }
          </div>
        </div>

        <div className="flex gap-2 justify-between max-w-screen-sm mx-auto mt-4">
          <Button plain href="/">Leave</Button>
          <Button disabled={!selectedPlayer} onClick={onEnterGame}>
            Enter Game
            <ArrowRightIcon />
          </Button>
        </div>
      </div>

      {errorAlert}
    </>
  )
}

export default Lobby