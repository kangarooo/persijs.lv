# persijs.lv

Mājaslapa Persija Ģederta video stāstiem. Komiksa varonis tur rokās ekrānu, un tajā ir kanāla [@persijsgederts-LV](https://www.youtube.com/@persijsgederts-LV) jaunākais video. Iepriekšējos var izvēlēties ar pogām vai no saraksta.

Ir divas tēmas: Seksīgais (muskuļotais) un Omulīgais. Saite `?tema=resnais` uzreiz atver Omulīgo.

## Palaist

Tā ir statiska HTML lapa bez būvēšanas.

    python3 -m http.server 8000

Tad atver http://localhost:8000. Ja atver `index.html` tieši no mapes, YouTube video var neatskaņoties.

## Kā atjaunojas video

- Lapa, atveroties, pajautā YouTube atskaņotājam kanāla jaunāko video.
- `.github/workflows/atjauno-video.yml` ik pēc 3 stundām atjauno sarakstu failā `videos.js`.

## Tiesības

Video un stāsti pieder Persijam Ģedertam. Kanālā norādīts, ka tos izmantot vietnēs drīkst tikai ar viņa rakstisku piekrišanu, tāpēc pirms publicēšanas tā jāsaņem. Lapā video netiek kopēti, tie atskaņojas YouTube atskaņotājā.

Zīmējumi radīti ar mākslīgo intelektu. Fonti Bangers un Grandstander: SIL Open Font License.
