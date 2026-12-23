import { useEffect, useState } from "react";
import { socket } from "./socket";


function App() {
    const [isConnected, setIsConnected] = useState(false);
    const [roomCode, setRoomCode] = useState("");
    const [joinCode, setJoinCode] = useState("");
    const [username, setUsername] = useState("");
    const [players, setPlayers] = useState([]);
    const [countdown, setCountdown] = useState(null);
    const [isRacing, setIsRacing] = useState(false);
    const [hostId, setHostId] = useState("");

   function createRoom() {
      const name = username.trim();

      if (!name) {
          alert("Please enter a nickname!");
          return;
      }

      socket.emit("create-room", { username: name }, (response) => {
          if (response.success) {
              setRoomCode(response.roomCode);
              console.log("Room created:", response.roomCode);
              setPlayers(response.players);
              setHostId(response.hostId);
          }
      });
  }

  function joinRoom() {
      const name = username.trim();

      if (!name) {
          alert("Please enter a nickname!");
          return;
      }

      if (!joinCode.trim()) {
          alert("Please enter a room code!");
          return;
      }

      socket.emit("join-room", {
          roomCode: joinCode,
          username: name
      }, (response) => {

          if (response.success) {
              setRoomCode(response.roomCode);
              console.log("Joined room:", response.roomCode);
              setPlayers(response.players);
              setHostId(response.hostId);
          } else {
              alert(response.message);
          }

      });
  }

  function toggleReady() {
      const currentPlayer = players.find(
          (player) => player.id === socket.id
      );

      if (!currentPlayer) {
          return;
      }

      const newReadyStatus = !currentPlayer.ready;

      socket.emit("set-ready", newReadyStatus, (response) => {
          if (!response.success) {
              alert("Could not update ready status!");
          }
      });
  }
  function startRace() {
      socket.emit("start-race", (response) => {

          if (!response.success) {
              alert(response.message);
              return;
          }

          console.log(response.message);

      });
  }
  const currentPlayer = players.find(
      (player) => player.id === socket.id
  );

    useEffect(() => {

        function onConnect() {
            setIsConnected(true);
            console.log("Connected to backend:", socket.id);
        }

        function onDisconnect() {
            setIsConnected(false);
            console.log("Disconnected from backend");
        }
        function onPlayerJoined(updatedPlayers) {
            setPlayers(updatedPlayers);
        }
        function onPlayerLeft(updatedPlayers) {
            setPlayers(updatedPlayers);
        }
        function onPlayerListUpdated(updatedPlayers) {
            setPlayers(updatedPlayers);
        }
        function onCountdown(count) {
            setCountdown(count);
        }
        function onRaceStarted(data) {
            setCountdown(null);
            setIsRacing(true);

            console.log("Race started at:", data.startTime);
        }
        function onHostChanged(newHostId) {
            setHostId(newHostId);
            console.log("New host:", newHostId);
        }

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.on("countdown", onCountdown);
        socket.on("race-started", onRaceStarted);
        socket.on("player-joined", onPlayerJoined);
        socket.on("player-left", onPlayerLeft);
        socket.on("player-list-updated", onPlayerListUpdated);
        socket.on("host-changed", onHostChanged);
        socket.connect();
        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("countdown", onCountdown);
            socket.off("race-started", onRaceStarted);
            socket.off("player-joined", onPlayerJoined);
            socket.off("player-left", onPlayerLeft);
            socket.off("player-list-updated", onPlayerListUpdated);
            socket.off("host-changed", onHostChanged);
            socket.disconnect();
        };

    }, []);

    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center">
            <h1 className="text-4xl font-bold text-blue-400">
                Typing Arena
            </h1>
            <input
              type="text"
              placeholder="Enter your nickname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={16}
              className="mt-6 rounded-lg bg-gray-800 px-4 py-3 text-white outline-none"
            />
        <button
            onClick={createRoom}
            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
        >
            Create Room
        </button>
        <input
            type="text"
            placeholder="Enter 6-character room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
            className="mt-6 rounded-lg bg-gray-800 px-4 py-3 text-white outline-none"
        />
        <button
            onClick={joinRoom}
            className="rounded-lg bg-green-600 px-6 py-3 font-semibold hover:bg-green-700"
        >
            Join Room
        </button>
        {roomCode && (
          <div className="mt-6 text-center">
              <p className="text-gray-400">Your room code:</p>

              <h2 className="mt-2 text-3xl font-bold tracking-widest text-green-400">
                  {roomCode}
              </h2>
          </div>
        )}
        {countdown !== null && (
            <div className="mt-8 text-center">
                <p className="text-gray-400 text-lg">
                    Race starting in...
                </p>

                <h1 className="mt-3 text-7xl font-bold text-yellow-400">
                    {countdown}
                </h1>
            </div>
        )}
        {isRacing && (
            <div className="mt-8 text-center">
                <h2 className="text-3xl font-bold text-green-400">
                    Race Started!
                </h2>

                <p className="mt-2 text-gray-400">
                    Get ready to type!
                </p>
            </div>
        )}
        {roomCode && (
            <div className="mt-8 w-80 rounded-xl bg-gray-800 p-5">
                <h2 className="mb-4 text-xl font-bold">
                    Players in Room
                </h2>

                {players.map((player) => (
                    <div key={player.id} className="mb-3 flex justify-between">
                        <span>{player.name}</span>

                        <span className="text-green-400">
                            {player.ready ? "Ready" : "Not Ready"}
                        </span>
                    </div>
                ))}
                <button
                    onClick={toggleReady}
                    className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700"
                >
                    {currentPlayer?.ready ? "Not Ready" : "Ready"}
                </button>
                {hostId === socket.id && countdown === null && !isRacing && (
                    <button
                        onClick={startRace}
                        className="mt-3 w-full rounded-lg bg-green-600 px-5 py-3 font-semibold hover:bg-green-700"
                    >
                        Start Race
                    </button>
                )}
            </div>
        )}
            <p className="mt-6 text-lg">
                Backend Status:{" "}
                <span className={isConnected ? "text-green-400" : "text-red-400"}>
                    {isConnected ? "Connected" : "Disconnected"}
                </span>
            </p>

            <p className="mt-2 text-gray-400">
                {isConnected ? "Ready to race!" : "Connecting to server..."}
            </p>
        </div>
    );
}

export default App;