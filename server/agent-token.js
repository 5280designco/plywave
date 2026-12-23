import {createHmac,randomBytes,timingSafeEqual} from "node:crypto";
import {readFileSync} from "node:fs";

function signature(payload){
  const key=readFileSync("paid/agent.key");
  if(key.length!==32) throw Error("Invalid deployment key");
  return createHmac("sha256",key).update(payload).digest();
}

// A capability for this one endpoint. No order, account or seat identifier leaves the server.
export function issueAgentToken(periodEnd){
  const expires=Math.min(Math.floor(Date.now()/1000)+3600,periodEnd??Infinity);
  const payload="pw_mcp1."+expires+"."+randomBytes(16).toString("hex");
  return {token:payload+"."+signature(payload).toString("hex"),expires};
}
export function validAgentToken(header){
  const parts=/^Bearer (pw_mcp1\.(\d{10})\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(header);
  return !!parts && Number(parts[2])>Date.now()/1000 &&
    timingSafeEqual(signature(parts[1]),Buffer.from(parts[3],"hex"));
}
