# QModem 3.4.0 for OpenWrt 24.10.6

Packages and LuCI **Status -> Cellular** dashboard (live signal chart, signal bars, Carrier Aggregation parser) for QModem with Foxconn T77W968 / Telit LN960A16 support.

## Packages

- qmodem, luci-app-qmodem-next
- qmodem-t77w968-addon (Status -> Cellular page, English)
- luci-i18n-qmodem-t77w968-addon-ru (Russian translation)

## Install

opkg update && opkg install jq bc uqmi luci-proto-qmi kmod-usb-net-qmi-wwan
opkg install /tmp/qmodem/*.ipk

## Setup

uci set qmodem.main.enable_dial='0' && uci commit qmodem
/etc/init.d/qmodem_init enable && /etc/init.d/qmodem_init restart
/usr/share/qmodem/modem_scan.sh scan
