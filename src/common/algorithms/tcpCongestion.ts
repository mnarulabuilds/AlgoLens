import type { FrameGenerator } from "common/player/frames"
import type { PseudocodeLine } from "common/components/PseudocodeViewer"

const L = (text: string, indent = 0): PseudocodeLine => ({ text, indent })

export type TcpFlavor = "tahoe" | "reno"
export type TcpPhase =
  | "slow-start"
  | "avoidance"
  | "fast-retransmit"
  | "timeout"

export type TcpEvent = "ack" | "triple" | "timeout"

export type TcpState = {
  flavor: TcpFlavor
  rtt: number
  cwnd: number
  ssthresh: number
  phase: TcpPhase
  event?: TcpEvent
  history: { rtt: number; cwnd: number; phase: TcpPhase }[]
  noteExtra?: string
}

export const TCP_PSEUDOCODE: PseudocodeLine[] = [
  L("on ACK:"),
  L("if cwnd < ssthresh: cwnd *= 2          // slow start", 1),
  L("else: cwnd += 1                       // congestion avoidance", 1),
  L("on 3 duplicate ACKs:"),
  L("ssthresh = cwnd/2; Tahoe: cwnd = 1; Reno: cwnd = ssthresh", 1),
  L("on timeout: ssthresh = cwnd/2; cwnd = 1; slow start", 1),
]

export const TCP_PRESETS: Record<
  string,
  { label: string; flavor: TcpFlavor; events: TcpEvent[] }
> = {
  tahoeTimeout: {
    label: "Tahoe: timeout at RTT 8",
    flavor: "tahoe",
    events: [
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "timeout",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
    ],
  },
  renoTriple: {
    label: "Reno: triple duplicate ACK",
    flavor: "reno",
    events: [
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "triple",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
    ],
  },
  tahoeTriple: {
    label: "Tahoe: triple duplicate ACK",
    flavor: "tahoe",
    events: [
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "ack",
      "triple",
      "ack",
      "ack",
      "ack",
      "ack",
    ],
  },
}

export function* tcpCongestion(
  flavor: TcpFlavor,
  events: TcpEvent[]
): FrameGenerator<TcpState> {
  let cwnd = 1
  let ssthresh = 8
  let phase: TcpPhase = "slow-start"
  const history: TcpState["history"] = [{ rtt: 0, cwnd, phase }]

  const snap = (rtt: number, event?: TcpEvent): TcpState => ({
    flavor,
    rtt,
    cwnd,
    ssthresh,
    phase,
    event,
    history: history.map((h) => ({ ...h })),
  })

  yield {
    line: 0,
    note: `${flavor.toUpperCase()} starts at cwnd = 1, ssthresh = 8`,
    state: snap(0),
  }

  for (let i = 0; i < events.length; i++) {
    const event = events[i]
    const rtt = i + 1
    if (event === "ack") {
      if (cwnd < ssthresh) {
        cwnd = Math.min(ssthresh, cwnd * 2)
        phase = cwnd < ssthresh ? "slow-start" : "avoidance"
        history.push({ rtt, cwnd, phase })
        yield {
          line: 1,
          note: `RTT ${rtt}: ACK in slow start → cwnd = ${cwnd}`,
          state: snap(rtt, event),
        }
      } else {
        cwnd += 1
        phase = "avoidance"
        history.push({ rtt, cwnd, phase })
        yield {
          line: 2,
          note: `RTT ${rtt}: ACK in congestion avoidance → cwnd = ${cwnd}`,
          state: snap(rtt, event),
        }
      }
    } else if (event === "triple") {
      ssthresh = Math.max(2, Math.floor(cwnd / 2))
      if (flavor === "tahoe") {
        cwnd = 1
        phase = "slow-start"
      } else {
        cwnd = ssthresh
        phase = "fast-retransmit"
      }
      history.push({ rtt, cwnd, phase })
      yield {
        line: 4,
        note:
          flavor === "tahoe"
            ? `RTT ${rtt}: 3 dup ACKs → Tahoe treats this like a timeout (cwnd = 1)`
            : `RTT ${rtt}: 3 dup ACKs → Reno fast retransmit, cwnd = ssthresh = ${cwnd}`,
        state: snap(rtt, event),
      }
    } else {
      ssthresh = Math.max(2, Math.floor(cwnd / 2))
      cwnd = 1
      phase = "timeout"
      history.push({ rtt, cwnd, phase })
      yield {
        line: 5,
        note: `RTT ${rtt}: timeout → ssthresh = ${ssthresh}, cwnd = 1`,
        state: snap(rtt, event),
      }
      phase = "slow-start"
    }
  }
}
