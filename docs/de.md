# Tidbyt

Steuern Sie Ihr Tidbyt-Pixeldisplay über die Tidbyt-Cloud direkt aus Gladys.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store der externen Integrationen.
2. Suchen Sie **Tidbyt** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie in der Tidbyt-App die Einstellungen Ihres Geräts und wählen Sie **Get API key**. Füllen Sie im Reiter **Konfiguration** der Integration aus:

- **API-Schlüssel**: das Token der Tidbyt-Cloud-API (geheim gehalten);
- **Geräte-ID**: die Kennung Ihres Tidbyt;
- **Aktualisierungsintervall**: wie oft der Zustand gelesen wird (mindestens eine Minute).

Die Schaltfläche **Verbindung testen** prüft beide Werte. Der Tidbyt hat nur eine Cloud-API: Gladys braucht Internetzugang, einen lokalen Modus gibt es nicht.

## Verwendung

Das Gerät **Tidbyt** erscheint im Reiter Erkennung. Es hat zwei Funktionen: **Helligkeit** (0 bis 100 %, lesen und schreiben) und **Automatisches Dimmen** (an/aus). Gladys liest den Zustand des Displays im gewählten Intervall aus der Cloud.

## Szenen und Dashboards

- **Auslöser**: _Helligkeit geändert_ (außerhalb von Gladys geändert, mit neuem und vorherigem Wert) und _Tidbyt nicht erreichbar_ (die Cloud antwortet nicht mehr).
- **Aktionen**: _Bild senden_ (ein Base64-WebP-Bild mit 64x32 Pixeln, mit Pixlet erstellt, einmal angezeigt oder mit einer Installations-ID in der Rotation gehalten), _Bild entfernen_ und _Helligkeit einstellen_.
- **Widget**: _Tidbyt_ zeigt die Live-Helligkeit, den Displaystatus und die Schnellwahl _Nacht_ / _Tag_.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tidbyt/issues).
