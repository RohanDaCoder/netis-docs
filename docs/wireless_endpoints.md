# Wireless Endpoints

## Overview

Wireless-related CGI endpoints for WiFi configuration and scanning:

| Endpoint                  | Method | Purpose                          |
| ------------------------- | ------ | -------------------------------- |
| `/cgi-bin/skk_survey.cgi` | POST   | Scan for available WiFi networks |

![WLAN Mode](/images/wlan_mode.png){.hero-image}

---

## skk_survey.cgi

### Overview

**Endpoint:** `/cgi-bin/skk_survey.cgi`

**Purpose:** Scan for available WiFi networks (site survey)

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source Files:**

- `js/wlan_mode.js` (Line 514)
- `js/repeater.js` (Line 277)

---

### Request Schema

| Parameter      | Type    | Required | Description                    |
| -------------- | ------- | -------- | ------------------------------ |
| `wlan_idx_num` | integer | Yes      | Wireless interface index       |
| `wl_link`      | string  | Yes      | Wireless link, typically `"0"` |

### Interface Index Values

| Value | Interface      |
| ----- | -------------- |
| `0`   | 2.4GHz primary |
| `1`   | 2.4GHz guest   |
| `2`   | 5GHz primary   |
| `3`   | 5GHz guest     |

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/skk_survey.cgi",
  method: "POST",
  dataType: "text",
  data: {
    wlan_idx_num: 0,
    wl_link: "0",
  },
});
```

---

### Response Schema

Response is a newline-separated list of WiFi networks:

```
SSID1|BSSID1|SIGNAL1|CHANNEL1|ENCRYPTION1|MODE1
SSID2|BSSID2|SIGNAL2|CHANNEL2|ENCRYPTION2|MODE2
...
```

### Response Fields

| Field        | Description                 |
| ------------ | --------------------------- |
| `SSID`       | Network name                |
| `BSSID`      | MAC address of access point |
| `SIGNAL`     | Signal strength (0-100)     |
| `CHANNEL`    | Channel number              |
| `ENCRYPTION` | Security type               |
| `MODE`       | 802.11 mode                 |

### Example Response

```
MyNetwork|AA:BB:CC:DD:EE:01|85|6|WPA2PSK|11n
NeighborWiFi|AA:BB:CC:DD:EE:02|72|11|WPA2PSK|11ac
GuestNetwork|AA:BB:CC:DD:EE:03|65|6|WPA2PSK|11n
OpenNetwork|AA:BB:CC:DD:EE:04|50|1|NONE|11g
```

---

### Response Parsing

```javascript
function parseSurveyResults(data) {
  var lines = data.trim().split("\n");
  var networks = [];

  lines.forEach(function (line) {
    var parts = line.split("|");
    if (parts.length >= 6) {
      networks.push({
        ssid: parts[0],
        bssid: parts[1],
        signal: parseInt(parts[2]),
        channel: parseInt(parts[3]),
        encryption: parts[4],
        mode: parts[5],
      });
    }
  });

  // Sort by signal strength (strongest first)
  networks.sort(function (a, b) {
    return b.signal - a.signal;
  });

  return networks;
}

// Usage
$.ajax({
  url: "/cgi-bin/skk_survey.cgi",
  method: "POST",
  dataType: "text",
  data: {
    wlan_idx_num: 0,
    wl_link: "0",
  },
}).done(function (data) {
  var networks = parseSurveyResults(data);
  displayNetworks(networks);
});
```

---

### Display Example

```javascript
function displayNetworks(networks) {
  var html = "<table>";
  html +=
    "<tr><th>SSID</th><th>Signal</th><th>Channel</th><th>Security</th></tr>";

  networks.forEach(function (net) {
    var signalBars = getSignalBars(net.signal);
    var securityIcon = getSecurityIcon(net.encryption);

    html += "<tr>";
    html += "<td>" + escapeHtml(net.ssid) + "</td>";
    html += "<td>" + signalBars + " (" + net.signal + "%)</td>";
    html += "<td>" + net.channel + "</td>";
    html += "<td>" + securityIcon + " " + net.encryption + "</td>";
    html += "</tr>";
  });

  html += "</table>";
  $("#surveyResults").html(html);
}

function getSignalBars(signal) {
  if (signal >= 80) return "████";
  if (signal >= 60) return "███░";
  if (signal >= 40) return "██░░";
  if (signal >= 20) return "█░░░";
  return "░░░░";
}

function getSecurityIcon(encryption) {
  switch (encryption) {
    case "WPA2PSK":
      return "🔒";
    case "WPAPSK":
      return "🔒";
    case "WEP":
      return "⚠️";
    case "NONE":
      return "🔓";
    default:
      return "❓";
  }
}
```

---

### Usage in Repeater Mode

When configuring repeater mode, the survey is used to select the upstream network:

```javascript
function scanForRepeaterTarget() {
  showLoading("Scanning for networks...");

  $.ajax({
    url: "/cgi-bin/skk_survey.cgi",
    method: "POST",
    dataType: "text",
    data: {
      wlan_idx_num: 0,
      wl_link: "0",
    },
  })
    .done(function (data) {
      hideLoading();
      var networks = parseSurveyResults(data);

      // Filter and display for repeater selection
      var selectableNetworks = networks.filter(function (net) {
        return net.encryption !== "NONE"; // Or based on capability
      });

      showNetworkSelector(selectableNetworks, function (selected) {
        // Configure repeater with selected network
        configureRepeater(selected);
      });
    })
    .fail(function () {
      hideLoading();
      show_message("Scan failed");
    });
}
```

---

### Usage in WLAN Mode Selection

When changing WLAN mode, scan to verify channel availability:

```javascript
function scanBeforeModeChange() {
  $.ajax({
    url: "/cgi-bin/skk_survey.cgi",
    method: "POST",
    dataType: "text",
    data: {
      wlan_idx_num: 0,
      wl_link: "0",
    },
  }).done(function (data) {
    var networks = parseSurveyResults(data);

    // Analyze channel usage
    var channelUsage = {};
    networks.forEach(function (net) {
      channelUsage[net.channel] = (channelUsage[net.channel] || 0) + 1;
    });

    // Recommend least congested channel
    var recommendedChannel = findLeastCongestedChannel(channelUsage);
    showChannelRecommendation(recommendedChannel);
  });
}

function findLeastCongestedChannel(usage) {
  var channels = [1, 6, 11]; // Non-overlapping 2.4GHz channels
  var minUsage = Infinity;
  var bestChannel = 6;

  channels.forEach(function (ch) {
    if ((usage[ch] || 0) < minUsage) {
      minUsage = usage[ch] || 0;
      bestChannel = ch;
    }
  });

  return bestChannel;
}
```

---

## Encryption Types

The survey response includes encryption type strings:

| Value       | Description              | Security Level |
| ----------- | ------------------------ | -------------- |
| `WPA2PSK`   | WPA2-Personal (AES)      | **High**       |
| `WPAPSK`    | WPA-Personal (TKIP)      | Medium         |
| `WPA2Mixed` | WPA2/WPA Mixed           | Medium         |
| `WEP`       | Wired Equivalent Privacy | **Low**        |
| `NONE`      | Open network             | None           |
| `WPA3SAE`   | WPA3-Personal            | **Highest**    |
| `802.1X`    | WPA-Enterprise           | High           |

---

## WiFi Modes

| Value  | Description                        |
| ------ | ---------------------------------- |
| `11b`  | 802.11b (2.4GHz, up to 11 Mbps)    |
| `11g`  | 802.11g (2.4GHz, up to 54 Mbps)    |
| `11n`  | 802.11n (2.4/5GHz, up to 600 Mbps) |
| `11ac` | 802.11ac (5GHz, up to 6.9 Gbps)    |
| `11ax` | 802.11ax/WiFi 6 (2.4/5GHz)         |

---

## Signal Strength Reference

| Signal % | dBm        | Quality   | Description       |
| -------- | ---------- | --------- | ----------------- |
| 90-100   | -30 to -50 | Excellent | Very close to AP  |
| 70-89    | -50 to -60 | Good      | Strong signal     |
| 50-69    | -60 to -70 | Fair      | Usable connection |
| 30-49    | -70 to -80 | Weak      | May have issues   |
| 0-29     | -80 to -90 | Poor      | Unreliable        |

---

## Error Handling

| Condition         | Response       | Action             |
| ----------------- | -------------- | ------------------ |
| Scan in progress  | Empty response | Wait and retry     |
| Invalid interface | ERROR          | Check wlan_idx_num |
| Radio disabled    | Empty response | Enable radio first |
| System busy       | Empty response | Retry after delay  |

---

## Complete Survey Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Server    │
│   Browser   │     │   (JS)      │     │   (CGI)     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       │  1. Click Scan    │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  2. POST survey    │
       │                   │  (wlan_idx_num=0)  │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  3. Start scan     │
       │                   │  (2-5 seconds)     │
       │                   │                    │
       │                   │  4. Return results │
       │                   │<───────────────────│
       │                   │                    │
       │  5. Display list  │                    │
       │<──────────────────│                    │
       │                   │                    │
       │  6. Select network│                    │
       │──────────────────>│                    │
       │                   │                    │
```

---

## Code References

### wlan_mode.js

```javascript
// Line 514 - Site survey
function getSurveyList() {
  request({
    url: "/cgi-bin/skk_survey.cgi",
    dataType: "text",
    data: {
      wlan_idx_num: wlanIndex,
      wl_link: "0",
    },
  }).done(function (data) {
    parseSurveyData(data);
  });
}
```

### repeater.js

```javascript
// Line 277 - Scan for repeater target
function scanRepeaterNetwork() {
  request({
    url: "/cgi-bin/skk_survey.cgi",
    dataType: "text",
    data: {
      wlan_idx_num: 0,
      wl_link: "0",
    },
  }).done(function (data) {
    showNetworkList(data);
  });
}
```

---

## Notes

1. **Scan Duration**: Typically takes 2-5 seconds
2. **Radio Must Be Enabled**: Cannot scan if wireless is disabled
3. **Single Scan**: Only one scan at a time
4. **Cache**: Results may be cached briefly
5. **Interface Selection**: Use correct wlan_idx_num for target radio
6. **5GHz Support**: Use wlan_idx_num 2 or 3 for 5GHz networks
