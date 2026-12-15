# Review i refactor, grudzień 2026

Przegląd objął cały kod, konfigurację, build, wdrożenie i działającą stronę. Poprawki są w commitach na gałęzi `refactor/general-refactor`. Ten dokument opisuje ogólnie, co się zmieniło i dlaczego. Szczegóły są w opisach commitów.

## Najważniejsze wnioski

1. **Najpoważniejszych błędów nie było widać w kodzie.** Lint, typy i testy przechodziły, a strona główna na produkcji przychodziła pusta, cztery podstrony były ucięte z prawej strony, a każda pobierała three.js. Pokazały to dopiero przeglądarka i pomiary.
2. **Jeden import potrafi zepsuć podział na paczki.** Biblioteka komponentów miała jedno wejście, więc `@defer` i leniwe trasy niczego nie odcinały.
3. **Brakowało obsługi niepowodzeń.** Gdy zawiodło API, model 3D, tłumaczenie albo pobranie kodu, ładowanie trwało bez końca lub kliknięcie nic nie robiło.
4. **Testy sprawdzały wywołania metod, a nie działanie strony.** Dlatego nie wykryły żadnego z tych błędów.

## Wyniki

Na wolnym telefonie (Slow 4G, procesor 4 razy wolniejszy, pusty cache) strona główna pokazuje treść po 1,1 s zamiast po 6,3 s (LCP). Pozostałe podstrony robią to nadal po ok. 1,1 s. Podgląd na Vercelu potwierdza różnicę: strona główna ma tam 1,4 s, a produkcja przed zmianami miała 6,5 s. Układ nie przeskakuje podczas ładowania (CLS strony głównej spadł z 0,022 do 0).

| Podstrona         | JavaScript po kompresji | Lighthouse: wydajność | Lighthouse: dostępność |
| ----------------- | ----------------------- | --------------------- | ---------------------- |
| Strona główna     | 468 → 314 kB            | 62 → ok. 75           | 95 → 100               |
| Wizualizacja 3D   | 482 → 348 kB            | 72 → 74               | 96 → 100               |
| Kreator diagramów | 469 → 324 kB            | 92 → 98               | 95 → 100               |
| Formularz         | 549 → 308 kB            | 94 → 94               | 96 → 100               |
| Tabela            | 764 → 396 kB            | 89 → 99               | 95 → 100               |
| Lista             | 471 → 175 kB            | 90 → 98               | 93 → 100               |

JavaScript zmierzony na komputerze, Lighthouse na symulowanym telefonie, oba na lokalnej kopii wdrożenia z regułami Vercela. Dwa niższe wyniki wydajności to koszt WebGL: pierwsze uruchomienie grafiki w świeżej przeglądarce trwa ok. 0,2 s, a Lighthouse mnoży ten czas przez 4. Bez sceny 3D strona główna ma 96.

| Jakość kodu i testy                       | Przed              | Po                      |
| ----------------------------------------- | ------------------ | ----------------------- |
| Testy jednostkowe                         | 61                 | 131                     |
| Testy e2e                                 | 7, tylko formularz | 97, wszystkie podstrony |
| Publiczne pola i metody klas              | 184 ze 191         | 45 ze 184               |
| Pola, którym brakowało `readonly`         | 90                 | 0                       |
| Gettery zamiast `computed()`              | 17                 | 0                       |
| `effect()`, które tylko przepisują stan   | 3 z 4              | 0 z 5                   |
| Miejsca, w których kod pracuje na `any`   | 45                 | 0                       |
| Znane luki w zależnościach (`pnpm audit`) | 14                 | 0                       |

## Co się zmieniło i dlaczego

### Wdrożenie

- **Gotowe strony wysyła CDN.** Vercel udostępniał folder `server`, więc pod `/` trafiał pusty szablon, a kod serwera można było pobrać. Teraz udostępnia folder `browser`, a serwer renderuje tylko adresy, dla których nie ma pliku. Dziś to strona 404.
- **Build nie zależy od innych serwisów.** Wcześniej pobierał tłumaczenia z działającej strony, a listę krajów z zewnętrznego API, i zapisywał ją na stałe w HTML.
- **Otwarta strona przeżywa wdrożenie nowej wersji.** Pliki poprzedniej wersji znikają wtedy z serwera, więc menu przestawało reagować. Teraz podstrona wczytuje się prosto z serwera, a w miejscu brakującej części pojawia się komunikat.
- Pliki z hashem w nazwie mają długi cache, a informacji o braku pliku przeglądarka nie zapamiętuje. Odpowiedzi mają podstawowe nagłówki bezpieczeństwa, a każda podstrona ma jeden adres (`/form/` przekierowuje na `/form`).

### Wydajność

- **Duże biblioteki tylko tam, gdzie są używane.** three.js, ng-diagram i AG Grid ładują się przez `@defer` z osobnych paczek. Pilnuje tego test, bo jeden zły import wystarczy, żeby wróciły na każdą podstronę.
- **Mniej kodu na każdej podstronie.** Menu na telefonie to natywny `<dialog>`, a samo menu jest zwykłą listą linków. Komponenty Material, które tam były, dokładały między innymi formularze Angulara. Okno kontaktu ładuje się dopiero po kliknięciu.
- **3D bez przestojów.** Strona główna rysuje jedną scenę zamiast dwóch, z których jedna była niewidoczna. Shadery kompilują się w tle, a poza ekranem rysowanie się zatrzymuje.
- **Czcionki, ikony i style.** Z góry ładuje się tylko główna czcionka, a zastępcza zajmuje tyle samo miejsca. Pięć ikon SVG zastąpiło czcionkę z Google. Tailwind nie szuka już klas w testach i dokumentach.

### Układ i dostępność

- **Wszystko mieści się na ekranach od 320 px.** Układ zależy od miejsca na treść, a nie od szerokości okna (container queries).
- **Strona działa z samej klawiatury.** Fokus jest wyraźny, jest link „Przejdź do treści”, lista działa zgodnie ze wzorcem `listbox`, elementy diagramu można dodawać klawiszem Enter, a model 3D obracać strzałkami.
- **Czytniki ekranu** dostają nazwy pól i przycisków, obszary strony, liczbę elementów listy i komunikaty o błędach.

### Dema

Te błędy są naprawione, a testy pilnują, żeby nie wróciły.

| Demo      | Co było nie tak                                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tabela    | Zbyt wczesny eksport kończył się błędem, populacja 0 była pokazana jako „N/A”, a awaria API oznaczała ładowanie bez końca.                               |
| Lista     | Podświetlenie zostawało po „Anuluj”, a po przewinięciu nie dało się wejść na listę klawiszem Tab.                                                        |
| Formularz | Po godzinie 20:00 niepełna data dawała wiek 0. Czytnik ekranu czytał każdy dzień kalendarza jako „01”. Wybrana rasa nie zmieniała języka.                |
| Diagram   | Przykład był ucięty i po polsku także w wersji angielskiej. Niezapisany tekst ginął przy przesuwaniu elementu, a panel zasłaniał to, co było zaznaczone. |
| 3D        | Brak pliku modelu oznaczał ładowanie bez końca, a po zmianie modelu poprzedni zostawał w pamięci karty graficznej.                                       |

### Język i wyszukiwarki

- `html lang` zmienia się razem z językiem, zawsze wygrywa ostatni wybór użytkownika, a przeglądarka bez polskiego i angielskiego dostaje wersję angielską.
- Każda podstrona ma własny tytuł i opis w obu językach oraz obrazek dla podglądu linków. Doszły strona 404, `sitemap.xml`, `robots.txt` i dane o autorze dla wyszukiwarek.

### Kod

- **Angular 22:** `@Service()`, `host` zamiast `@HostListener`, zwykłe wiązania klas i stylów, `httpResource` i `resource`, formularze na schemacie Signal Forms. Zniknęły wpisy, które są dziś domyślne (OnPush, `standalone`).
- **TypeScript:** ostrzejsze flagi kompilatora, reguły lintera oparte na typach i żadnego `any`. Dane z API i `localStorage` są sprawdzane przed użyciem.
- **Signals:** zapisywalny signal nie wychodzi poza klasę, wartości pochodne są w `computed()`, a `effect()` służy tylko do synchronizacji z kodem spoza Angulara.
- **RxJS:** zostały trzy subskrypcje, każda się zamyka. Pobieranie danych przejęły `resource` i `httpResource`.
- Kod używany na jednej podstronie leży w jej folderze, na przykład cały edytor diagramów. W bibliotece zostały części wspólne.

### Testy i CI

- Testy działają przez DOM, tak jak użytkownik: szukają pól po etykietach i sprawdzają, co widać.
- `nx e2e` wisiało bez końca i nie uruchamiało Cypressa. Teraz to jedno polecenie lokalnie i w CI: buduje stronę, uruchamia serwer produkcyjny i na nim testuje.
- Osobne testy e2e sprawdzają dostępność każdej podstrony w obu językach (axe), układ na sześciu szerokościach, gotowy HTML z serwera i to, jakie biblioteki pobiera dana podstrona. Błąd w konsoli oblewa każdy test.
- CI uruchamia się raz na zmianę zamiast dwa razy. Doszły kontrole typów we wszystkich projektach, formatowania i zgodności wersji pakietów.

### Zależności i konfiguracja

- Pakiety Angulara są w zgodnych wersjach, wcześniej dwa zostały w tyle. Node 26 obowiązuje lokalnie, w CI i na Vercelu.
- Zniknęły nieużywane pakiety i martwa konfiguracja. Doszły `axe-core` i `@types/luxon`, oba tylko do pracy nad kodem.

## Możliwe następne kroki

- **Angular 22.3** jako osobna aktualizacja.
- **Pełne Content Security Policy dla skryptów.** Wymaga obsługi skryptów, które Angular wstawia do HTML (hashe albo nonce).
- **Wspólne aktualizacje Dependabota** dla wszystkich pakietów Angulara. Dziś rozjazd wersji wykrywa dopiero CI.
- **Rysowanie 3D w Web Workerze** (`OffscreenCanvas`). Uruchomienie WebGL nie blokowałoby strony, ale trzeba przekazywać zdarzenia myszy i mieć wersję zapasową dla starszych przeglądarek.

## Do decyzji

- **Licencja repozytorium.** Nie ma żadnej, więc formalnie nikt poza autorem nie może użyć tego kodu. Dla publicznego portfolio typowa jest MIT.
- **Dwa modele 3D** (skała na stronie głównej i żółw) są na licencji CC BY-NC, czyli tylko do użytku niekomercyjnego. Portfolio to szara strefa, więc bezpieczniej użyć modeli CC BY lub CC0.
- **Przekierowanie domeny.** `psawicki.dev` kieruje na `www.psawicki.dev` tymczasowo (307). Stałe przekierowanie (308) jest czytelniejsze dla wyszukiwarek. Zmienia się je w panelu Vercela.

## Uwagi o wyglądzie

Refactor naprawiał błędy w obecnym stylu i nie zmieniał wyglądu. To notatki na przyszłość.

| Obszar        | Co widać                                                                                                                                                                                                         | Propozycja                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Strona główna | Nagłówkiem jest „Cześć!”, a imię i rola są mniej widoczne. Treść nie zachęca do kontaktu ani do obejrzenia dem. Najwięcej miejsca zajmuje lista technologii (bez ng-diagram), brakuje doświadczenia i projektów. | Na początku imię, rola i dwa przyciski: dema i kontakt. Niżej kafelki dem, doświadczenie, projekty, CV.                                        |
| Scena 3D      | Skała nic nie mówi o autorze i obraca się bez końca, a nie ma przycisku pauzy (WCAG 2.2.2). Zatrzymuje ją tylko systemowe ograniczenie animacji.                                                                 | Scena związana z autorem i z pauzą albo żadna.                                                                                                 |
| Typografia    | Nagłówek ma 30 px przy tekście 16 px, brakuje śródtytułów. Wiersze mają do 110 znaków na laptopie i do 190 na szerokim monitorze.                                                                                | Wyraźniejsza różnica rozmiarów, śródtytuły, wiersze do ok. 75 znaków.                                                                          |
| Kolor i tło   | Jeden neonowy akcent na prawie czarnym tle to bardzo częsty wybór. Wzorzyste tło konkuruje z tekstem.                                                                                                            | Własna paleta 4–6 kolorów i spokojne tło.                                                                                                      |
| Karty         | Wszystko jest taką samą szklaną kartą, czasem karta leży w karcie. Nie widać, co jest ważniejsze.                                                                                                                | Karta tylko dla osobnych obiektów, reszta wprost na tle.                                                                                       |
| Nawigacja     | Na podstronach nie ma w nagłówku imienia ani logo, a menu jest oderwane od treści. Ikona strony to domyślne logo Angulara.                                                                                       | Jeden nagłówek z imieniem i menu, własna ikona.                                                                                                |
| Układ         | Elementy wyśrodkowane mieszają się z wyrównanymi do lewej (formularz, 3D, lista). Pozycje listy są bardzo wysokie jak na jeden wiersz. Model 3D jest mały w dużym pustym polu, daleko od swoich ustawień.        | Jedno wyrównanie na wszystkich podstronach, ustawienia obok dema.                                                                              |
| Puste sekcje  | „Wybrany pokój” i „Twoje rezerwacje” są puste, dopóki nic nie wybierzesz.                                                                                                                                        | Krótka podpowiedź, co zrobić.                                                                                                                  |
| Telefon       | Tabela i diagram pokazują tylko prośbę o obrócenie ekranu, a w menu na telefonie w ogóle nie ma diagramu.                                                                                                        | Uproszczony widok, na przykład lista krajów i podgląd diagramu.                                                                                |
| Teksty        | Polskie nazwy podstron mają wielkie litery w każdym słowie, jak po angielsku („Kreator Diagramów”).                                                                                                              | Wielka litera tylko na początku.                                                                                                               |
| Pomysły       |                                                                                                                                                                                                                  | Wspólny wzór podstrony demo: opis, demo, link do jego kodu. Jedna przemyślana animacja, na przykład przejścia między podstronami. Jasny motyw. |
