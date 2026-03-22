# skk_set.cgi - Configuration Endpoint

## Overview

**Endpoint:** `/cgi-bin/skk_set.cgi`

**Purpose:** Primary configuration and data submission endpoint for all settings.

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

![WLAN Setup](/images/wlan_setup.png){.screenshot}

---

## Request Schema

### Required Parameters

| Parameter      | Type   | Required | Description                          |
| -------------- | ------ | -------- | ------------------------------------ |
| `mode_name`    | string | Yes      | Must be `"skk_set"`                  |
| `wl_link`      | string | Yes      | Wireless link index, typically `"0"` |
| `app`          | string | Yes      | Module name for the operation        |
| `<action>_set` | string | Yes      | Action to perform (varies by module) |

### Common `app` Parameter Values

| App Value             | Module          | Actions                                       |
| --------------------- | --------------- | --------------------------------------------- |
| `base`                | WLAN            | `save`                                        |
| `wlan`                | WLAN            | `save`                                        |
| `wan`                 | WAN             | `mod`, `save`                                 |
| `lan`                 | LAN             | `save`                                        |
| `reboot`              | System          | (no action parameter)                         |
| `default`             | System          | (factory reset)                               |
| `ovpn`                | OpenVPN         | `save`, `ovpn_genrsa`, `export_client_config` |
| `ddns`                | DDNS            | `add`                                         |
| `qos`                 | QoS             | `save`, `del_all`                             |
| `filter`              | Security        | `save`                                        |
| `mac_filter`          | Security        | `add`, `mod`, `del`                           |
| `portMapping`         | Port Forwarding | `add`, `mod`, `del`                           |
| `address_reservation` | DHCP            | `add`, `mod`, `del`                           |
| `tr069_config`        | TR-069          | `save`                                        |
| `sys_time`            | Time            | (no action parameter)                         |
| `passwd`              | Password        | `save`                                        |
| `backup`              | Backup          | (no action parameter)                         |
| `watchdog`            | Watchdog        | `save`                                        |
| `schedule`            | Schedule        | `add`, `mod`, `del`, `del_all`                |
| `easymesh`            | Mesh            | `save`, `add`                                 |
| `remote_access`       | Remote Access   | (no action parameter)                         |
| `iptv`                | IPTV            | `save`                                        |
| `igmp`                | IGMP            | `save`                                        |
| `vpn`                 | VPN             | `save`                                        |
| `diagnostic`          | Diagnose        | `start`, `stop`                               |
| `wps`                 | WPS             | `ap`, `mkpin`                                 |
| `mode`                | WLAN Mode       | `save`                                        |
| `multiple_ssid`       | Multiple SSID   | `save`                                        |
| `repeater`            | Repeater        | `save`                                        |
| `advance`             | Advanced        | `save`                                        |
| `upnp`                | UPnP            | `save`                                        |
| `modem`               | 4G Modem        | `save`                                        |
| `virtual`             | Virtual Server  | `add`, `mod`, `del`                           |
| `dmz`                 | DMZ             | `add`, `mod`, `del`                           |
| `remoteACL`           | Remote ACL      | (no action parameter)                         |
| `ipv6_configure`      | IPv6            | `save`                                        |
| `bridge`              | Bridge Mode     | (triggers reboot)                             |
| `update`              | Firmware Update | `update_set`                                  |
| `status`              | System Status   | (set language)                                |

---

## Example Requests

### Save WLAN Configuration

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "base",
    base_set: "save",
    ssid: "MyNetwork",
    ssid_enable: "1",
    channel: "6",
    encryption: "WPA2PSK",
    wpa_psk: "MyPassword",
  },
});
```

### Reboot Router

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "reboot",
  },
});
```

### Factory Reset

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "default",
  },
});
```

### Add Port Forwarding Rule

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "portMapping",
    virtual_set: "add",
    rule_index: "0",
    service_name: "HTTP",
    server_ip: "192.168.1.100",
    external_port: "80",
    internal_port: "80",
    protocol: "TCP",
    enable: "1",
  },
});
```

### Change Admin Password

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "passwd",
    passwd_set: "save",
    old_password: "admin",
    new_password: "newpassword123",
  },
});
```

### Generate OpenVPN RSA Key

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "ovpn",
    ovpn_set: "ovpn_genrsa",
  },
});
```

### Start Diagnostic

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "diagnostic",
    diagnostic_set: "start",
    diagnostic_type: "ping",
    target_host: "8.8.8.8",
  },
});
```

---

## Response Schema

### Response Values

| Response  | Meaning             | Action Required   |
| --------- | ------------------- | ----------------- |
| `SUCCESS` | Operation completed | None              |
| `LOCK`    | System busy         | Retry later       |
| `SETTING` | Async operation     | Poll `result.cgi` |
| `ERROR`   | Operation failed    | Check parameters  |

### Response Handling

```javascript
function handleResponse(data, successCallback, errorCallback) {
  if (data === "SUCCESS") {
    successCallback();
  } else if (data === "LOCK") {
    errorCallback("System busy, please try again later");
  } else if (data === "SETTING") {
    // Async operation - poll result.cgi
    pollForResult(successCallback, errorCallback);
  } else {
    errorCallback("Operation failed");
  }
}

function pollForResult(successCallback, errorCallback) {
  var count = 0;
  var timer = setInterval(function () {
    $.post("/cgi-bin/result.cgi", function (result) {
      if (result === "SUCCESS") {
        clearInterval(timer);
        successCallback();
      } else if (result === "LOCK" || result === "ERROR") {
        clearInterval(timer);
        errorCallback("Operation failed");
      }
      count++;
      if (count >= 60) {
        clearInterval(timer);
        errorCallback("Operation timeout");
      }
    });
  }, 1000);
}
```

---

## Usage in JavaScript Files

| File                  | Line    | App                   | Action        | Purpose                |
| --------------------- | ------- | --------------------- | ------------- | ---------------------- |
| `restart.js`          | 14      | `reboot`              | -             | Reboot router          |
| `reset.js`            | 16      | `default`             | -             | Factory reset          |
| `wlan_setup.js`       | 134     | `base`                | `save`        | Save WLAN settings     |
| `lan_setup.js`        | 351     | `lan`                 | `save`        | Save LAN settings      |
| `wan_setup.js`        | 363     | `wan`                 | `mod`         | Modify WAN settings    |
| `password.js`         | 36      | `passwd`              | `save`        | Change password        |
| `openvpn_client.js`   | 126     | `ovpn`                | -             | Save OpenVPN config    |
| `openvpn_server.js`   | 91      | `ovpn`                | `save`        | Save VPN server        |
| `openvpn_server.js`   | 112     | `ovpn`                | `ovpn_genrsa` | Generate RSA key       |
| `port_mapping.js`     | 221     | `virtual`             | `add`         | Add port forward       |
| `ip_mac_binding.js`   | 66      | `address_reservation` | `add`         | Add DHCP reservation   |
| `access_control.js`   | 62      | `mac_filter`          | `save`        | Save MAC filter        |
| `ddns.js`             | 119     | `ddns`                | `add`         | Save DDNS settings     |
| `qos.js`              | 88      | `qos`                 | `save`        | Save QoS settings      |
| `time_setting.js`     | 154     | `sys_time`            | -             | Save time settings     |
| `schedule_setting.js` | 142     | `schedule`            | `add`         | Add schedule           |
| `mesh.js`             | 153     | `easymesh`            | `save`        | Save mesh config       |
| `upgrade.js`          | 201     | `update`              | `update_set`  | Save update settings   |
| `tr069.js`            | 135     | `tr069_config`        | `save`        | Save TR-069 settings   |
| `bridge.js`           | 137     | `reboot`              | -             | Save bridge + reboot   |
| `backup.js`           | 14      | `backup`              | -             | Backup config          |
| `dial_up_log.js`      | 17      | `sys_log`             | `del_all`     | Clear logs             |
| `host_list.js`        | 261     | `qos`                 | `add`         | Add speed limit        |
| `wps.js`              | 62      | `wps`                 | `ap`          | WPS connect            |
| `wps.js`              | 93      | `wps`                 | `mkpin`       | Generate PIN           |
| `diagnose.js`         | 64      | `diagnostic`          | `start`       | Start diagnostic       |
| `watch_dog.js`        | 84      | `watchdog`            | `save`        | Save watchdog config   |
| `multiple_ssid.js`    | 131     | `multiple_ssid`       | `save`        | Save multiple SSID     |
| `repeater.js`         | 155     | `base`                | `save`        | Save repeater config   |
| `developer.js`        | 88      | `advance`             | `save`        | Save advanced settings |
| `remote_access.js`    | 183     | `remote_access`       | -             | Save remote access     |
| `vpn.js`              | 70      | `vpn`                 | `save`        | Save VPN passthrough   |
| `igmp.js`             | 53      | `igmp`                | `save`        | Save IGMP settings     |
| `iptv.js`             | 160     | `iptv`                | `save`        | Save IPTV settings     |
| `iptv_vlan.js`        | 197     | `iptv`                | `save`        | Save VLAN settings     |
| `rf_power.js`         | 68      | `advance`             | `save`        | Save RF power          |
| `wlan_mode.js`        | 380     | -                     | `save`        | Save WLAN mode         |
| `network_4g.js`       | 192     | `modem`               | `save`        | Save 4G settings       |
| `publicPlugin/lib.js` | Various | `status`              | -             | Set language           |

---

## Common Parameter Patterns

### Save Operations

```javascript
{
    mode_name: "skk_set",
    wl_link: "0",
    app: "<module>",
    <module>_set: "save",
    // Module-specific parameters
    param1: "value1",
    param2: "value2"
}
```

### Add/Modify/Delete Operations

```javascript
// Add
{
    mode_name: "skk_set",
    wl_link: "0",
    app: "portMapping",
    virtual_set: "add",
    rule_index: "0",
    // Rule parameters
}

// Modify
{
    mode_name: "skk_set",
    wl_link: "0",
    app: "portMapping",
    virtual_set: "mod",
    rule_index: "0",
    // Updated parameters
}

// Delete
{
    mode_name: "skk_set",
    wl_link: "0",
    app: "portMapping",
    virtual_set: "del",
    rule_index: "0"
}

// Delete All
{
    mode_name: "skk_set",
    wl_link: "0",
    app: "qos",
    qos_set: "del_all"
}
```

---

## Error Handling

| Condition            | Response | Recommended Action                |
| -------------------- | -------- | --------------------------------- |
| Not authenticated    | ERROR    | Redirect to login                 |
| Invalid parameters   | ERROR    | Validate input before submit      |
| System busy          | LOCK     | Retry after 5 seconds             |
| Async operation      | SETTING  | Poll result.cgi                   |
| Invalid app/action   | ERROR    | Check app and action values       |
| Conflicting settings | ERROR    | Check for configuration conflicts |

---

## Notes

1. **Session Required**: Must be authenticated via `login.cgi` before calling
2. **Async Operations**: Operations that take time return `SETTING` - poll `result.cgi`
3. **Reboot Operations**: Some operations (bridge mode, firmware update) trigger automatic reboot
4. **Validation**: Client-side validation is performed before submission
5. **Rate Limiting**: System returns `LOCK` when busy with other operations
6. **Configuration Persistence**: Changes are written to persistent storage immediately
7. **Multiple Radio Support**: `wl_link` parameter distinguishes 2.4GHz (0) and 5GHz (1)
