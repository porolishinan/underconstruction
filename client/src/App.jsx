import { useEffect, useState, useRef} from "react";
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
    const [passage, setPassage] = useState("");
    const [typedText, setTypedText] = useState("");
    const [raceStartTime, setRaceStartTime] = useState(null);
    const [totalAttempts, setTotalAttempts] = useState(0);
    const [incorrectAttempts, setIncorrectAttempts] = useState(0);
    const [hasFinished, setHasFinished] = useState(false);
    const [finishTime, setFinishTime] = useState(null);
    const [raceEndTime, setRaceEndTime] = useState(null);
    const [hasEnteredNickname, setHasEnteredNickname] = useState(false);
    const [showRoomSettings, setShowRoomSettings] = useState(false);
    const [maxPlayers, setMaxPlayers] = useState(4);
    const [wordCount, setWordCount] = useState(50);
    const [typingMode, setTypingMode] = useState("random");
    const [activeTypingMode, setActiveTypingMode] = useState("random");
    const [snippetLanguage, setSnippetLanguage] = useState(null);
    const [copied, setCopied] = useState(false);
    const [typingSoundEnabled, setTypingSoundEnabled] = useState(true);

    const typingInputRef = useRef(null);
    const lastProgressUpdateRef = useRef(0);
    const audioContextRef = useRef(null);

    async function copyRoomCode() {
        try {
            await navigator.clipboard.writeText(roomCode);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 1500);

        } catch (error) {
            alert("Unable to copy room code. Please copy it manually.");
        }
    }

   function createRoom() {
    const name = username.trim();

    if (!name) {
        alert("Please enter a nickname!");
        return;
    }

    socket.emit("create-room", {
        username: name,
        maxPlayers: maxPlayers,
        wordCount: wordCount,
        typingMode: typingMode
    }, (response) => {

        if (response.success) {
            setRoomCode(response.roomCode);
            console.log("Room created:", response.roomCode);
            setPlayers(response.players);
            setHostId(response.hostId);
            setShowRoomSettings(false);
        } else {
            alert(response.message || "Could not create room.");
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

  function finishRace(completedText) {

        if (hasFinished) {
            return;
        }

        setHasFinished(true);
        setRaceEndTime(Date.now());

        socket.emit("player-finished", {
            typedText: completedText
        }, (response) => {

            if (response.success) {
                setFinishTime(response.finishTime);

                console.log(
                    "Official finish time:",
                    response.finishTime / 1000,
                    "seconds"
                );
            } else {
                setHasFinished(false);
                alert(response.message);
            }

        });
    }

    function playTypingSound() {
        if (!typingSoundEnabled) return;

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContextRef.current) {
            audioContextRef.current = new AudioContextClass();
        }

        const context = audioContextRef.current;

        if (context.state === "suspended") {
            context.resume();
        }

        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "triangle";

        oscillator.frequency.setValueAtTime(1100, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            450,
            context.currentTime + 0.025
        );

        gain.gain.setValueAtTime(0.035, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            context.currentTime + 0.03
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start();
        oscillator.stop(context.currentTime + 0.03);
    }

  const progress = passage.length > 0
  ? Math.floor((typedText.length / passage.length) * 100)
  : 0;

  const correctCharacters = typedText.split("").filter(
    (char, index) => char === passage[index]
  ).length;

  const elapsedMinutes = raceStartTime
    ? ((raceEndTime ?? Date.now()) - raceStartTime) / 60000
    : 0;

  const wpm = elapsedMinutes > 0
    ? Math.round((correctCharacters / 5) / elapsedMinutes)
    : 0;

  const accuracy = totalAttempts > 0
    ? Math.round(
        ((totalAttempts - incorrectAttempts) / totalAttempts) * 100
      )
    : 0;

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
        function onCountdownCancelled(data) {
            setCountdown(null);

            if (data?.message) {
                alert(data.message);
            }
        }
        function onRaceStarted(data) {
            setCountdown(null);
            setIsRacing(true);
            setPassage(data.passage);
            setActiveTypingMode(data.typingMode);
            setSnippetLanguage(data.snippetLanguage);

            setRaceStartTime(null);
            setTypedText("");
            setTotalAttempts(0);
            setIncorrectAttempts(0);
            setHasFinished(false);
            setFinishTime(null);
            setRaceEndTime(null);
            

            console.log("Race started at:", data.startTime);
        }
        function onHostChanged(newHostId) {
            setHostId(newHostId);
            console.log("New host:", newHostId);
        }

        function onPlayerStatsUpdated(updatedPlayers) {
            setPlayers(updatedPlayers);
        }

        function onPlayerFinished(updatedPlayers) {
            setPlayers(updatedPlayers);
        }

        function onReturnedToLobby(data) {
            setPlayers(data.players);
            setHostId(data.hostId);

            setIsRacing(false);
            setCountdown(null);

            setPassage("");
            setTypedText("");

            setRaceStartTime(null);
            setRaceEndTime(null);
            setTotalAttempts(0);
            setIncorrectAttempts(0);

            setHasFinished(false);
            setFinishTime(null);

            setSnippetLanguage(null);
        }
        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.on("countdown", onCountdown);
        socket.on("countdown-cancelled", onCountdownCancelled);
        socket.on("race-started", onRaceStarted);
        socket.on("player-joined", onPlayerJoined);
        socket.on("player-left", onPlayerLeft);
        socket.on("player-list-updated", onPlayerListUpdated);
        socket.on("player-stats-updated", onPlayerStatsUpdated);
        socket.on("host-changed", onHostChanged);
        socket.on("player-finished", onPlayerFinished);
        socket.on("returned-to-lobby", onReturnedToLobby);
        socket.connect();
        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.off("countdown", onCountdown);
            socket.off("countdown-cancelled", onCountdownCancelled);
            socket.off("race-started", onRaceStarted);
            socket.off("player-joined", onPlayerJoined);
            socket.off("player-left", onPlayerLeft);
            socket.off("player-list-updated", onPlayerListUpdated);
            socket.off("player-stats-updated", onPlayerStatsUpdated);
            socket.off("host-changed", onHostChanged);
            socket.off("player-finished", onPlayerFinished);
            socket.off("returned-to-lobby", onReturnedToLobby);
            socket.disconnect();
        };

    }, []);

    function handleTyping(e) {
        const value = e.target.value;

        if (raceStartTime === null && value.length > 0) {
            setRaceStartTime(Date.now());
        }

        let commonLength = 0;

        while (
            commonLength < typedText.length &&
            commonLength < value.length &&
            typedText[commonLength] === value[commonLength]
        ) {
            commonLength++;
        }

        const newlyTyped = value.slice(commonLength);

        if (newlyTyped.length > 0) {
            let newMistakes = 0;

            for (let i = 0; i < newlyTyped.length; i++) {
                const passageIndex = commonLength + i;

                if (newlyTyped[i] !== passage[passageIndex]) {
                    newMistakes++;
                }
            }

            setTotalAttempts(prev => prev + newlyTyped.length);

            if (newMistakes > 0) {
                setIncorrectAttempts(prev => prev + newMistakes);
            }
        }

        setTypedText(value);
        if (value.length === passage.length) {
            finishRace(value);
        }
    }

    function handleTypingKeyDown(e) {

        // Play typing sound for actual typing keys
        if (
            (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) ||
            ["Backspace", "Enter", "Tab"].includes(e.key)
        ) {
            playTypingSound();
        }

        if (activeTypingMode !== "code" || e.key !== "Tab") {
            return;
        }

        e.preventDefault();

        const input = e.currentTarget;
        const start = input.selectionStart;
        const end = input.selectionEnd;

        const newValue =
            typedText.slice(0, start) +
            "    " +
            typedText.slice(end);

        if (newValue.length > passage.length) {
            return;
        }

        handleTyping({ target: { value: newValue } });

        const newPosition = start + 4;

        requestAnimationFrame(() => {
            input.selectionStart = newPosition;
            input.selectionEnd = newPosition;
        });
    }

    
    useEffect(() => {
        if (isRacing && passage) {
            typingInputRef.current?.focus();
        }
    }, [isRacing, passage]);

    useEffect(() => {

        if (!isRacing || !passage || typedText.length === 0) {
            return;
        }

        const now = Date.now();

        // Allow at most one update every 200 milliseconds
        if (now - lastProgressUpdateRef.current < 200) {
            return;
        }

        lastProgressUpdateRef.current = now;

        socket.emit("progress-update", {
            progress: progress,
            wpm: wpm,
            accuracy: accuracy,
            position: typedText.length
        });

    }, [isRacing, passage, typedText, progress, wpm, accuracy]);

    const allPlayersFinished =
        players.length > 0 && players.every((player) => player.finished);

    const leaderboard = [...players].sort((a, b) => {
        if (a.finished && b.finished) {
            return a.finishTime - b.finishTime;
        }

        if (a.finished) return -1;
        if (b.finished) return 1;

        return (b.progress ?? 0) - (a.progress ?? 0);
    });

    const canStartRace =
    players.length >= 2 &&
    players.every((player) => player.ready);

    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center">

        <div className="flex items-center gap-3">

            <svg
                width="42"
                height="42"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-blue-400"
            >
                <rect
                    x="2.5"
                    y="8"
                    width="35"
                    height="24"
                    rx="5"
                    stroke="currentColor"
                    strokeWidth="2"
                />

                {/* Top row */}
                <path
                    d="M8 14H10 M14 14H16 M20 14H22 M26 14H28 M32 14H34"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                {/* Middle row */}
                <path
                    d="M8 20H10 M14 20H16 M20 20H22 M26 20H28 M32 20H34"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />

                {/* Bottom row and spacebar */}
                <path
                    d="M9 26H11 M15 26H17 M23 26H31"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>

            <h1
                className="text-5xl font-bold tracking-wide text-blue-400"
                style={{ fontFamily: "'Chakra Petch', sans-serif" }}
            >
                KeyRoyale
            </h1>

        </div>

            {!hasEnteredNickname ? (
            <>
                <input
                    type="text"
                    placeholder="Enter your nickname"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={16}
                    className="mt-6 rounded-lg bg-gray-800 px-4 py-3 text-white outline-none"
                />

                <button
                    onClick={() => {
                        if (username.trim()) {
                            setUsername(username.trim());
                            setHasEnteredNickname(true);
                        }
                    }}
                    disabled={!username.trim()}
                    className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                    Continue
                </button>
            </>
       ) : !roomCode ? (

            <div className="mt-12 grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">

                {/* LEFT PANEL - JOIN / CREATE ROOM */}
                <div className="rounded-2xl bg-gray-800 p-8">

                    <h2 className="mb-6 text-2xl font-bold">
                        Join a Room
                    </h2>

                    <input
                        type="text"
                        placeholder="Enter 6-character room code"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        maxLength={6}
                        className="w-full rounded-lg bg-gray-700 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-green-500"
                    />

                    <button
                        onClick={joinRoom}
                        className="mt-4 w-full rounded-lg bg-green-600 p-3 font-semibold hover:bg-green-700"
                    >
                        Join Room
                    </button>

                    <div className="my-8 border-t border-gray-700"></div>

                    <h2 className="mb-3 text-2xl font-bold">
                        Create a Room
                    </h2>

                    <p className="mb-5 text-sm text-gray-400">
                        Configure your race settings and create a room for others to join.
                    </p>

                    <button
                        onClick={createRoom}
                        className="w-full rounded-lg bg-blue-600 p-3 font-semibold hover:bg-blue-700"
                    >
                        Create Room
                    </button>

                </div>


                {/* RIGHT PANEL - ROOM SETTINGS */}
                <div className="rounded-2xl bg-gray-800 p-8">

                    <h2 className="mb-6 text-2xl font-bold">
                        Room Settings
                    </h2>

                    <label className="mb-2 block text-gray-300">
                        Maximum Players
                    </label>

                    <select
                        value={maxPlayers}
                        onChange={(e) => setMaxPlayers(Number(e.target.value))}
                        className="mb-6 w-full rounded-lg bg-gray-700 p-3 text-white"
                    >
                        <option value={2}>2 Players</option>
                        <option value={4}>4 Players</option>
                        <option value={6}>6 Players</option>
                        <option value={8}>8 Players</option>
                    </select>


                    <label className="mb-2 block text-gray-300">
                        Typing Mode
                    </label>

                    <select
                        value={typingMode}
                        onChange={(e) => setTypingMode(e.target.value)}
                        className="mb-6 w-full rounded-lg bg-gray-700 p-3 text-white"
                    >
                        <option value="random">Random Words</option>
                        <option value="code">Code Mode</option>
                    </select>


                    {typingMode === "random" && (
                        <>
                            <label className="mb-2 block text-gray-300">
                                Number of Words
                            </label>

                            <select
                                value={wordCount}
                                onChange={(e) => setWordCount(Number(e.target.value))}
                                className="w-full rounded-lg bg-gray-700 p-3 text-white"
                            >
                                <option value={20}>20 Words</option>
                                <option value={50}>50 Words</option>
                                <option value={100}>100 Words</option>
                            </select>
                        </>
                    )}

                    {typingMode === "code" && (
                        <p className="text-sm text-gray-400">
                            A random programming snippet will be selected for your race.
                        </p>
                    )}

                </div>

            </div>

        ) : null}
        {/* COUNTDOWN */}
        {countdown !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/90 backdrop-blur-sm">

                <div className="text-center">

                    <p className="mb-6 text-xl font-semibold tracking-widest text-blue-400">
                        GET READY
                    </p>

                    <h1
                        key={countdown}
                        className="animate-pulse text-9xl font-bold text-white"
                        style={{ fontFamily: "'Chakra Petch', sans-serif" }}
                    >
                        {countdown}
                    </h1>

                    <p className="mt-6 text-lg text-gray-400">
                        Race begins in...
                    </p>

                </div>

            </div>
        )}


        {/* RACE SCREEN */}
        {isRacing && passage && (
            <div className="mt-10 grid w-full max-w-7xl grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                {/* RACE HEADER */}
                <div className="col-span-full flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-700 bg-gray-900 p-4">

                    <div>
                        <p className="text-xs text-gray-400">ROOM</p>
                        <p className="font-bold tracking-widest text-blue-400">
                            {roomCode}
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-xs text-gray-400">TYPING MODE</p>
                        <p className="font-semibold text-white">
                            {activeTypingMode === "code"
                                ? `Code Mode${snippetLanguage ? ` · ${snippetLanguage}` : ""}`
                                : "Random Words"}
                        </p>
                    </div>
                    <button
                        onClick={() => setTypingSoundEnabled(prev => !prev)}
                        className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-semibold hover:bg-gray-600"
                    >
                        {typingSoundEnabled ? "🔊 Sound On" : "🔇 Sound Off"}
                    </button>
                    <button
                        onClick={copyRoomCode}
                        className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-semibold hover:bg-gray-600"
                    >
                        {copied ? "Copied!" : "Copy Room Code"}
                    </button>

                </div>
                {/* LEFT SIDE */}
                <div className="min-w-0 space-y-5">

                    {/* TYPING AREA */}
                    <div className="min-h-[260px] max-h-[520px] overflow-y-auto rounded-2xl border border-gray-700 bg-gray-900 p-8">

                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-blue-400">
                                {activeTypingMode === "code"
                                    ? "Type this code:"
                                    : "Type this passage:"}
                            </h2>

                            {activeTypingMode === "code" && snippetLanguage && (
                                <span className="rounded-lg bg-gray-800 px-3 py-1 text-sm text-gray-400">
                                    {snippetLanguage}
                                </span>
                            )}
                        </div>

                        <p
                            className={`whitespace-pre-wrap break-words cursor-text select-none ${
                                activeTypingMode === "code"
                                    ? "font-mono text-[15px] leading-7 text-left"
                                    : "text-xl leading-9 tracking-wide"
                            }`}
                            onClick={() => typingInputRef.current?.focus()}
                            onCopy={(e) => e.preventDefault()}
                            onContextMenu={(e) => e.preventDefault()}
                        >
                            {passage.split("").map((char, index) => {
                                const isTyped = index < typedText.length;
                                const isCorrect = typedText[index] === char;

                                const displayedChar = !isTyped
                                    ? char
                                    : isCorrect
                                        ? char
                                        : typedText[index] === " "
                                            ? "·"
                                            : typedText[index];

                                let charColor = "text-gray-400";

                                if (isTyped) {
                                    charColor = isCorrect
                                        ? "text-green-500"
                                        : "text-red-500";
                                }

                                return (
                                    <span
                                        key={index}
                                        className={`relative ${
                                            index === typedText.length && !hasFinished
                                                ? "before:content-[''] before:absolute before:left-0 before:top-0 before:h-[1.2em] before:w-[2px] before:bg-current before:animate-pulse"
                                                : ""
                                        }`}
                                    >

                                        {/* Other players' ghost cursors */}
                                        {players
                                            .filter(player =>
                                                player.id !== socket.id &&
                                                player.position === index &&
                                                player.position > 0 &&
                                                !player.finished
                                            )
                                            .map((player, cursorIndex) => (
                                                <span
                                                    key={player.id}
                                                    className="pointer-events-none absolute top-0 z-10 h-[1.2em] w-[2px]"
                                                    style={{
                                                        left: `${cursorIndex * 4}px`,
                                                        backgroundColor: player.color
                                                    }}
                                                />
                                            ))}

                                        {/* Actual typed character */}
                                        <span className={charColor}>
                                            {displayedChar}
                                        </span>

                                    </span>
                                );
                            })}
                        </p>

                        {/* INVISIBLE TYPING INPUT */}
                        <textarea
                            ref={typingInputRef}
                            value={typedText}
                            onChange={handleTyping}
                            onKeyDown={handleTypingKeyDown}
                            onPaste={(e) => e.preventDefault()}
                            disabled={hasFinished}
                            maxLength={passage.length}
                            spellCheck={false}
                            autoCorrect="off"
                            autoCapitalize="off"
                            aria-label="Typing input"
                            style={{
                                position: "fixed",
                                left: 0,
                                top: 0,
                                width: "1px",
                                height: "1px",
                                opacity: 0,
                                padding: 0,
                                border: 0,
                                overflow: "hidden",
                                pointerEvents: "none"
                            }}
                        />

                    </div>


                    {/* PROGRESS BAR */}
                    <div className="rounded-2xl border border-gray-700 bg-gray-900 p-5">

                        <div className="mb-3 flex justify-between">
                            <span className="text-gray-400">Progress</span>
                            <span className="font-semibold text-green-400">
                                {progress}%
                            </span>
                        </div>

                        <div className="h-3 w-full rounded-full bg-gray-700">
                            <div
                                className="h-3 rounded-full bg-green-500 transition-all duration-150"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                    </div>


                    {/* PERSONAL STATISTICS */}
                    <div className="grid grid-cols-3 gap-3">

                        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-center">
                            <p className="text-sm text-gray-400">WPM</p>
                            <p className="mt-1 text-3xl font-bold text-blue-400">
                                {wpm}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-center">
                            <p className="text-sm text-gray-400">Accuracy</p>
                            <p className="mt-1 text-3xl font-bold text-yellow-400">
                                {accuracy}%
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-700 bg-gray-900 p-4 text-center">
                            <p className="text-sm text-gray-400">Progress</p>
                            <p className="mt-1 text-3xl font-bold text-green-400">
                                {progress}%
                            </p>
                        </div>

                    </div>


                    {/* COMPLETION RESULT */}
                    {hasFinished && finishTime !== null && (
                        <div className="rounded-2xl border border-green-500/30 bg-gray-900 p-6 text-center">

                            <h2 className="text-3xl font-bold text-green-400">
                                Race Completed!
                            </h2>

                            <p className="mt-5 text-gray-400">
                                Official Finish Time
                            </p>

                            <p className="mt-2 text-4xl font-bold">
                                {(finishTime / 1000).toFixed(2)}s
                            </p>

                        </div>
                    )}

                </div>


                {/* RIGHT SIDE - LIVE PLAYERS / FINAL LEADERBOARD */}
                <div className="rounded-2xl border border-gray-700 bg-gray-900 p-5">

                    {allPlayersFinished ? (
                        <>
                            <div className="mb-5">
                                <h2 className="text-xl font-bold text-green-400">
                                    Final Leaderboard
                                </h2>

                                <p className="mt-1 text-sm text-gray-400">
                                    Everyone has finished!
                                </p>
                            </div>

                            {leaderboard.map((player, index) => (
                                <div
                                    key={player.id}
                                    className={`mb-3 rounded-xl border p-4 ${
                                        index === 0
                                            ? "border-yellow-500/50 bg-yellow-500/10"
                                            : "border-gray-700 bg-gray-800"
                                    }`}
                                >
                                    <div className="flex items-center justify-between">

                                        <div className="flex items-center gap-3">

                                            <div className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${
                                                index === 0
                                                    ? "bg-yellow-500 text-gray-950"
                                                    : "bg-gray-700 text-white"
                                            }`}>
                                                {index + 1}
                                            </div>

                                            <div>
                                                <p className="font-semibold">
                                                    {player.name}
                                                    {player.id === socket.id ? " (You)" : ""}
                                                </p>

                                                {index === 0 && (
                                                    <p className="text-xs text-yellow-400">
                                                        Winner
                                                    </p>
                                                )}
                                            </div>

                                        </div>

                                        <p className="text-lg font-bold text-green-400">
                                            {(player.finishTime / 1000).toFixed(2)}s
                                        </p>

                                    </div>

                                    <div className="mt-3 flex justify-between text-sm text-gray-400">
                                        <span>{player.wpm ?? 0} WPM</span>
                                        <span>{player.accuracy ?? 0}% accuracy</span>
                                    </div>

                                </div>
                            ))}
                            {hostId === socket.id && (
                                <button
                                    onClick={() => {
                                        socket.emit("return-to-lobby", (response) => {
                                            if (!response?.success) {
                                                alert(response?.message || "Could not return to lobby.");
                                            }
                                        });
                                    }}
                                    className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700"
                                >
                                    Back to Lobby
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            <div className="mb-5">
                                <h2 className="text-xl font-bold">
                                    Players
                                </h2>

                                <p className="mt-1 text-sm text-gray-400">
                                    Live race statistics
                                </p>
                            </div>

                            {players.map((player) => (
                                <div
                                    key={player.id}
                                    className="mb-4 rounded-xl border p-4"
                                    style={{
                                        borderColor: player.color,
                                        backgroundColor: `${player.color}15`
                                    }}
                                >

                                    <div className="flex items-center gap-3">

                                        <div
                                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-2xl"
                                            style={{
                                                color: player.color,
                                                borderColor: player.color,
                                                backgroundColor: `${player.color}20`
                                            }}
                                        >
                                            {player.animal}
                                        </div>

                                        <div>
                                            <p className="font-semibold">
                                                {player.name}
                                            </p>

                                            {player.id === socket.id && (
                                                <span className="text-xs text-blue-400">
                                                    You
                                                </span>
                                            )}

                                            {hostId === player.id && (
                                                <p className="text-xs text-blue-400">
                                                    Host
                                                </p>
                                            )}
                                        </div>

                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-2">

                                        <div>
                                            <p className="text-xs text-gray-400">WPM</p>
                                            <p className="font-bold text-blue-400">
                                                {player.wpm ?? 0}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400">Accuracy</p>
                                            <p className="font-bold text-yellow-400">
                                                {player.accuracy ?? 0}%
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-3">

                                        <div className="mb-2 flex justify-between text-xs text-gray-400">
                                            <span>Progress</span>
                                            <span>{player.progress ?? 0}%</span>
                                        </div>

                                        <div className="h-2 w-full rounded-full bg-gray-700">
                                            <div
                                                className="h-2 rounded-full bg-green-500 transition-all duration-150"
                                                style={{
                                                    width: `${player.progress ?? 0}%`
                                                }}
                                            />
                                        </div>

                                    </div>

                                    {player.finished && (
                                        <p className="mt-3 text-sm font-semibold text-green-400">
                                            Finished in {(player.finishTime / 1000).toFixed(2)}s
                                        </p>
                                    )}

                                </div>
                            ))}
                        </>
                    )}

                </div>

            </div>
        )}


        {/* WAITING LOBBY */}
        {roomCode && !isRacing && countdown === null && (
            <div className="mt-10 w-full max-w-lg rounded-2xl border border-gray-700 bg-gray-900 p-7 shadow-xl">

                <div className="mb-5 text-center">

                    <p className="text-sm text-gray-400">
                        Room Code
                    </p>

                    <p className="mt-1 text-3xl font-bold tracking-widest text-blue-400">
                        {roomCode}
                    </p>

                    <button
                        onClick={copyRoomCode}
                        className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-700"
                    >
                        {copied ? "Copied!" : "Copy Room Code"}
                    </button>

                </div>


                <h2 className="mb-4 text-xl font-bold">
                    Players in Room
                </h2>


                {players.map((player) => (
                    <div
                        key={player.id}
                        className="mb-3 rounded-xl border p-4"
                        style={{
                            borderColor: player.color,
                            backgroundColor: `${player.color}15`
                        }}
                    >

                        <div className="flex items-center justify-between">

                            <div className="flex items-center gap-3">

                                <div
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-2xl"
                                    style={{
                                        color: player.color,
                                        borderColor: player.color,
                                        backgroundColor: `${player.color}20`
                                    }}
                                >
                                    {player.animal}
                                </div>

                                <div>
                                    <p className="font-semibold">
                                        {player.name}
                                    </p>

                                    {hostId === player.id && (
                                        <p className="text-xs text-blue-400">
                                            Host
                                        </p>
                                    )}
                                </div>

                            </div>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    player.ready
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-gray-700 text-gray-400"
                                }`}
                            >
                                {player.ready ? "Ready" : "Not Ready"}
                            </span>

                        </div>

                    </div>
                ))}


                <button
                    onClick={toggleReady}
                    className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700"
                >
                    {currentPlayer?.ready ? "Not Ready" : "Ready"}
                </button>


                {hostId === socket.id && (
                    <button
                        onClick={startRace}
                        disabled={!canStartRace}
                        className={`mt-3 w-full rounded-lg px-5 py-3 font-semibold transition ${
                            canStartRace
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-gray-700 text-gray-400 cursor-not-allowed"
                        }`}
                    >
                        {players.length < 2
                            ? "Waiting for Players"
                            : !players.every((player) => player.ready)
                                ? "Start Race"
                                : "Start Race"}
                    </button>
                )}
            </div>
        )}
        
            
        </div>
    );
}

export default App;