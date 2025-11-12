import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

export type Token = {
  id: number;
  symbol: string;
  name: string;
  price: number;
  volume_1m: number;
  volume_5m: number;
  volume_1h: number;
  volume_6h: number;
  volume_24h: number;
  change: number;
  change_1m: number;
  change_5m: number;
  change_1h: number;
  change_6h: number;
  change_24h: number;
  socials?: {
    telegram?: string;
    twitter?: string;
    website?: string;
  };
  image: string;
  address: string;
  age: number | string;
  market_cap: number | string;
  liquidity: number | string;
  fdv: number | string;
  holders: number | string;
  txns: {
    white: number | string;
    red: number | string;
    green: number | string;
  };
  tokenInfo: {
    top_10: number | string;
    dev_hold: number | string;
    snippers: number | string;
    insaders: number | string;
    bundlers: number | string;
    lp_burn: number | string;
  };
};

function random(min: number, max: number) {
  return +(Math.random() * (max - min) + min).toFixed(2);
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateInitialTokens(): Token[] {
  return Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    symbol: `TKN${i + 1}`,
    name: `Token ${i + 1}`,
    price: random(0.1, 100),
    volume_1m: random(100, 1000),
    volume_5m: random(500, 2000),
    volume_1h: random(1000, 5000),
    volume_6h: random(5000, 20000),
    volume_24h: random(20000, 100000),
    change: random(-5, 5),
    change_1m: random(-2, 2),
    change_5m: random(-3, 3),
    change_1h: random(-5, 5),
    change_6h: random(-10, 10),
    change_24h: random(-20, 20),
    socials: {
      telegram: `https://t.me/token${i + 1}`,
      twitter: `https://twitter.com/token${i + 1}`,
      website: `https://token${i + 1}.com`,
    },
    image: `https://picsum.photos/seed/token${i + 1}/40/40`,
    address: `0x${Math.random().toString(16).slice(2, 42)}`,
    age: randomInt(1, 1000),
    market_cap: randomInt(100000, 10000000),
    liquidity: randomInt(50000, 5000000),
    fdv: randomInt(200000, 20000000),
    holders: randomInt(100, 10000),
    txns: {
      white: randomInt(0, 1000),
      red: randomInt(0, 500),
      green: randomInt(0, 1500),
    },
    tokenInfo: {
      top_10: randomInt(10, 90),
      dev_hold: randomInt(0, 50),
      snippers: randomInt(0, 20),
      insaders: randomInt(0, 10),
      bundlers: randomInt(0, 30),
      lp_burn: randomInt(0, 50),
    },
  }));
}

function getRandomDelay() {
  return randomInt(500, 3000); // 0.5–3 секунды
}

function mutateTokens(tokens: Token[]): Token[] {
  const copy = [...tokens];
  const count = randomInt(1, 5); // изменяем 1–5 токенов
  for (let i = 0; i < count; i++) {
    const index = randomInt(0, copy.length - 1);
    const t = copy[index];

    copy[index] = {
      ...t,
      price: random(t.price * 0.95, t.price * 1.05),
      change: random(t.change - 1, t.change + 1),
      volume_1m: random(t.volume_1m * 0.9, t.volume_1m * 1.1),
      volume_5m: random(t.volume_5m * 0.9, t.volume_5m * 1.1),
      volume_1h: random(t.volume_1h * 0.9, t.volume_1h * 1.1),
      volume_6h: random(t.volume_6h * 0.9, t.volume_6h * 1.1),
      volume_24h: random(t.volume_24h * 0.9, t.volume_24h * 1.1),
      change_1m: random(t.change_1m - 0.5, t.change_1m + 0.5),
      change_5m: random(t.change_5m - 0.5, t.change_5m + 0.5),
      change_1h: random(t.change_1h - 1, t.change_1h + 1),
      change_6h: random(t.change_6h - 2, t.change_6h + 2),
      change_24h: random(t.change_24h - 5, t.change_24h + 5),
      holders: randomInt(t.holders as number, (t.holders as number) + 10),
    };
  }
  return copy;
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  let tokens = generateInitialTokens();
  socket.emit("tokens", tokens);

  const updateLoop = () => {
    tokens = mutateTokens(tokens);
    socket.emit("tokens", tokens);
    setTimeout(updateLoop, getRandomDelay());
  };

  updateLoop();

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = 4000;
httpServer.listen(PORT, () => {
  console.log(`Socket server running on port ${PORT}`);
});
