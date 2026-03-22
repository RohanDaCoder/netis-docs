# skk_get.cgi - Data Retrieval Endpoint

## Overview

**Endpoint:** `/cgi-bin/skk_get.cgi`

**Purpose:** Primary data retrieval endpoint for all configuration and status information.

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

![Router Info](/images/router_info.png){.screenshot}

---

## Request Schema

### Required Parameters

| Parameter   | Type   | Required | Description                            |
| ----------- | ------ | -------- | -------------------------------------- |
| `mode_name` | string | Yes      | Must be `"skk_get"`                    |
| `wl_link`   | string | Yes      | Wireless link index, typically `"0"`   |
| `app`       | string | No       | Module name to query (see table below) |

### Common `app` Parameter Values

| App Value        | Module     | Description                                  |
| ---------------- | ---------- | -------------------------------------------- |
| `routerState`    | System     | Router status, connection info, online hosts |
| `routerInfo`     | System     | Detailed router information                  |
| `wlan`           | Wireless   | WLAN configuration                           |
| `wan_lan`        | Network    | WAN/LAN configuration                        |
| `igmp`           | Network    | IGMP proxy/snoop settings                    |
| `ddns`           | Network    | DDNS settings and status                     |
| `vpn`            | Network    | VPN passthrough settings                     |
| `qos`            | QoS        | QoS configuration                            |
| `filter`         | Security   | IP/MAC/URL filter rules                      |
| `dhcpInfo`       | Network    | DHCP reservation list                        |
| `ovpn`           | VPN        | OpenVPN configuration                        |
| `tr069`          | Management | TR-069 CWMP settings                         |
| `upgrade`        | System     | Firmware version info                        |
| `time`           | System     | Time/NTP settings                            |
| `diagnostic`     | Tools      | Diagnostic tool results                      |
| `sys_log`        | System     | System/dial-up logs                          |
| `iptv`           | Network    | IPTV/VLAN settings                           |
| `portMapping`    | Network    | Port forwarding rules                        |
| `remoteACL`      | Security   | Remote access control list                   |
| `mode`           | Wireless   | WLAN mode configuration                      |
| `rebootSchedule` | System     | Reboot schedule list                         |
| `pingWatchdog`   | System     | Ping watchdog settings                       |
| `QRcode`         | Mobile     | QR code binding info                         |

---

## Example Requests

### Get Router Status

```javascript
$.ajax({
  url: "/cgi-bin/skk_get.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_get",
    wl_link: "0",
    app: "routerState",
  },
});
```

### Get WLAN Configuration

```javascript
$.ajax({
  url: "/cgi-bin/skk_get.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_get",
    wl_link: "0",
    app: "wlan",
  },
});
```

### Get OpenVPN Settings

```javascript
$.ajax({
  url: "/cgi-bin/skk_get.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_get",
    wl_link: "0",
    app: "ovpn",
  },
});
```

---

## Response Schema

### Format

Responses are returned as plain text with key-value pairs:

```
key1=value1
key2=value2
key3=value1;value2;value3
list=item1;item2;item3
```

### Common Response Keys

| Key                | Description                    |
| ------------------ | ------------------------------ |
| `SUCCESS`          | Request completed successfully |
| `ERROR`            | Request failed                 |
| `LOCK`             | System busy                    |
| `hostname`         | Router hostname                |
| `wan_ip`           | WAN IP address                 |
| `lan_ip`           | LAN IP address                 |
| `uptime`           | System uptime                  |
| `firmware_version` | Current firmware version       |
| `ssid`             | Wireless SSID                  |
| `channel`          | Wireless channel               |
| `encryption`       | Security mode                  |

### List Format

Multiple items are separated by semicolons:

```
hosts=192.168.1.2;192.168.1.3;192.168.1.4
ssids=Main_2.4G;Guest_2.4G;Main_5G;Guest_5G
```

---

## Example Response

### Router State Response

```
hostname=MyRouter
wan_ip=203.0.113.45
wan_gateway=203.0.113.1
lan_ip=192.168.1.1
uptime=86400
firmware_version=1.2.3
connection_status=connected
isp_name=Example ISP
online_hosts=3
host_list=AA:BB:CC:DD:EE:01|192.168.1.2|Device1;AA:BB:CC:DD:EE:02|192.168.1.3|Device2
```

### WLAN Configuration Response

```
ssid=MyNetwork
ssid_enable=1
channel=6
channel_width=20
mode=11bgn
encryption=WPA2PSK
wpa_psk=MyPassword
max_clients=32
guest_enable=0
```

---

## Usage in JavaScript Files

| File                | Line | App Parameter | Purpose               |
| ------------------- | ---- | ------------- | --------------------- |
| `index.js`          | 29   | `routerState` | Get router status     |
| `router_info.js`    | 16   | `routerInfo`  | Get router details    |
| `wlan_setup.js`     | 19   | `wlan`        | Get WLAN config       |
| `lan_setup.js`      | 33   | `wan_lan`     | Get LAN/DHCP settings |
| `wan_setup.js`      | 16   | `wan_lan`     | Get WAN config        |
| `network_4g.js`     | 31   | -             | Get 4G settings       |
| `ddns.js`           | 18   | `ddns`        | Get DDNS config       |
| `openvpn_client.js` | 17   | `ovpn`        | Get OpenVPN config    |
| `access_control.js` | 17   | `filter`      | Get filter rules      |
| `ip_mac_binding.js` | 17   | `dhcpInfo`    | Get DHCP reservations |
| `host_list.js`      | 17   | `routerState` | Get connected hosts   |
| `dial_up_log.js`    | 47   | `sys_log`     | Get system logs       |
| `upgrade.js`        | 18   | `upgrade`     | Get firmware info     |
| `time_setting.js`   | 19   | `time`        | Get time settings     |
| `diagnose.js`       | 16   | `diagnostic`  | Get diagnostics       |

---

## Response Handling Pattern

```javascript
function getRouterState() {
  $.ajax({
    url: "/cgi-bin/skk_get.cgi",
    method: "POST",
    dataType: "text",
    data: {
      mode_name: "skk_get",
      wl_link: "0",
      app: "routerState",
    },
  })
    .done(function (data) {
      if (data.indexOf("SUCCESS") !== -1 || data.indexOf("ERROR") === -1) {
        // Parse key=value pairs
        var lines = data.split("\n");
        var result = {};
        lines.forEach(function (line) {
          var parts = line.split("=");
          if (parts.length === 2) {
            result[parts[0]] = parts[1];
          }
        });
        // Use result object
        console.log(result.wan_ip);
      }
    })
    .fail(function (xhr, status, error) {
      console.error("Request failed:", error);
    });
}
```

---

## Error Handling

| Condition             | Response       | Recommended Action        |
| --------------------- | -------------- | ------------------------- |
| Not authenticated     | Empty or ERROR | Redirect to login         |
| Invalid app parameter | ERROR          | Check app parameter value |
| System busy           | LOCK           | Retry after delay         |
| Invalid wl_link       | ERROR          | Use "0" for single radio  |

---

## Notes

1. **Session Required**: Must be authenticated via `login.cgi` before calling
2. **Empty app parameter**: Some modules call without `app` parameter for general status
3. **Multiple radios**: `wl_link` can be "0" (2.4GHz) or "1" (5GHz) for dual-band routers
4. **Caching**: Responses are not cached; each request queries current state
5. **Rate limiting**: No explicit rate limiting detected, but excessive polling may cause LOCK responses
