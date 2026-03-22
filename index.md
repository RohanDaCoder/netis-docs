---
layout: doc
---

# Netis NC21 CGI API Documentation

Comprehensive documentation for all CGI endpoints discovered in the Netis NC21 router web interface.

![Device Icon](/images/device_icon.png){.hero-image}

## Overview

The Netis NC21 web interface uses a CGI-based API architecture with **14 unique endpoints** across **58 JavaScript modules**. The API follows a simple key-value text-based protocol for most operations.

![Backup Interface](/images/backup.png){.screenshot}

## Quick Reference

| Endpoint                                            | Method           | Purpose                          |
| --------------------------------------------------- | ---------------- | -------------------------------- |
| [`skk_get.cgi`](./docs/skk_get_cgi)                 | POST             | Primary data retrieval           |
| [`skk_set.cgi`](./docs/skk_set_cgi)                 | POST             | Primary configuration submission |
| [`login.cgi`](./docs/authentication)                | POST             | User authentication              |
| [`login_exit.cgi`](./docs/authentication)           | POST             | User logout                      |
| [`upload_fw.cgi`](./docs/file_upload_endpoints)     | POST (multipart) | Firmware upload                  |
| [`upload_config.cgi`](./docs/file_upload_endpoints) | POST (multipart) | Config restore                   |
| [`upload_ovpn.cgi`](./docs/file_upload_endpoints)   | POST (multipart) | OpenVPN config upload            |
| [`update.cgi`](./docs/system_endpoints)             | POST             | Firmware update check/download   |
| [`result.cgi`](./docs/system_endpoints)             | POST             | Async operation polling          |
| [`skk_survey.cgi`](./docs/wireless_endpoints)       | POST             | WiFi network scan                |
| [`Lte_scanMode.cgi`](./docs/lte_endpoints)          | POST             | 4G network scan                  |
| [`cancelRoaming.cgi`](./docs/lte_endpoints)         | POST             | Cancel 4G scan                   |
| [`Lte_operBind.cgi`](./docs/lte_endpoints)          | POST             | 4G operator binding              |
| [SMS Endpoints](./docs/sms_endpoints)               | POST             | SMS operations                   |

## Architecture

### Request Pattern

```javascript
$.ajax({
  url: "/cgi-bin/skk_get.cgi",
  dataType: "text",
  data: {
    mode_name: "skk_get",
    wl_link: "0",
    app: "moduleName",
  },
});
```

### Response Format

Most endpoints return plain text responses:

| Response    | Meaning                                         |
| ----------- | ----------------------------------------------- |
| `SUCCESS`   | Operation completed successfully                |
| `LOCK`      | System busy, try again later                    |
| `SETTING`   | Async operation in progress (poll `result.cgi`) |
| `ERROR`     | Operation failed                                |
| `key=value` | Data response (key-value pairs)                 |

### Async Operation Handling

When `skk_set.cgi` returns `SETTING`, the client polls `result.cgi`:

```javascript
// Poll every 1 second, max 60 attempts
var pollCount = 0;
var pollTimer = setInterval(function () {
  $.post("/cgi-bin/result.cgi", function (data) {
    if (data === "SUCCESS") {
      clearInterval(pollTimer);
      // Handle success
    }
    pollCount++;
    if (pollCount >= 60) {
      clearInterval(pollTimer);
      // Handle timeout
    }
  });
}, 1000);
```

## Security Considerations

1. **Authentication**: Session-based, established via `login.cgi`
2. **Password Encoding**: Base64 only (not encrypted)
3. **CSRF Protection**: None detected
4. **Session Parameters**: `rid` and `phoneId` for remote access

## Router Features

### Access Control

![Access Control](/images/access_control.png){.screenshot}

### Bridge Mode

![Bridge Mode](/images/bridge.png){.screenshot}

### DDNS

![DDNS](/images/ddns.png){.screenshot}

### Developer Settings

![Developer](/images/developer.png){.screenshot}

### Diagnose Tools

![Diagnose](/images/diagnose.png){.screenshot}

## Modules Using CGI API

| Module        | File                                     | Primary Endpoints                               |
| ------------- | ---------------------------------------- | ----------------------------------------------- |
| System Status | `index.js`                               | `skk_get.cgi` (routerState)                     |
| WLAN Setup    | `wlan_setup.js`                          | `skk_get.cgi`, `skk_set.cgi`                    |
| 4G/LTE        | `network_4g.js`                          | `skk_get.cgi`, LTE endpoints                    |
| OpenVPN       | `openvpn_client.js`, `openvpn_server.js` | `skk_get.cgi`, `skk_set.cgi`, `upload_ovpn.cgi` |
| SMS           | `sms.js`                                 | SMS endpoints                                   |
| Network       | `lan_setup.js`, `wan_setup.js`           | `skk_get.cgi`, `skk_set.cgi`                    |
| Security      | `access_control.js`, `ip_mac_binding.js` | `skk_get.cgi`, `skk_set.cgi`                    |

## Documentation Navigation

- [**Core API**](./docs/skk_get_cgi) - Data retrieval and configuration endpoints
- [**Authentication**](./docs/authentication) - Login/logout and session management
- [**File Upload**](./docs/file_upload_endpoints) - Firmware and config upload APIs
- [**Wireless**](./docs/wireless_endpoints) - WiFi scanning and configuration
- [**LTE/4G**](./docs/lte_endpoints) - Network operations and SMS API
