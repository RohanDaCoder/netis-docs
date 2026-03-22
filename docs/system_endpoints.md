# System Endpoints

## Overview

Two endpoints handle system-level operations:

| Endpoint              | Method | Purpose                        |
| --------------------- | ------ | ------------------------------ |
| `/cgi-bin/update.cgi` | POST   | Firmware update check/download |
| `/cgi-bin/result.cgi` | POST   | Async operation polling        |

![Schedule Setting](/images/schedule_setting.png){.hero-image}

---

## update.cgi

### Overview

**Endpoint:** `/cgi-bin/update.cgi`

**Purpose:** Check for and download firmware updates from the vendor server

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/upgrade.js` (Line 227)

---

### Request Schema

| Parameter    | Type    | Required | Description                         |
| ------------ | ------- | -------- | ----------------------------------- |
| `update_act` | integer | Yes      | Action: `0` = check, `1` = download |
| `wl_link`    | integer | Yes      | Wireless link index, typically `0`  |

### Request Example

#### Check for Updates

```javascript
$.ajax({
  url: "/cgi-bin/update.cgi",
  method: "POST",
  dataType: "text",
  data: {
    update_act: 0,
    wl_link: 0,
  },
});
```

#### Download Update

```javascript
$.ajax({
  url: "/cgi-bin/update.cgi",
  method: "POST",
  dataType: "text",
  data: {
    update_act: 1,
    wl_link: 0,
  },
});
```

---

### Response Schema

| Response           | Meaning                  | Action                |
| ------------------ | ------------------------ | --------------------- |
| `ok`               | Update complete          | Reboot device         |
| `busy`             | System busy              | Retry later           |
| `latest`           | Already latest version   | No action needed      |
| `download_success` | Downloaded, will install | Wait for install      |
| `error_notexist`   | No update found          | No action             |
| `error_version`    | Version error            | Check current version |
| `error_nointernet` | No internet connection   | Check WAN             |
| `error_timeout`    | Server timeout           | Retry later           |
| `error_unknow`     | Unknown error            | Retry later           |

### Response Handling

```javascript
function checkForUpdate() {
  $.ajax({
    url: "/cgi-bin/update.cgi",
    method: "POST",
    dataType: "text",
    data: {
      update_act: 0,
      wl_link: 0,
    },
  }).done(function (data) {
    switch (data) {
      case "latest":
        show_message("Already using latest version");
        break;
      case "error_notexist":
        show_message("No update available");
        break;
      case "error_nointernet":
        show_message("No internet connection");
        break;
      case "error_timeout":
        show_message("Update server timeout");
        break;
      default:
        // Update available
        show_message("New version available");
        enableDownloadButton();
    }
  });
}

function downloadUpdate() {
  $.ajax({
    url: "/cgi-bin/update.cgi",
    method: "POST",
    dataType: "text",
    data: {
      update_act: 1,
      wl_link: 0,
    },
  }).done(function (data) {
    switch (data) {
      case "download_success":
        show_message("Download complete, installing...");
        // Wait for installation
        setTimeout(function () {
          window.location.href = "login.html";
        }, 120000);
        break;
      case "ok":
        show_message("Update complete, rebooting...");
        setTimeout(function () {
          window.location.href = "login.html";
        }, 60000);
        break;
      case "busy":
        show_message("System busy, try again later");
        break;
      default:
        show_message("Update failed: " + data);
    }
  });
}
```

---

### Update Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Router    │     │   Vendor    │
│   Browser   │     │   (JS)      │     │   (CGI)     │     │   Server    │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │                    │
       │  1. Click Check   │                    │                    │
       │──────────────────>│                    │                    │
       │                   │                    │                    │
       │                   │  2. POST update.cgi│                    │
       │                   │  (update_act=0)    │                    │
       │                   │───────────────────>│                    │
       │                   │                    │                    │
       │                   │                    │  3. Query server   │
       │                   │                    │───────────────────>│
       │                   │                    │                    │
       │                   │                    │  4. Version info   │
       │                   │                    │<───────────────────│
       │                   │                    │                    │
       │                   │  5. "latest" or    │                    │
       │                   │  "error_notexist"  │                    │
       │                   │<───────────────────│                    │
       │                   │                    │                    │
       │  6. Show result   │                    │                    │
       │<──────────────────│                    │                    │
       │                   │                    │                    │
       │  7. Click Download│                    │                    │
       │──────────────────>│                    │                    │
       │                   │                    │                    │
       │                   │  8. POST update.cgi│                    │
       │                   │  (update_act=1)    │                    │
       │                   │───────────────────>│                    │
       │                   │                    │                    │
       │                   │                    │  9. Download FW    │
       │                   │                    │───────────────────>│
       │                   │                    │                    │
       │                   │                    │  10. Flash FW      │
       │                   │                    │                    │
       │                   │  11. "ok"          │                    │
       │                   │<───────────────────│                    │
       │                   │                    │                    │
       │  12. Reboot       │                    │                    │
       │<──────────────────│                    │                    │
       │                   │                    │                    │
```

---

### Auto-Update Settings

Save auto-update configuration via `skk_set.cgi`:

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "update",
    update_set: "update_set",
    auto_update: "1", // Enable auto-check
    update_interval: "7", // Check every 7 days
  },
});
```

---

## result.cgi

### Overview

**Endpoint:** `/cgi-bin/result.cgi`

**Purpose:** Poll for asynchronous operation results

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/publicPlugin/lib.js` (Line 2288)

---

### Request Schema

No parameters required.

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/result.cgi",
  method: "POST",
  dataType: "text",
});
```

---

### Response Schema

| Response  | Meaning            | Action                     |
| --------- | ------------------ | -------------------------- |
| `SUCCESS` | Operation complete | Stop polling, show success |
| `LOCK`    | Still processing   | Continue polling           |
| `SETTING` | Still processing   | Continue polling           |
| `ERROR`   | Operation failed   | Stop polling, show error   |

---

### Polling Implementation

```javascript
function pollForResult(successCallback, errorCallback) {
  var count = 0;
  var maxAttempts = 60; // 60 seconds timeout
  var pollInterval = 1000; // 1 second

  var timer = setInterval(function () {
    $.ajax({
      url: "/cgi-bin/result.cgi",
      method: "POST",
      dataType: "text",
    })
      .done(function (data) {
        if (data === "SUCCESS") {
          clearInterval(timer);
          successCallback();
        } else if (data === "ERROR" || data === "LOCK") {
          clearInterval(timer);
          errorCallback("Operation failed");
        }
        // Continue polling for "SETTING"

        count++;
        if (count >= maxAttempts) {
          clearInterval(timer);
          errorCallback("Operation timeout");
        }
      })
      .fail(function () {
        count++;
        if (count >= maxAttempts) {
          clearInterval(timer);
          errorCallback("Connection error");
        }
      });
  }, pollInterval);
}
```

---

### Usage Pattern

The `result.cgi` endpoint is called after `skk_set.cgi` returns `SETTING`:

```javascript
function submitConfiguration(params) {
  $.ajax({
    url: "/cgi-bin/skk_set.cgi",
    method: "POST",
    dataType: "text",
    data: params,
  }).done(function (data) {
    if (data === "SUCCESS") {
      show_message("Configuration saved");
    } else if (data === "SETTING") {
      show_message("Applying changes, please wait...");
      pollForResult(
        function () {
          show_message("Configuration applied successfully");
        },
        function (error) {
          show_message(error);
        },
      );
    } else if (data === "LOCK") {
      show_message("System busy, try again later");
    } else {
      show_message("Failed to save configuration");
    }
  });
}
```

---

### Operations That Use Async Processing

| Operation          | App                  | Typical Duration |
| ------------------ | -------------------- | ---------------- |
| Firmware update    | `update`             | 60-120 seconds   |
| RSA key generation | `ovpn` (ovpn_genrsa) | 10-30 seconds    |
| Bridge mode change | `bridge`             | 30-60 seconds    |
| Factory reset      | `default`            | 30-60 seconds    |
| Config restore     | `backup`             | 30-60 seconds    |
| Reboot             | `reboot`             | 60-90 seconds    |
| WLAN mode change   | `mode`               | 10-30 seconds    |

---

## Error Handling

### update.cgi Errors

| Error              | Cause                         | Resolution                |
| ------------------ | ----------------------------- | ------------------------- |
| `error_nointernet` | WAN not connected             | Check internet connection |
| `error_timeout`    | Server not responding         | Retry later               |
| `error_version`    | Version mismatch              | Check current firmware    |
| `error_notexist`   | No update available           | Already latest version    |
| `busy`             | Another operation in progress | Wait and retry            |

### result.cgi Errors

| Error            | Cause                   | Resolution          |
| ---------------- | ----------------------- | ------------------- |
| Timeout (60s)    | Operation took too long | Check device status |
| `ERROR` response | Operation failed        | Check logs          |
| Connection error | Device rebooted         | Wait and refresh    |

---

## Code References

### upgrade.js

```javascript
// Line 227 - Check/download update
request({
  url: "/cgi-bin/update.cgi",
  dataType: "text",
  data: {
    update_act: updateAction, // 0=check, 1=download
    wl_link: 0,
  },
}).done(function (data) {
  handleUpdateResponse(data);
});
```

### publicPlugin/lib.js

```javascript
// Line 2288 - Poll for result
function request_result(successFun, errorFun) {
  var count = 0;
  var resultTimer = setInterval(function () {
    request({
      url: "/cgi-bin/result.cgi",
      dataType: "text",
    }).done(function (data) {
      if (data == "SUCCESS") {
        clearInterval(resultTimer);
        successFun();
      } else if (data == "LOCK" || data == "ERROR") {
        clearInterval(resultTimer);
        errorFun();
      }
      count++;
      if (count >= 60) {
        clearInterval(resultTimer);
        errorFun();
      }
    });
  }, 1000);
}
```

---

## Notes

1. **Session Required**: Must be authenticated before calling
2. **Internet Required**: `update.cgi` needs WAN connectivity
3. **Blocking Operations**: Some operations block the web interface
4. **Reboot Expected**: Firmware updates trigger automatic reboot
5. **Polling Timeout**: 60 second default, may need adjustment for slow operations
6. **Single Operation**: Only one async operation at a time (LOCK response)
