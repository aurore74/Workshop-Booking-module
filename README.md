# Workshop Booking Module

## Vor dem Start getroffene Entscheidungen

### 1. Wo die fachlichen Invarianten liegen und warum
Die fachlichen Invarianten liegen in den Domain-Entitäten, hauptsächlich in `Slot` und `Reservation`.
So bleiben die Geschäftsregeln nah an dem Zustand, den sie schützen, und Command-Handler können diese Regeln weder duplizieren noch umgehen.

### 2. Konsistenzstrategie bei konkurrierenden Schreibvorgängen
Das Modul verwendet ein In-Memory-Repository mit Konsistenz auf Aggregate-Ebene.
Wenn ich die Lösung weiter ausbauen würde, würde ich zusätzlich optimistische Nebenläufigkeitskontrolle mit einem Versionsfeld auf dem Aggregat einführen, um konkurrierende Schreibzugriffe zu erkennen.

### 3. Was dieses Modul ausdrücklich nicht verantwortet
Dieses Modul verantwortet weder Authentifizierung noch HTTP-Transport, Datenbank-Persistenz, Zahlungen, Benachrichtigungen oder modulübergreifende Orchestrierung.
Sein Verantwortungsbereich beschränkt sich auf Domain-Verhalten, Command-/Query-Verarbeitung, In-Memory-Persistenz und die Koordination von Abläufen rund um den Verfall von Reservierungen.

## Entscheidungsprotokoll

### Was in die Entität gehört
Entitäten besitzen Zustandsübergänge, Invarianten und fachliche Validierung.
Ungültige Übergänge lösen typisierte Domain-Fehler direkt im Domain-Modell aus.

### Was in den Handler gehört
Handler laden das Aggregat, delegieren die fachliche Logik an das Domain-Modell, persistieren den aktualisierten Zustand und veröffentlichen Domain-Events.

### Was ich bewusst ausgelassen habe
Ich habe Datenbank-Persistenz, API-Controller, Authentifizierung, Retry-Mechanismen, verteilte Sperren und produktionsreife Scheduling-Aspekte bewusst ausgelassen, damit der Fokus auf Domain-Design und Testbarkeit bleibt.

## Was ich mit mehr Zeit noch ergänzen würde
- Optimistic Locking mit Versionsfeldern auf Aggregat-Ebene
- Event-Subscriber / Projektionen
- umfangreichere Testabdeckung
- eine Controller-Schicht
- einen Persistenz-Adapter
- bessere Beobachtbarkeit rund um die Verarbeitung abgelaufener Reservierungen


## Projekt ausführen

```bash
npm install
npm test
npm run build