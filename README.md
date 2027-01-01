# QModem 3.4.0 + Панель «Сотовая сеть» для OpenWrt 24.10.6

Готовый набор пакетов и исходный код дополнения **`qmodem-t77w968-addon`** для перехода с `ModemManager` на **QModem (`luci-app-qmodem-next` v3.4.0)** на роутерах **OpenWrt 24.10.6** (`aarch64_cortex-a53`, проверено на **ZBT-Z8102AX** с модемом **Foxconn T77W968 / Dell DW5821e** в режиме **Telit LN960A16 `1bc7:1910`**, протокол QMI).

---

## Возможности и состав сборки

### 1. Пакеты QModem v3.4.0 (собраны под OpenWrt 24.10.6)
Все пакеты скомпилированы через **OpenWrt SDK 24.10.6 (`mediatek/filogic`)** под системные библиотеки ветки 24.10 (`libubus20250102`, `libubox20240329`, `libuci20250120`):
- **`qmodem`** — ядро управления модемами. В процессе сборки добавлена поддержка профиля `ln960a16` (`1bc7:1910`) и удалены жёсткие зависимости от проприетарных модулей `kmod-qmi_wwan_q/f/s` (используется встроенный драйвер ядра `kmod-usb-net-qmi-wwan`).
- **`luci-app-qmodem-next`** — основной веб-интерфейс QModem на JavaScript (мониторинг, SMS, переадресация, выбор частотных диапазонов Band Lock, веб-терминал AT).
- **`tom_modem`, `ubus-at-daemon`, `modem_scan`** — демоны опроса портов и обмена AT-командами через `ubus`.
- **`qmodem-smsd`, `libqmodem-sms`, `sms-tool_q`, `sms-forwarder-next`** — приём, отправка и переадресация SMS-сообщений.

### 2. Дополнение `qmodem-t77w968-addon` (исходники в `packages/`)
Полностью автономный пакет (не модифицирует и не удаляет системные файлы при установке или удалении):
- Добавляет в главное меню OpenWrt раздел **Статус → Сотовая сеть** (`/www/luci-static/resources/view/status/cellular.js`).
- **Живой SVG-график сигнала** в реальном времени (история `RSRP` и `SINR` за последние 5 минут с автообновлением каждые 5 секунд).
- **Цветные шкалы уровня сигнала** (`RSRP`, `RSRQ`, `RSSI`, `SINR`).
- **Встроенный парсер агрегации несущих (CA)** для модемов Foxconn T77W968 / Telit LN960A16 с автоматическим переводом диапазонов в мегагерцы (например: `LTE-A (3CA): B3 (1800 МГц) + B1 (2100 МГц) + B8 (900 МГц) — Итого 25 МГц`) и детализацией каждой несущей (`PCC` и `SCell1..4`).
- Поддерживает автоматическое переключение при наличии нескольких модемов.

---

## Структура репозитория

```text
├── .github/workflows/build.yml                  # Автосборка всех пакетов через OpenWrt SDK 24.10.6
├── packages/qmodem-t77w968-addon/               # Исходный код аддона в формате OpenWrt feed
│   ├── Makefile
│   └── files/
│       ├── usr/share/luci/menu.d/luci-app-qmodem-status.json
│       └── www/luci-static/resources/view/status/cellular.js
└── README.md
```

---

## Пошаговая установка на роутер (OpenWrt 24.10.6)

> **Важно:** выполняйте шаги строго по порядку — сначала скачиваются все зависимости и пакеты локально в память роутера, и только потом удаляется `ModemManager`, чтобы вы не остались без интернета.

### Шаг 1. Предварительная установка зависимостей из репозитория OpenWrt
Подключитесь к роутеру по SSH и выполните:

```bash
mkdir -p /root/qmodem_offline/deps && cd /root/qmodem_offline/deps
opkg update
for pkg in kmod-usb2 kmod-usb3 kmod-usb-serial kmod-usb-serial-option kmod-usb-serial-qualcomm \
           kmod-usb-net kmod-usb-acm kmod-usb-wdm kmod-usb-net-cdc-ether kmod-usb-net-cdc-mbim \
           kmod-usb-net-rndis kmod-usb-net-cdc-ncm kmod-usb-net-huawei-cdc-ncm \
           terminfo jq flock bc coreutils coreutils-stat xxd usbutils curl \
           ucode ucode-mod-ubus ucode-mod-uci libsodium libsqlite3-0; do
    opkg list-installed | grep -q "^\${pkg} " || opkg download "\$pkg"
done
opkg install /root/qmodem_offline/deps/*.ipk
```

### Шаг 2. Загрузка собранных `.ipk` пакетов на роутер
Скачайте архив с `.ipk` пакетами из раздела **Releases** (или из артефакта **GitHub Actions**), распакуйте и загрузите все `.ipk` файлы в папку `/root/qmodem_offline/` на роутере (через `scp` или WinSCP).

### Шаг 3. Удаление ModemManager и конфликтующих AT-утилит
Остановите и удалите `ModemManager` (а также `modeminfo` / `modemdata`, если они установлены, чтобы исключить конфликт за AT-порты `/dev/ttyUSB0` и `/dev/ttyUSB1`):

```bash
/etc/init.d/modemmanager stop 2>/dev/null
/etc/init.d/modemmanager disable 2>/dev/null
opkg remove --force-depends luci-proto-modemmanager modemmanager luci-app-mmconfig \
  luci-app-modemdata modemdata luci-i18n-modemdata-ru \
  luci-app-modeminfo modeminfo luci-i18n-modeminfo-ru
```

### Шаг 4. Установка QModem и `qmodem-t77w968-addon`
```bash
cd /root/qmodem_offline
opkg install ./*.ipk
```

### Шаг 5. Настройка сетевого интерфейса QMI (без конфликта дозвона)
Чтобы сохранить существующую привязку к зоне фаервола `wan`, метрику маршрутизации и работу VPN / Passwall, поднятие QMI-сессии выполняется штатным интерфейсом `network.modem`, а встроенный автодозвон в QModem отключается:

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
```
*(Подставьте свой `apn` и тип авторизации при использовании другого оператора.)*

### Шаг 6. Запуск служб и регистрация модема
```bash
/etc/init.d/qmodem_init enable && /etc/init.d/qmodem_init restart
/etc/init.d/ubus-at-daemon enable && /etc/init.d/ubus-at-daemon restart
/etc/init.d/qmodem-smsd enable && /etc/init.d/qmodem-smsd restart
/etc/init.d/rpcd restart && /etc/init.d/uhttpd restart

sleep 3 && /usr/share/qmodem/modem_scan.sh scan && sleep 10

uci set qmodem.1_1_1.enable_dial='0'
uci set qmodem.1_1_1.alias='Foxconn T77W968 (DW5821e)'
uci commit qmodem

ifup modem
```

После выполнения обновите страницу веб-интерфейса LuCI (`Ctrl + F5`):
- В разделе **Статус → Сотовая сеть** откроется дашборд с графиком сигнала и агрегацией несущих.
- В разделе **Modem → QModem** доступны настройки частотных диапазонов (Band Lock), работа с SMS и AT-терминал.

---

## Самостоятельная пересборка

Чтобы пересобрать пакеты под свежую версию `FUjr/QModem` или после изменения файлов в `packages/`:
1. Перейдите во вкладку **Actions** репозитория.
2. Выберите **Build QModem & Status Cellular Addon (OpenWrt 24.10.6)** и нажмите **Run workflow**.
3. Скачайте готовый архив `.ipk` из блока **Artifacts** внизу страницы завершённой сборки.
