# Družina Borovnica v4.2

Popravljena različica obstoječe aplikacije.

## Popravki
- V šolskem zavihku se urnika izrišeta za prva dva člana z vlogo `Otrok` (ne za tretjega odraslega).
- Urejanje in shranjevanje urnika ostaja na voljo za oba otroka, od ponedeljka do petka in do šest ur na dan.
- Starejša oblika podatkov za urnike se ob nalaganju prilagodi novi obliki.
- Vnos podatkov se normalizira, da manjkajoči seznami ne prekinejo izrisa aplikacije.
- Mesečni pregled se odpre/zapre z gumbom, omogoča premik med meseci in izbiro datuma.
- Service worker ima novo oznako predpomnilnika in za HTML/JS/CSS najprej preveri omrežno različico, da se ne prikazuje stara koda.

## Namestitev
Razširi ZIP in naloži vse datoteke na GitHub na enake poti kot obstoječe. Ne ustvari dodatne nadrejene mape. Po nalaganju odpri aplikacijo v Safariju in osveži stran.

## Podatki
Aplikacija še vedno shranjuje podatke lokalno v brskalniku. Pred večjo zamenjavo priporočamo izvoz varnostne kopije v zavihku Družina. Ta paket ne briše lokalnih podatkov.
