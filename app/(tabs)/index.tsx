import React, { useEffect, useRef, useState } from "react";

type Obstacle = { lane: number; top: number; id: number };
type CoinType = { lane: number; top: number; id: number };
type ParticleType = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

const LANE_CENTERS = [70, 190, 310];
const ROAD_W = 380;
const GAME_H = 600;
const CAR_W = 52;
const CAR_H = 88;
const OBS_W = 52;
const OBS_H = 82;
const COIN_SIZE = 26;
const STEP = 24;
const BASE_INTERVAL = 58;
const MIN_INTERVAL = 26;
const MAX_LIVES = 3;
const MIN_GAP = 200;

// ---------- Components ----------
const PlayerCar = ({ lane, invincible }: { lane: number; invincible: boolean }) => {
  const x = LANE_CENTERS[lane] - CAR_W / 2;
  return (
    <div style={{ position: "absolute", left: x, bottom: 80, width: CAR_W, height: CAR_H }}>
      <div style={{ background: "#00e5ff", width: "100%", height: "100%", borderRadius: 10 }} />
    </div>
  );
};

const EnemyCar = ({ lane, top }: { lane: number; top: number }) => {
  const x = LANE_CENTERS[lane] - OBS_W / 2;
  return (
    <div style={{ position: "absolute", left: x, top, width: OBS_W, height: OBS_H }}>
      <div style={{ background: "red", width: "100%", height: "100%", borderRadius: 10 }} />
    </div>
  );
};

const Coin = ({ lane, top }: { lane: number; top: number }) => {
  const x = LANE_CENTERS[lane] - COIN_SIZE / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width: COIN_SIZE,
        height: COIN_SIZE,
        borderRadius: "50%",
        background: "gold",
      }}
    />
  );
};

// ---------- Main App ----------
export default function App() {
  const [phase, setPhase] = useState<"start" | "playing" | "over">("start");
  const [carLane, setCarLane] = useState<number>(1);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [coins, setCoins] = useState<CoinType[]>([]);
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(MAX_LIVES);

  const carLaneRef = useRef<number>(1);
  const scoreRef = useRef<number>(0);

  useEffect(() => {
    carLaneRef.current = carLane;
  }, [carLane]);

  useEffect(() => {
    if (phase !== "playing") return;

    const interval = setInterval(() => {
      scoreRef.current += 1;
      setScore(scoreRef.current);

      // move obstacles
      setObstacles((prev) =>
        prev.map((o) => ({ ...o, top: o.top + STEP })).filter((o) => o.top < GAME_H)
      );

      // spawn
      if (Math.random() < 0.02) {
        setObstacles((prev) => [
          ...prev,
          { lane: Math.floor(Math.random() * 3), top: -OBS_H, id: Date.now() },
        ]);
      }

      // coins
      if (Math.random() < 0.01) {
        setCoins((prev) => [
          ...prev,
          { lane: Math.floor(Math.random() * 3), top: -COIN_SIZE, id: Date.now() },
        ]);
      }
    }, BASE_INTERVAL);

    return () => clearInterval(interval);
  }, [phase]);

  const moveLane = (dir: number) => {
    setCarLane((prev) => Math.max(0, Math.min(2, prev + dir)));
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") moveLane(-1);
      if (e.key === "ArrowRight") moveLane(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h1>🚗 Turbo Race</h1>
      <h2>Score: {score}</h2>

      {phase === "start" && (
        <button onClick={() => setPhase("playing")}>Start</button>
      )}

      <div
        style={{
          width: ROAD_W,
          height: GAME_H,
          margin: "auto",
          position: "relative",
          background: "#111",
        }}
      >
        {phase === "playing" && <PlayerCar lane={carLane} invincible={false} />}
        {obstacles.map((o) => (
          <EnemyCar key={o.id} lane={o.lane} top={o.top} />
        ))}
        {coins.map((c) => (
          <Coin key={c.id} lane={c.lane} top={c.top} />
        ))}
      </div>
    </div>
  );
}