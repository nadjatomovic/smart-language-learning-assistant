# Naloga 8 – Dogodkovno vodilo (RabbitMQ)

Smart Language Learning Assistant – demonstracija asinhrone obdelave rezultatov kviza.

## Arhitektura

React → HTTP POST → Node.js publisher → RabbitMQ (fanout exchange `learning.events`) → tri ločene vrste (`slla.quiz.analytics`, `slla.quiz.vocabulary`, `slla.quiz.notification`) → trije neodvisni procesi. Vsak proces objavi rezultat na exchange `learning.results` (direct), ki ga posreduje v `slla.quiz.results`. Backend prejete rezultate pošlje uporabniku prek Socket.IO brez osveževanja strani.

Publisher prejme uporabnikove odgovore, preveri pravilnost, ustvari dogodek `quiz.completed` in ga objavi. HTTP 202 pomeni, da je posrednik potrdil objavo, ne pa da so vsi procesi končali obdelavo. Vsak consumer potrdi prejem (ack) po uspešni objavi rezultata. Prikaz uporablja dejansko prejeta sporočila, ne simuliranih dogodkov; kratke zakasnitve v consumerjih so namenjene pregledni demonstraciji. Ob ponovni povezavi Socket.IO lahko odjemalec prejme shranjen rezultat trenutnega kviza.

## Zagon (Windows)

Potrebujete Node.js 20+ in Docker Desktop (zagnan).
Vsi terminali naj bodo v korenski mapi naloge.

```powershell
npm.cmd install
docker compose up -d --wait
```

Če starejša različica Docker Compose ne podpira `--wait`, uporabite `docker compose up -d` in počakajte na stanje healthy (`docker compose ps`).

V petih ločenih terminalih zaženite:

```powershell
npm.cmd run backend
```
```powershell
npm.cmd run analytics
```
```powershell
npm.cmd run vocabulary
```
```powershell
npm.cmd run notifications
```
```powershell
npm.cmd run dev
```

Aplikacija: http://localhost:5178
RabbitMQ Management: http://localhost:15672 (guest / guest, samo lokalno).

## Preizkus

1. Odgovorite na vseh pet vprašanj in kliknite Finish quiz. Monitor prikaže potrjeno objavo in nato rezultate treh consumerjev, ko prispejo.
2. Preverite statistiko, seznam besed in obvestilo brez osvežitve strani.
3. V RabbitMQ Management odprite Exchanges in Queues and Streams. Preverite `learning.events` ter vrste `slla.quiz.*`.
4. Ustavite notifications s Ctrl+C. Oddajte nov kviz. Analytics in Vocabulary obdelata dogodek, Notification ostane v čakanju. V vrsti `slla.quiz.notification` se nabere sporočilo. Ponovno zaženite `npm.cmd run notifications`; obvestilo se prikaže brez osvežitve strani.
5. Enotski testi: `npm.cmd test`.

## Omejitve

Demonstracijski uporabnik in pet vprašanj; rezultati so v pomnilniku backenda, ne v trajni bazi. Status LEARNED pomeni pravilen odgovor v tem poskusu, ne dolgoročne obvladanosti besede. Ob prekinitvi RabbitMQ povezave je treba po ponovnem zagonu brokerja ponovno zagnati backend in consumerje. Namen je demonstracija dogodkovnega vodila, ne produkcijski sistem.

Za ustavitev uporabite Ctrl+C v terminalih in `docker compose down`. Ne vključujte node_modules ali dist v Git.
