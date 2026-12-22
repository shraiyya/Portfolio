# Retry Lab

Replay a sequential AI agent workflow under different retry caps, spending limits, timeouts and exponential backoff. Inspect which operation stops the workflow and how much work was performed.

## Reproduce a decision

With the synthetic Claims assistant, one retry stops at policy lookup. Raise the cap to two. Both runs finish with five calls costing $0.32. The policy takes 4,470 ms versus 4,170 ms because the waits cost 100 + 200 ms. Reduce the deadline to 4,250 ms to see why the last call is excluded.

## Input contract

Paste a JSON array into **Edit or paste JSON** and apply it.

```json
[
  {"name":"retrieve","attempts":[[350,2,false],[280,2,true]]},
  {"name":"summarize","attempts":[[800,9,true]]}
]
```

Each triple records duration in milliseconds, US cents and a boolean success flag. Both numeric fields are integers from 0 through 1,000,000. Use 1–50 steps, names of 1–60 characters and 1–10 attempts per step. Input is capped at 100,000 characters. Remove sensitive identifiers. Export includes step names, attempts, policy, baseline and simulated event timelines.

## Replay semantics

Baseline processes attempts in order until first success per step. Policy checks the retry limit, cumulative cost, then cumulative duration including the next wait. Equality is permitted. Excluded attempts consume neither budget nor time. The wait before retry i is initial backoff × 2^(i−1). No more evidence means the trace ends before success. A failed step blocks downstream work.

Time and space scale linearly in recorded attempts. Replay assumes fixed outcomes, serial dependencies and prior knowledge of durations and costs. Real requests may incur charges even on timeout. This offline analysis makes no prediction about unseen outcomes.

## Running and testing

Save **index.html** locally and open it in a current desktop browser. The entire app is in one file for offline demos. No package installation, credentials, network calls or backend. To host your own copy, serve this directory on a static host.

With Node 20+ installed, run `node test.cjs` from this directory. Tests extract the pure model from the local HTML and exercise it without a DOM. Only run tests from a trusted checkout. The browser UI and download behaviour require separate smoke checks.

## Architecture and privacy

The HTML combines responsive styles, controls, a pure computation block between the MODEL markers, and browser handlers for rendering and downloads. Inputs stay in browser memory. Reload to clear the state. Save the export before closing the tab.
