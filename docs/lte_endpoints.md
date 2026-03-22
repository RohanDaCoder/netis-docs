# LTE/4G Endpoints

## Overview

Four endpoints handle 4G/LTE modem operations:

| Endpoint                     | Method | Purpose             |
| ---------------------------- | ------ | ------------------- |
| `/cgi-bin/Lte_scanMode.cgi`  | POST   | Start network scan  |
| `/cgi-bin/cancelRoaming.cgi` | POST   | Cancel roaming scan |
| `/cgi-bin/Lte_operBind.cgi`  | POST   | Bind to operator    |
| `skk_get.cgi` (app=modem)    | POST   | Get modem status    |

**Source File:** `js/network_mode_4g.js`

![Network 4G](/images/network_4g.png){.hero-image}

---

## Lte_scanMode.cgi

### Overview

**Endpoint:** `/cgi-bin/Lte_scanMode.cgi`

**Purpose:** Start scanning for available 4G networks

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/network_mode_4g.js` (Line 121)

---

### Request Schema

| Parameter   | Type    | Required | Description                                        |
| ----------- | ------- | -------- | -------------------------------------------------- |
| `scan_mode` | integer | Yes      | Scan mode: `0` = all, `1` = 4G only, `2` = 3G only |
| `wl_link`   | integer | Yes      | Wireless link, typically `0`                       |

### Request Example

```javascript
// Scan all networks
$.ajax({
  url: "/cgi-bin/Lte_scanMode.cgi",
  method: "POST",
  dataType: "text",
  data: {
    scan_mode: 0,
    wl_link: 0,
  },
});
```

---

### Response Schema

| Response  | Meaning          |
| --------- | ---------------- |
| `SUCCESS` | Scan started     |
| `ERROR`   | Scan failed      |
| `BUSY`    | Already scanning |

### Response Handling

```javascript
function startNetworkScan() {
  $.ajax({
    url: "/cgi-bin/Lte_scanMode.cgi",
    method: "POST",
    dataType: "text",
    data: {
      scan_mode: 0,
      wl_link: 0,
    },
  }).done(function (data) {
    if (data === "SUCCESS") {
      show_message("Scanning for networks...");
      // Poll for results
      pollForScanResults();
    } else if (data === "BUSY") {
      show_message("Scan already in progress");
    } else {
      show_message("Scan failed");
    }
  });
}
```

---

## cancelRoaming.cgi

### Overview

**Endpoint:** `/cgi-bin/cancelRoaming.cgi`

**Purpose:** Cancel ongoing roaming/network scan

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/network_mode_4g.js` (Line 137)

---

### Request Schema

No parameters required.

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/cancelRoaming.cgi",
  method: "POST",
  dataType: "text",
});
```

---

### Response Schema

| Response  | Meaning        |
| --------- | -------------- |
| `SUCCESS` | Scan cancelled |
| `ERROR`   | Cancel failed  |

### Response Handling

```javascript
function cancelNetworkScan() {
  $.ajax({
    url: "/cgi-bin/cancelRoaming.cgi",
    method: "POST",
    dataType: "text",
  }).done(function (data) {
    if (data === "SUCCESS") {
      show_message("Scan cancelled");
      hideLoading();
    } else {
      show_message("Failed to cancel scan");
    }
  });
}
```

---

## Lte_operBind.cgi

### Overview

**Endpoint:** `/cgi-bin/Lte_operBind.cgi`

**Purpose:** Bind/connect to a specific mobile network operator

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/network_mode_4g.js` (Line 153)

---

### Request Schema

| Parameter         | Type    | Required | Description                                |
| ----------------- | ------- | -------- | ------------------------------------------ |
| `usb3gplmn`       | string  | Yes      | PLMN code (e.g., "46000" for China Mobile) |
| `oper_mode`       | integer | Yes      | Mode: `0` = auto, `1` = manual             |
| `mode3g4gonly`    | integer | Yes      | Network preference                         |
| `usb3gOperManual` | integer | Yes      | Manual flag: `0` = auto, `1` = manual      |

### PLMN Code Examples

| PLMN     | Operator      | Country |
| -------- | ------------- | ------- |
| `46000`  | China Mobile  | China   |
| `46001`  | China Unicom  | China   |
| `46003`  | China Telecom | China   |
| `310410` | AT&T          | USA     |
| `310260` | T-Mobile      | USA     |
| `310004` | Verizon       | USA     |
| `23415`  | Vodafone      | UK      |
| `20801`  | Orange        | France  |

### Request Example

```javascript
// Manual selection - Connect to China Mobile
$.ajax({
  url: "/cgi-bin/Lte_operBind.cgi",
  method: "POST",
  dataType: "text",
  data: {
    usb3gplmn: "46000",
    oper_mode: 1,
    mode3g4gonly: 2, // 4G preferred
    usb3gOperManual: 1,
  },
});

// Auto selection
$.ajax({
  url: "/cgi-bin/Lte_operBind.cgi",
  method: "POST",
  dataType: "text",
  data: {
    usb3gplmn: "",
    oper_mode: 0,
    mode3g4gonly: 0,
    usb3gOperManual: 0,
  },
});
```

---

### Response Schema

| Response      | Meaning                  |
| ------------- | ------------------------ |
| `SUCCESS`     | Binding successful       |
| `ERROR`       | Binding failed           |
| `REGISTERING` | Registration in progress |
| `REJECT`      | Registration rejected    |

### Response Handling

```javascript
function bindToOperator(plmn, mode) {
  $.ajax({
    url: "/cgi-bin/Lte_operBind.cgi",
    method: "POST",
    dataType: "text",
    data: {
      usb3gplmn: plmn,
      oper_mode: mode,
      mode3g4gonly: getNetworkPreference(),
      usb3gOperManual: mode,
    },
  }).done(function (data) {
    switch (data) {
      case "SUCCESS":
        show_message("Connected to network");
        refreshModemStatus();
        break;
      case "REGISTERING":
        show_message("Registering to network...");
        pollForRegistration();
        break;
      case "REJECT":
        show_message("Network registration rejected");
        break;
      default:
        show_message("Binding failed: " + data);
    }
  });
}
```

---

## Modem Status (via skk_get.cgi)

### Overview

Modem status and configuration is retrieved via the standard `skk_get.cgi` endpoint.

**Source File:** `js/network_4g.js` (Lines 31, 297)

---

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/skk_get.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_get",
    wl_link: "0",
    app: "modem",
  },
});
```

---

### Response Schema

```
modem_status=connected
operator_name=China Mobile
network_type=LTE
signal_strength=85
rsrp=-85
rsrq=-10
sinr=15
imei=861234567890123
imsi=460001234567890
iccid=89860012345678901234
phone_number=+861234567890
roaming_status=home
data_usage=1234567890
sim_status=ready
```

### Response Fields

| Field             | Description                                   |
| ----------------- | --------------------------------------------- |
| `modem_status`    | connected, disconnected, searching, sim_error |
| `operator_name`   | Current operator name                         |
| `network_type`    | LTE, 3G, 2G, 5G                               |
| `signal_strength` | 0-100 percentage                              |
| `rsrp`            | Reference Signal Received Power (dBm)         |
| `rsrq`            | Reference Signal Received Quality (dB)        |
| `sinr`            | Signal to Interference plus Noise Ratio (dB)  |
| `imei`            | Device IMEI                                   |
| `imsi`            | SIM IMSI                                      |
| `iccid`           | SIM ICCID                                     |
| `phone_number`    | Phone number (if available)                   |
| `roaming_status`  | home, roaming                                 |
| `data_usage`      | Bytes transferred                             |
| `sim_status`      | ready, missing, pin_required, puk_required    |

---

### Response Parsing

```javascript
function parseModemStatus(data) {
  var lines = data.trim().split("\n");
  var status = {};

  lines.forEach(function (line) {
    var parts = line.split("=");
    if (parts.length === 2) {
      status[parts[0]] = parts[1];
    }
  });

  return status;
}

function displayModemStatus(status) {
  $("#operatorName").text(status.operator_name || "Unknown");
  $("#networkType").text(status.network_type || "N/A");
  $("#signalStrength").text(status.signal_strength + "%");
  $("#rsrp").text(status.rsrp + " dBm");
  $("#rsrq").text(status.rsrq + " dB");
  $("#sinr").text(status.sinr + " dB");

  // Update signal bars
  updateSignalBars(parseInt(status.signal_strength) || 0);

  // Show/hide roaming indicator
  if (status.roaming_status === "roaming") {
    $("#roamingIndicator").show();
  } else {
    $("#roamingIndicator").hide();
  }

  // Check SIM status
  if (status.sim_status !== "ready") {
    showSimError(status.sim_status);
  }
}
```

---

## Network Mode Settings (via skk_set.cgi)

### Overview

Save modem network mode settings via `skk_set.cgi`.

**Source File:** `js/network_4g.js` (Line 192)

---

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/skk_set.cgi",
  method: "POST",
  dataType: "text",
  data: {
    mode_name: "skk_set",
    wl_link: "0",
    app: "modem",
    modem_set: "save",
    network_mode: "0", // 0=auto, 1=4G only, 2=3G only, 3=2G only
    roaming_enabled: "1", // 0=disabled, 1=enabled
    apn: "cmnet", // Access Point Name
    auth_type: "0", // 0=none, 1=PAP, 2=CHAP
    username: "", // APN username
    password: "", // APN password
  },
});
```

---

### Network Mode Values

| Value | Mode            |
| ----- | --------------- |
| `0`   | Auto (4G/3G/2G) |
| `1`   | 4G/LTE only     |
| `2`   | 3G only         |
| `3`   | 2G only         |
| `4`   | 4G/3G only      |

---

## Complete Network Selection Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Router    │     │   Cellular  │
│   Browser   │     │   (JS)      │     │   (CGI)     │     │   Network   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │                    │
       │  1. Click Scan    │                    │                    │
       │──────────────────>│                    │                    │
       │                   │                    │                    │
       │                   │  2. Lte_scanMode   │                    │
       │                   │───────────────────>│                    │
       │                   │                    │                    │
       │                   │                    │  3. Scan networks  │
       │                   │                    │───────────────────>│
       │                   │                    │                    │
       │                   │                    │  4. Network list   │
       │                   │                    │<───────────────────│
       │                   │                    │                    │
       │                   │  5. Return list    │                    │
       │                   │<───────────────────│                    │
       │                   │                    │                    │
       │  6. Display list  │                    │                    │
       │<──────────────────│                    │                    │
       │                   │                    │                    │
       │  7. Select network│                    │                    │
       │──────────────────>│                    │                    │
       │                   │                    │                    │
       │                   │  8. Lte_operBind   │                    │
       │                   │───────────────────>│                    │
       │                   │                    │                    │
       │                   │                    │  9. Register       │
       │                   │                    │───────────────────>│
       │                   │                    │                    │
       │                   │                    │  10. Registration  │
       │                   │                    │<───────────────────│
       │                   │                    │                    │
       │                   │  11. SUCCESS       │                    │
       │                   │<───────────────────│                    │
       │                   │                    │                    │
       │  12. Show status  │                    │                    │
       │<──────────────────│                    │                    │
       │                   │                    │                    │
```

---

## Signal Quality Reference

### RSRP (Reference Signal Received Power)

| Value (dBm)  | Quality   |
| ------------ | --------- |
| > -80        | Excellent |
| -80 to -90   | Good      |
| -90 to -100  | Fair      |
| -100 to -110 | Poor      |
| < -110       | Very Poor |

### RSRQ (Reference Signal Received Quality)

| Value (dB) | Quality   |
| ---------- | --------- |
| > -10      | Excellent |
| -10 to -15 | Good      |
| -15 to -20 | Fair      |
| < -20      | Poor      |

### SINR (Signal to Interference plus Noise Ratio)

| Value (dB) | Quality   |
| ---------- | --------- |
| > 20       | Excellent |
| 13 to 20   | Good      |
| 0 to 13    | Fair      |
| < 0        | Poor      |

---

## Error Handling

| Error               | Cause              | Resolution              |
| ------------------- | ------------------ | ----------------------- |
| Scan timeout        | No networks found  | Check antenna, location |
| Registration reject | SIM not authorized | Check SIM status, APN   |
| SIM error           | SIM not detected   | Reseat SIM card         |
| PUK required        | SIM locked         | Enter PUK code          |
| No service          | Out of coverage    | Move to better location |

---

## Code References

### network_mode_4g.js

```javascript
// Line 121 - Start scan
function startScan() {
  request({
    url: "/cgi-bin/Lte_scanMode.cgi",
    dataType: "text",
    data: {
      scan_mode: scanMode,
      wl_link: 0,
    },
  }).done(function (data) {
    handleScanResponse(data);
  });
}

// Line 137 - Cancel scan
function cancelScan() {
  request({
    url: "/cgi-bin/cancelRoaming.cgi",
    dataType: "text",
  }).done(function (data) {
    handleCancelResponse(data);
  });
}

// Line 153 - Bind to operator
function bindOperator(plmn, mode) {
  request({
    url: "/cgi-bin/Lte_operBind.cgi",
    dataType: "text",
    data: {
      usb3gplmn: plmn,
      oper_mode: mode,
      mode3g4gonly: networkMode,
      usb3gOperManual: mode,
    },
  }).done(function (data) {
    handleBindResponse(data);
  });
}
```

### network_4g.js

```javascript
// Line 31 - Get modem status
function getModemStatus() {
  request({
    url: "/cgi-bin/skk_get.cgi",
    dataType: "text",
    data: {
      mode_name: "skk_get",
      wl_link: "0",
      app: "modem",
    },
  }).done(function (data) {
    parseModemData(data);
  });
}

// Line 192 - Save modem settings
function saveModemSettings() {
  request({
    url: "/cgi-bin/skk_set.cgi",
    dataType: "text",
    data: {
      mode_name: "skk_set",
      wl_link: "0",
      app: "modem",
      modem_set: "save",
      // ... settings
    },
  }).done(function (data) {
    handleSaveResponse(data);
  });
}
```

---

## Notes

1. **SIM Required**: Most operations require a valid SIM card
2. **Signal Dependency**: Operations may fail with poor signal
3. **Roaming**: International roaming may require carrier approval
4. **APN Settings**: Correct APN required for data connectivity
5. **Registration Time**: Network registration can take 30-60 seconds
6. **Scan Duration**: Network scan typically takes 10-30 seconds
