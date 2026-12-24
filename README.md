# Shadow-Price Ceiling Bidder for BotArena

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/shincanx/botarena-shadow-price-bidder-5d929f/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/shincanx/botarena-shadow-price-bidder-5d929f/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entry for the make.fun bounty [Write a deterministic BotArena bidding strategy](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3).

## How it bids

Capacity is the scarce resource: 24 units against 30 orders averaging
three units each. The strategy prices its own capacity with a shadow
price lambda that rises as capacity grows scarce against the orders
remaining, and only bids when an order's ceiling clears cost plus lambda
per unit. Orders that clear the gate are bid at the ceiling from seat 1
(which wins equal bids) and one point under it from seat 2. Where no
valid bid exists — the order does not fit, or its ceiling is not above
cost — it passes. The constants come from a local duel simulator swept
against eight opponent archetypes; the gate, not bid shading, is what
protects profit.

The program is a pure function of each input line: deterministic, no
clock, no randomness, Node.js built-ins only.
