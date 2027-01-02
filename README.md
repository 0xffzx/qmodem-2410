 # QModem 3.4.0 for ZBT-Z8102AX (OpenWrt 24.10.6)

Precompiled packages and LuCI extensions for **ZBT-Z8102AX** (`aarch64_cortex-a53` / `mediatek/filogic`, OpenWrt 24.10.6) with **Foxconn T77W968 / Dell DW5821e / Telit LN960A16** (`1bc7:1910`, QMI) support.

## Included Packages

- `qmodem`, `luci-app-qmodem-next` (v3.4.0)
- `qmodem-t77w968-addon` (Status -> Cellular live chart & CA dashboard)
- `luci-i18n-qmodem-t77w968-addon-ru` (Russian translation for Status -> Cellular)
- `luci-i18n-qmodem-next-ru` (Russian translation for QModem)

## Install

```sh
opkg update && opkg install jq bc uqmi luci-proto-qmi kmod-usb-net-qmi-wwan
opkg install /tmp/qmodem/*.ipk
```

## Setup

```sh
uci set qmodem.main.enable_dial='0' && uci commit qmodem
/etc/init.d/qmodem_init enable && /etc/init.d/qmodem_init restart
/usr/share/qmodem/modem_scan.sh scan
```
