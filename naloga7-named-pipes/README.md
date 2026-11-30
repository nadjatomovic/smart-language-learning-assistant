# Naloga 7 – Poimenovane cevi
Smart Language Learning Assistant – My Learning Progress.

## Arhitektura
React → HTTP/SSE backend (proces 1) → named pipe → analytics server (proces 2).
Na Windowsu se uporablja `\\.\pipe\slla-progress-v7` prek modula Node.js `net`. Na Unixu se uporablja lokalna Unix domain socket (različica za razvoj in testiranje, ne FIFO). JSON sporočila so ločena z novo vrstico. Strežnik izračuna statistiko iz zapisov kvizov; frontend ne izračunava statistike. Podatki so demonstracijski, brez baze. Status besed velja za celoten izbrani jezik, statistika kvizov pa za izbrano obdobje.

## Zagon (Node.js 20+)
V korenski mapi: `npm.cmd install` (Windows PowerShell/CMD; na drugih sistemih `npm install`).
Odprite tri terminale v isti korenski mapi:
1. `npm.cmd run analytics`
2. `npm.cmd run backend`
3. `npm.cmd run dev`
Odprite http://localhost:5177. Izberite jezik in obdobje ter kliknite Analyze my progress.

## Preizkus nedostopnosti
Ustavite samo analytics server (Ctrl+C). Kliknite Analyze my progress. Backend ponovi povezavo največ petkrat, z eno sekundo premora in časovno omejitvijo 1,8 s na neaktivno povezavo. Če vmes zaženete analytics server, se zahteva lahko uspešno izvede. Če ostane nedostopen, aplikacija prikaže napako in omogoči nov poskus, brez ponovnega nalaganja. Prejšnji uspešni rezultat ostane viden.

## Zahteve
Dva procesa komunicirata prek named pipe; uporabniška zahteva sproži prenos strukturiranih zapisov in obdelavo; rezultati se prikažejo v grafikonih. Dogodki povezovanja so dejanski dogodki backend procesa, poslani prek SSE. `npm.cmd test` preveri agregacijo. Ne oddajajte node_modules.
