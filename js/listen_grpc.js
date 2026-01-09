// listen.js
import fs from "fs";
import util from "util";
import Client, { CommitmentLevel } from "@triton-one/yellowstone-grpc";
import "dotenv/config";

const GRPC_URL = process.env.GRPC_URL;
const GRPC_TOKEN = process.env.GRPC_TOKEN || "";

if (!GRPC_URL) {
  console.error("Missing GRPC_URL");
  process.exit(1);
}

const log = fs.createWriteStream("LOG.txt", { flags: "a" });
const client = new Client(GRPC_URL, GRPC_TOKEN);

function baseReq() {
  return {
    accounts: {},
    slots: {},
    transactions: {},
    transactionsStatus: {},
    entry: {},
    blocks: {},
    blocksMeta: {},
    accountsDataSlice: [],
  };
}

(async () => {
  log.write(`=== START ${new Date().toISOString()} ===\n`);

  const stream = await client.subscribe();

  stream.on("data", (msg) => {

    if (msg?.ping || msg?.pong) return;

    log.write(`=== MSG ${new Date().toISOString()} ===\n`);
    log.write(
      util.inspect(msg, {
        depth: null,
        colors: false,
        compact: false,
        maxArrayLength: null,
        breakLength: 120,
      }) + "\n"
    );
  });

  stream.on("error", (err) => {
    log.write(`=== ERROR ${new Date().toISOString()} ===\n${String(err)}\n`);
  });

  stream.on("end", () => {
    log.write(`=== END ${new Date().toISOString()} ===\n`);
  });


  stream.write({
    ...baseReq(),
    commitment: CommitmentLevel.PROCESSED,
    transactions: {
      monitor: {
        vote: false,
        //failed: true,
        accountInclude: [],
        accountExclude: [],
        accountRequired: [],
      },
    },
  });

  // keepalive
  setInterval(() => {
    try { stream.write({ ...baseReq(), ping: { id: Date.now() } }); } catch {}
  }, 10_000);

  log.write(`=== SUBSCRIBED ${new Date().toISOString()} ===\n`);
})();
