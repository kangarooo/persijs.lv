# persijs.lv

Mājaslapa Persija Ģederta video stāstiem. Komiksa varonis tur rokās ekrānu, un tajā ir kanāla [@persijsgederts-LV](https://www.youtube.com/@persijsgederts-LV) jaunākais video. Iepriekšējos var izvēlēties ar pogām vai no saraksta.

Ir divas tēmas: Seksīgais (muskuļotais) un Omulīgais. Saite `?tema=resnais` uzreiz atver Omulīgo.

Sniegs (`efekti.js`) krīt no simboliem, sakrājas uz kadriem un pogām, un to var notraukt ar peli vai pirkstu. To izslēdz ar pogu lapas apakšā. Ja ierīcē ir ieslēgta samazināta kustība, sniegs un efekti sākumā ir izslēgti.

## Palaist

Tā ir statiska HTML lapa bez būvēšanas.

    python3 -m http.server 8000

Tad atver http://localhost:8000. Ja atver `index.html` tieši no mapes, YouTube video var neatskaņoties.

## Kā atjaunojas video

- Lapa, atveroties, pajautā YouTube atskaņotājam kanāla jaunāko video.
- `.github/workflows/atjauno-video.yml` ik pēc 3 stundām atjauno sarakstu failā `videos.js`.

## Pasākumi un sarkanā kartīte

Eglīte, melnais blociņš, sarkanā aploksne un kafijas krūze atver sadaļas (`#eglites`, `#blocins`, `#kartite`, `#kafija`). Pasākumu datumu, vietu, cenu, aprakstu un biļešu saiti ieraksta faila `sadalas.js` sākumā.

Melnā blociņa pantiņi ir failā `pantini.js`, katrs ieraksts ir viena lappuse.

## iPhone recepte un kalkulators

`iphone.html` ir humora lapa ar recepti un dāvanas nodokļa kalkulatoru. Likmes un robežas ir faila `kalkulators.js` sākumā. Tās jāpārbauda katru gadu.

## Olas un zaķi

`olas.html` ir lapa par Persija vistām un zaķiem: olu taimeris, svaiguma tests un zaķu skaitītājs.

## Televizors bez raidījuma

Ja video ir privāts, dzēsts vai bloķēts, `tv.js` ekrānā rāda televizora traucējumus. Kad video atkal ir pieejams, tas parādās pats.

## Tiesības

Video un stāsti pieder Persijam Ģedertam. Kanālā norādīts, ka tos izmantot vietnēs drīkst tikai ar viņa rakstisku piekrišanu, tāpēc pirms publicēšanas tā jāsaņem. Lapā video netiek kopēti, tie atskaņojas YouTube atskaņotājā.

Zīmējumi radīti ar mākslīgo intelektu. Fonti Bangers un Grandstander: SIL Open Font License.
