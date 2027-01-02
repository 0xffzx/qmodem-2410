# QModem 3.4.0 for OpenWrt 24.10.6 (`aarch64_cortex-a53`)

Precompiled packages and LuCI extensions for **OpenWrt 24.10.6** (`aarch64_cortex-a53` / `mediatek/filogic`, tested on **ZBT-Z8102AX**) with **Foxconn T77W968 / Dell DW5821e / Telit LN960A16** (`1bc7:1910`, QMI) support.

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

*Note: Ensure no other modem daemons (such as ModemManager) are occupying `/dev/ttyUSB*` ports.*

## Credits & License

- Based on [FUjr/QModem](https://github.com/FUjr/QModem) (licensed under **GPL-2.0**).
- Additional LuCI packages (`qmodem-t77w968-addon`, `luci-i18n-*`) in `packages/` are also distributed under **GPL-2.0** (see [LICENSE](LICENSE)).
