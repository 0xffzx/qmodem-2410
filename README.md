# QModem 3.4.0 + Status Cellular View (OpenWrt 24.10.6)

OpenWrt 24.10.6 (`aarch64_cortex-a53` / `mediatek/filogic`) packages and LuCI extension for **QModem (`luci-app-qmodem-next` v3.4.0)** with **Foxconn T77W968 / Telit LN960A16 (`1bc7:1910`, QMI)** support.

## Packages

- **`qmodem`**, **`luci-app-qmodem-next`** — QModem core and LuCI web UI (built for OpenWrt 24.10.6 with `ln960a16` / `1bc7:1910` profile).
- **`tom_modem`**, **`ubus-at-daemon`**, **`modem_scan`** — modem discovery and `ubus` AT daemons.
- **`qmodem-smsd`**, **`libqmodem-sms`**, **`sms-tool_q`**, **`sms-forwarder-next`** — SMS tools and forwarding.
- **`qmodem-t77w968-addon`** (`packages/`) — standalone **Status → Cellular** view with live 5-min SVG signal chart (`RSRP`/`SINR`), signal bars, and Carrier Aggregation (CA) parser.

## Installation

### 1. Install Dependencies
```bash
opkg update
opkg install kmod-usb2 kmod-usb3 kmod-usb-serial kmod-usb-serial-option kmod-usb-serial-qualcomm \
  kmod-usb-net kmod-usb-acm kmod-usb-wdm kmod-usb-net-cdc-ether kmod-usb-net-cdc-mbim \
  kmod-usb-net-rndis kmod-usb-net-cdc-ncm kmod-usb-net-huawei-cdc-ncm \
  kmod-usb-net-qmi-wwan uqmi luci-proto-qmi \
  terminfo jq flock bc coreutils coreutils-stat xxd usbutils curl \
  ucode ucode-mod-ubus ucode-mod-uci libsodium libsqlite3-0
```

### 2. Install `.ipk` Bundle
Download the release archive, extract to `/tmp/qmodem/`, and run:
```bash
cd /tmp/qmodem && opkg install ./*.ipk
```

### 3. Configure QMI Interface & Start Services
```bash
uci delete network.modem 2>/dev/null
uci set network.modem=interface
uci set network.modem.proto='qmi'
uci set network.modem.device='/dev/cdc-wdm0'
uci set network.modem.apn='internet.yota'
uci set network.modem.auth='pap'
uci set network.modem.pdptype='ipv4'
uci set network.modem.metric='20'
uci set network.modem.mtu='1420'
uci commit network

uci set qmodem.main.enable_dial='0'
uci commit qmodem

/etc/init.d/qmodem_init enable && /etc/init.d/qmodem_init restart
/etc/init.d/ubus-at-daemon enable && /etc/init.d/ubus-at-daemon restart
/etc/init.d/qmodem-smsd enable && /etc/init.d/qmodem-smsd restart
/etc/init.d/rpcd restart && /etc/init.d/uhttpd restart

sleep 3 && /usr/share/qmodem/modem_scan.sh scan && sleep 10

uci set qmodem.1_1_1.enable_dial='0'
uci set qmodem.1_1_1.alias='Foxconn T77W968'
uci commit qmodem

ifup modem
```

## Build from Source

Run **Build QModem & Status Cellular Addon (OpenWrt 24.10.6)** in the **Actions** tab and download the `.ipk` artifact.
