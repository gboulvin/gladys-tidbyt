# Tidbyt

Control your Tidbyt pixel display from Gladys, through the Tidbyt cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Tidbyt** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

In the Tidbyt mobile app, open the settings of your device and choose **Get API key**. In the **Configuration** tab of the integration, fill in:

- **API key**: the token of the Tidbyt cloud API (kept secret);
- **Device ID**: the identifier of your Tidbyt;
- **Refresh interval**: how often the state is read (one minute minimum).

The **Test the connection** button checks both values. The Tidbyt only has a cloud API: Gladys needs Internet access, and there is no local mode.

## Usage

The **Tidbyt** device appears in the Discovery tab. It has two features: **Brightness** (0 to 100 %, read and write) and **Automatic dimming** (on/off). Gladys reads the state of the display in the cloud at the chosen interval.

## Scenes and dashboards

- **Triggers**: _Brightness changed_ (changed outside Gladys, with the new and previous values) and _Tidbyt unreachable_ (the cloud stops answering).
- **Actions**: _Send an image_ (a base64 WebP image of 64x32 pixels, made with Pixlet, shown once or kept in the rotation with an installation ID), _Remove an image_ and _Set the brightness_.
- **Widget**: _Tidbyt_ shows the live brightness, the display status and _Night_ / _Day_ shortcuts.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tidbyt/issues).
