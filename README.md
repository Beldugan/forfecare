# Forfecarea — aplicație de calcul (Rezistența Materialelor, cap. VII)

Aplicație web statică pentru rezolvarea problemelor de **forfecare**: calculul
tensiunilor și deformațiilor, plus elementele de îmbinare (nituri/buloane,
cordoane de sudură, pene). Relațiile urmează capitolul VII din *Teoria
elasticității și rezistența materialelor*.

Funcționează integral în browser — fără server, fără instalare. Poate fi
publicată gratuit pe **GitHub Pages**.

## Module

| Tab | Capitol | Ce calculează |
|-----|---------|---------------|
| Forfecare simplă | VII.1 | `τ = T/A`; dimensionare `A_nec = T/τₐ`; forță capabilă `T_cap = A·τₐ`; deformația `w = T·e/(G·A)` |
| Nituri / Buloane | VII.3.1 | forfecare în `s` secțiuni; strivire `σ_str = P/(n·d·t_min)`; regula `t_min ≥ 0,3·d`; secțiune slăbită |
| Cordoane de sudură | VII.3.2 | cap la cap, frontală, colț în T, colț lateral (1 sau 2 cordoane); dimensionare `l` și verificare |
| Asamblare cu pană | VII.4 | `F = 2M/d`; lungime din forfecare și din strivire (strivirea guvernează) |

Fiecare modul afișează formula simbolică, înlocuirea numerică, verdictul
(rezistă / nu rezistă) și gradul de utilizare. Schemele se actualizează după
datele introduse.

## Verificat pe exemplele din curs

- **P VII.1** (nituri): `τ = 88,1 MPa`, `σ_str = 235,3 MPa`, secțiune slăbită `93,6 MPa` ✔
- **P VII.2** (sudură): `l_c = 168,7 mm` → `l = 183 mm` ✔

Butoanele *Exemplu P VII.1* / *Exemplu P VII.2* completează automat datele.

## Publicare pe GitHub Pages

1. Creează un repository nou pe GitHub (de ex. `forfecare`).
2. Urcă cele trei fișiere în rădăcina repo-ului: `index.html`, `style.css`, `app.js` (și acest `README.md`).
3. În repo: **Settings → Pages**.
4. La *Source* alege **Deploy from a branch**, branch `main`, folder `/ (root)`, apoi **Save**.
5. După ~1 minut, aplicația e disponibilă la:
   `https://NUME-UTILIZATOR.github.io/forfecare/`

### Variantă din linia de comandă

```bash
git init
git add index.html style.css app.js README.md
git commit -m "Aplicație forfecare"
git branch -M main
git remote add origin https://github.com/NUME-UTILIZATOR/forfecare.git
git push -u origin main
```

Apoi activează Pages din *Settings → Pages* (pasul 3–4 de mai sus).

## Structura fișierelor

```
forfecare/
├── index.html   structura paginii și câmpurile de intrare
├── style.css    aspectul (IBM Plex, schemă tehnică)
├── app.js       motorul de calcul, schemele SVG, logica UI
└── README.md    acest fișier
```

## Unități

Toate calculele folosesc **N · mm · MPa** (1 MPa = 1 N/mm²). Momentele se
introduc în N·mm.

---

> Aplicația are scop didactic. Rezultatele se verifică întotdeauna manual
> înainte de utilizare în proiectare.
