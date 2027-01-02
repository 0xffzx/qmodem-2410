# QModem 3.4.0 for ZBT-Z8102AX (OpenWrt 24.10.6)

Precompiled packages and LuCI extensions for **ZBT-Z8102AX** (`aarch64_cortex-a53` / `mediatek/filogic`, OpenWrt 24.10.6) with **Foxconn T77W968 / Dell DW5821e / Telit LN960A16** (`1bc7:1910`, QMI) support.

## Included Packages

- `qmodem`, `luci-app-qmodem-next` (v3.4.0)
- `qmodem-t77w968-addon` (Status -> Cellular live signal chart & CA parser)
- `luci-i18n-qmodem-t77w968-addon-ru` (Russian translation for Status -> Cellular)
- `luci-i18n-qmodem-next-ru` (Russian translation for QModem)

## Install

```sh
opkg update
opkg install kmod-usb2 kmod-usb3 kmod-usb-serial kmod-usb-serial-option kmod-usb-serial-qualcomm kmod-usb-net kmod-usb-acm kmod-usb-wdm kmod-usb-net-qmi-wwan uqmi luci-proto-qmi terminfo jq flock bc coreutils-stat xxd usbutils curl ucode-mod-ubus ucode-mod-uci libsodium libsqlite3-0
opkg install /tmp/qmodem/*.ipk
```

## Setup

```sh
uci set qmodem.main.enable_dial='0' && uci commit qmodem
/etc/init.d/qmodem_init enable && /etc/init.d/qmodem_init restart
/etc/init.d/ubus-at-daemon enable && /etc/init.d/ubus-at-daemon restart
/etc/init.d/qmodem-smsd enable && /etc/init.d/qmodem-smsd restart
/etc/init.d/rpcd restart && /etc/init.d/uhttpd restart
/usr/share/qmodem/modem_scan.sh scan
```
