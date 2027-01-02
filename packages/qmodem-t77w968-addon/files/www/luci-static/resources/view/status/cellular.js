'use strict';
'require view';
'require rpc';
'require poll';

var callInfo = rpc.declare({ object: 'qmodem', method: 'info', params: ['config_section'], expect: {'': {}} });
var callUci = rpc.declare({ object: 'uci', method: 'get', params: ['config', 'type'], expect: {'values': {}} });
var callNetDump = rpc.declare({ object: 'network.interface', method: 'dump', expect: {'interface': []} });

return view.extend({
    curSec: null,
    hist: [],
    load: function() {
        return callUci('qmodem', 'modem-device').then(function(d) {
            var list = Object.values(d || {});
            var sec = (list[0] && list[0]['.name']) || Object.keys(d || {})[0] || '';
            return Promise.all([ list, sec ? L.resolveDefault(callInfo(sec), {}) : {}, L.resolveDefault(callNetDump(), []), sec ]);
        });
    },
    renderBar: function(it) {
        var raw = String(it.value).trim().split(/\s+/)[0];
        var val = parseFloat(raw);
        var min = parseFloat(it.min_value !== undefined ? it.min_value : -140);
        var max = parseFloat(it.max_value !== undefined ? it.max_value : -44);
        if (isNaN(val) || isNaN(min) || isNaN(max) || max <= min) return String(it.value);
        var pct = Math.max(3, Math.min(100, Math.round(((val - min) / (max - min)) * 100)));
        var color = pct >= 65 ? '#2ecc71' : (pct >= 35 ? '#3498db' : '#e67e22');
        var label = val + (it.unit ? (' / ' + max + ' ' + it.unit) : (' / ' + max));
        return E('div', { 'style': 'position:relative;width:100%;max-width:460px;height:22px;background:rgba(128,128,128,0.22);border-radius:4px;overflow:hidden;' }, [
            E('div', { 'style': 'width:' + pct + '%;height:100%;background:' + color + ';transition:width 0.4s;' }),
            E('div', { 'style': 'position:absolute;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.8);' }, label)
        ]);
    },
    renderChart: function() {
        var w = 680, h = 130, pad = 28;
        var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:760px;height:140px;background:rgba(128,128,128,0.08);border:1px solid rgba(128,128,128,0.25);border-radius:6px;">';
        svg += '<line x1="' + pad + '" y1="20" x2="' + (w - 10) + '" y2="20" stroke="rgba(128,128,128,0.2)" stroke-dasharray="3,3"/>';
        svg += '<line x1="' + pad + '" y1="' + (h / 2) + '" x2="' + (w - 10) + '" y2="' + (h / 2) + '" stroke="rgba(128,128,128,0.2)" stroke-dasharray="3,3"/>';
        svg += '<line x1="' + pad + '" y1="' + (h - 20) + '" x2="' + (w - 10) + '" y2="' + (h - 20) + '" stroke="rgba(128,128,128,0.2)" stroke-dasharray="3,3"/>';
        if (this.hist.length > 1) {
            var ptsRsrp = [], ptsSinr = [], step = (w - pad - 15) / 59;
            for (var i = 0; i < this.hist.length; i++) {
                var x = (pad + i * step).toFixed(1);
                var rNorm = Math.max(0, Math.min(1, (this.hist[i].rsrp - (-130)) / (-50 - (-130))));
                var sNorm = Math.max(0, Math.min(1, (this.hist[i].sinr - (-10)) / (30 - (-10))));
                ptsRsrp.push(x + ',' + (h - 20 - rNorm * (h - 40)).toFixed(1));
                ptsSinr.push(x + ',' + (h - 20 - sNorm * (h - 40)).toFixed(1));
            }
            svg += '<polyline fill="none" stroke="#3498db" stroke-width="2.2" points="' + ptsRsrp.join(' ') + '"/>';
            svg += '<polyline fill="none" stroke="#2ecc71" stroke-width="2.2" points="' + ptsSinr.join(' ') + '"/>';
        }
        var last = this.hist[this.hist.length - 1];
        var legend = last ? ('RSRP: ' + last.rsrp + ' dBm (blue)   |   SINR: ' + last.sinr + ' dB (green)') : _('Collecting data...');
        svg += '<text x="' + (pad + 4) + '" y="14" fill="currentColor" font-size="11" font-weight="bold">' + legend + '</text>';
        svg += '</svg>';
        var div = E('div', {});
        div.innerHTML = svg;
        return div;
    },
    build: function(info, ifaces, dev) {
        var items = (info && info.modem_info) || [];
        var groups = {}, order = [], rsrpVal = null, sinrVal = null;
        items.forEach(function(it) {
            if (!it || it.value === undefined || it.value === null || it.value === '') return;
            var cls = it.class || it.class_origin || _('General Info');
            if (!groups[cls]) { groups[cls] = []; order.push(cls); }
            groups[cls].push(it);
            var k = String(it.key || '').toLowerCase();
            var num = parseFloat(String(it.value).trim().split(/\s+/)[0]);
            if (k.indexOf('rsrp') !== -1 && !isNaN(num)) rsrpVal = num;
            if (k.indexOf('sinr') !== -1 && !isNaN(num)) sinrVal = num;
        });
        var rank = function(name) {
            var s = String(name).toLowerCase();
            if (s.indexOf("general") !== -1) return 10;
            if (s.indexOf("base") !== -1) return 15;
            if (s.indexOf("sim") !== -1) return 20;
            if (s.indexOf("carrier aggregation") !== -1) return 30;
            if (s.indexOf("primary") !== -1 || s.indexOf("pcc") !== -1) return 40;
            if (s.indexOf("secondary") !== -1 || s.indexOf("scell") !== -1) return 41;
            if (s.indexOf("network") !== -1 && s.indexOf("mimo") !== -1) return 50;
            return 35;
        };
        order.sort(function(a, b) {
            var ra = rank(a), rb = rank(b);
            return ra !== rb ? (ra - rb) : a.localeCompare(b);
        });
        if (rsrpVal !== null || sinrVal !== null) {
            this.hist.push({ rsrp: rsrpVal !== null ? rsrpVal : -100, sinr: sinrVal !== null ? sinrVal : 0 });
            if (this.hist.length > 60) this.hist.shift();
        }
        var net = (ifaces || []).find(function(x) {
            return (x.interface === 'modem_4' || x.interface === 'modem' || (dev && x.interface === dev.network)) && x.up && x['ipv4-address'] && x['ipv4-address'][0];
        }) || (ifaces || []).find(function(x) { return x.proto === 'qmi' || x.proto === 'mbim'; });
        var ip = (net && net['ipv4-address'] && net['ipv4-address'][0]) ? (net['ipv4-address'][0].address + '/' + net['ipv4-address'][0].mask) : '—';
        var up = (net && net.uptime) ? (Math.floor(net.uptime/3600)+'h '+Math.floor((net.uptime%3600)/60)+'m '+(net.uptime%60)+'s') : '—';
        var wrap = E('div', {});
        wrap.appendChild(E('h3', {}, _('Signal History (5 min)')));
        wrap.appendChild(this.renderChart());
        var netTbl = E('table', { 'class': 'table' }, [
            E('tr', { 'class': 'tr' }, [ E('td', { 'class': 'td left', 'style': 'width:35%;font-weight:bold' }, _('Modem')), E('td', { 'class': 'td left' }, (dev && (dev.alias || dev.name)) || _('Auto-detect')) ]),
            E('tr', { 'class': 'tr' }, [ E('td', { 'class': 'td left', 'style': 'width:35%;font-weight:bold' }, _('IPv4 Address')), E('td', { 'class': 'td left' }, ip) ]),
            E('tr', { 'class': 'tr' }, [ E('td', { 'class': 'td left', 'style': 'width:35%;font-weight:bold' }, _('Uptime')), E('td', { 'class': 'td left' }, up) ])
        ]);
        wrap.appendChild(E('h3', { 'style': 'margin-top:16px' }, _('Network Interface')));
        wrap.appendChild(netTbl);
        var self = this;
        var itemRank = function(it) {
            var k = String(it.key || it.full_name || "").toLowerCase();
            if (k.indexOf("ca summary") !== -1 || k.indexOf("carrier aggregation") !== -1) return 10;
            if (k.indexOf("primary") !== -1 || k.indexOf("pcc") !== -1) return 20;
            if (k.indexOf("secondary") !== -1 || k.indexOf("scell") !== -1) return 30;
            if (k.indexOf("network") !== -1 && k.indexOf("mimo") !== -1) return 40;
            return 50;
        };
        order.forEach(function(cls) {
            groups[cls].sort(function(a, b) {
                var ra = itemRank(a), rb = itemRank(b);
                return ra !== rb ? (ra - rb) : String(a.key || "").localeCompare(String(b.key || ""));
            });
            var isSim = String(cls).toLowerCase().indexOf('sim') !== -1; var collapsed = false; try { collapsed = isSim && (window.localStorage.getItem('qm_sim_collapsed') === '1'); } catch (e) {} var t = E('table', { 'class': 'table', 'style': collapsed ? 'display:none;' : '' });
            groups[cls].forEach(function(it) {
                var cellContent = (it.type === 'progress_bar' || it.min_value !== undefined)
                    ? self.renderBar(it)
                    : (String(it.value) + (it.unit && String(it.value).indexOf(it.unit) === -1 ? (' ' + it.unit) : ''));
                t.appendChild(E('tr', { 'class': 'tr' }, [
                    E('td', { 'class': 'td left', 'style': 'width:35%;font-weight:bold' }, _(it.full_name || it.key)),
                    E('td', { 'class': 'td left' }, cellContent)
                ]));
            });
            if (isSim) { var titleTxt = _(cls); var isRu = (titleTxt !== cls); var txtExpand = isRu ? '\u0440\u0430\u0437\u0432\u0435\u0440\u043d\u0443\u0442\u044c' : 'expand'; var txtCollapse = isRu ? '\u0441\u0432\u0435\u0440\u043d\u0443\u0442\u044c' : 'collapse'; var arrow = E('span', { 'style': 'display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:4px;background:rgba(128,128,128,0.16);font-size:11px;transition:transform 0.2s ease;transform:' + (collapsed ? 'rotate(-90deg)' : 'rotate(0deg)') }, '\u25be'); var badge = E('span', { 'style': 'margin-left:auto;font-size:11px;font-weight:normal;opacity:0.75;padding:2px 8px;border-radius:10px;background:rgba(128,128,128,0.14);' }, collapsed ? txtExpand : txtCollapse); var hdr = E('h3', { 'style': 'margin-top:16px;margin-bottom:' + (collapsed ? '8px' : '6px') + ';cursor:pointer;user-select:none;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:6px;background:rgba(128,128,128,0.08);border:1px solid rgba(128,128,128,0.2);transition:background 0.15s ease;', 'title': isRu ? '\u041d\u0430\u0436\u043c\u0438\u0442\u0435, \u0447\u0442\u043e\u0431\u044b \u0441\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u0438\u043b\u0438 \u0440\u0430\u0437\u0432\u0435\u0440\u043d\u0443\u0442\u044c' : 'Click to collapse or expand' }, [ arrow, E('span', {}, titleTxt), badge ]); hdr.addEventListener('mouseenter', function() { hdr.style.background = 'rgba(128,128,128,0.15)'; }); hdr.addEventListener('mouseleave', function() { hdr.style.background = 'rgba(128,128,128,0.08)'; }); hdr.addEventListener('click', function() { var next = t.style.display !== 'none'; t.style.display = next ? 'none' : ''; arrow.style.transform = next ? 'rotate(-90deg)' : 'rotate(0deg)'; badge.textContent = next ? txtExpand : txtCollapse; hdr.style.marginBottom = next ? '8px' : '6px'; try { window.localStorage.setItem('qm_sim_collapsed', next ? '1' : '0'); } catch (e) {} }); wrap.appendChild(hdr); } else { wrap.appendChild(E('h3', { 'style': 'margin-top:16px' }, _(cls))); }
            wrap.appendChild(t);
        });
        return wrap;
    },
    render: function(data) {
        var self = this, list = data[0] || [];
        this.curSec = data[3];
        var box = E('div', { 'id': 'cell-live' }, this.build(data[1], data[2], list.find(function(x){ return x['.name'] === self.curSec; })));
        var header = [ E('h2', {}, _('Cellular')), E('div', { 'class': 'cbi-map-descr' }, _('Dynamic monitoring of the active cellular modem (updates every 5 sec).')) ];
        if (list.length > 1) {
            var sel = E('select', { 'class': 'cbi-input-select', 'style': 'margin-bottom:12px' }, list.map(function(d) {
                return E('option', { 'value': d['.name'] }, d.alias || d.name || d['.name']);
            }));
            sel.addEventListener('change', function() { self.curSec = sel.value; self.hist = []; });
            header.push(sel);
        }
        poll.add(function() {
            if (!self.curSec) return;
            var dev = list.find(function(x){ return x['.name'] === self.curSec; });
            return Promise.all([ L.resolveDefault(callInfo(self.curSec), {}), L.resolveDefault(callNetDump(), []) ]).then(function(r) {
                box.innerHTML = '';
                box.appendChild(self.build(r[0], r[1], dev));
            });
        }, 5);
        return E('div', { 'class': 'cbi-map' }, header.concat([box]));
    },
    handleSaveApply: null, handleSave: null, handleReset: null
});
