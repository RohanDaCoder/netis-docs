# File Upload Endpoints

## Overview

Three endpoints handle file uploads using multipart/form-data:

| Endpoint | Method | Purpose | File Type |
|----------|--------|---------|-----------|
| `/cgi-bin/upload_fw.cgi` | POST | Firmware upgrade | `.bin` |
| `/cgi-bin/upload_config.cgi` | POST | Config restore | `.dat` |
| `/cgi-bin/upload_ovpn.cgi` | POST | OpenVPN config | `.ovpn` |

![Upgrade](/images/upgrade.png){.hero-image}

---

## upload_fw.cgi

### Overview

**Endpoint:** `/cgi-bin/upload_fw.cgi`

**Purpose:** Upload firmware file for system upgrade

**HTTP Method:** POST

**Content-Type:** `multipart/form-data`

**Source File:** `js/upgrade.js` (Line 123)

---

### Request Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `fw_file` | file | Yes | Firmware binary file (`.bin`) |

### Request Example

```javascript
// Using jQuery Form Plugin
$('#firmwareForm').ajaxSubmit({
    url: "/cgi-bin/upload_fw.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data === "SUCCESS") {
            show_message("Firmware upload successful");
            // Firmware will be flashed, device will reboot
        } else {
            show_message("Upload failed: " + data);
        }
    },
    error: function(xhr, status, error) {
        show_message("Upload error: " + error);
    }
});
```

### HTML Form Example

```html
<form id="firmwareForm" enctype="multipart/form-data">
    <input type="file" name="fw_file" accept=".bin" />
    <button type="submit">Upload Firmware</button>
</form>
```

### Raw Request Example

```http
POST /cgi-bin/upload_fw.cgi HTTP/1.1
Host: 192.168.1.1
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

------WebKitFormBoundary7MA4YWxkTrZu0gW
Content-Disposition: form-data; name="fw_file"; filename="firmware_v1.2.3.bin"
Content-Type: application/octet-stream

[binary firmware data]
------WebKitFormBoundary7MA4YWxkTrZu0gW--
```

---

### Response Schema

| Response | Meaning |
|----------|---------|
| `SUCCESS` | Upload successful, flashing will begin |
| `ERROR` | Upload failed (invalid file, wrong format) |

### Response Handling

```javascript
function uploadFirmware(fileInput) {
    $(fileInput.form).ajaxSubmit({
        url: "/cgi-bin/upload_fw.cgi",
        type: "POST",
        dataType: "text",
        success: function(data) {
            if (data === "SUCCESS") {
                show_message("Firmware upgrade started. Device will reboot.");
                // Wait for reboot
                setTimeout(function() {
                    window.location.href = "login.html";
                }, 60000);
            } else {
                show_message("Upgrade failed: " + data);
            }
        },
        error: function(xhr) {
            show_message("Upload error");
        }
    });
}
```

---

### Pre-flight Validation

Client-side validation before upload:

```javascript
function validateFirmwareFile(file) {
    // Check file extension
    if (!file.name.endsWith('.bin')) {
        show_message("Please select a .bin firmware file");
        return false;
    }
    
    // Check file size (example: max 32MB)
    if (file.size > 32 * 1024 * 1024) {
        show_message("Firmware file too large");
        return false;
    }
    
    return true;
}
```

---

## upload_config.cgi

### Overview

**Endpoint:** `/cgi-bin/upload_config.cgi`

**Purpose:** Upload configuration file for system restore

**HTTP Method:** POST

**Content-Type:** `multipart/form-data`

**Source File:** `js/backup.js` (Line 47)

---

### Request Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `config_file` | file | Yes | Configuration file (`.dat`) |

### Request Example

```javascript
$('#configForm').ajaxSubmit({
    url: "/cgi-bin/upload_config.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data === "0") {
            show_message("Configuration restored. Rebooting...");
            setTimeout(function() {
                window.location.href = "index.html";
            }, 30000);
        } else {
            show_message("Restore failed (code: " + data + ")");
        }
    }
});
```

### HTML Form Example

```html
<form id="configForm" enctype="multipart/form-data">
    <input type="file" name="config_file" accept=".dat" />
    <button type="submit">Restore Configuration</button>
</form>
```

---

### Response Schema

| Response | Meaning |
|----------|---------|
| `0` | Restore successful, device will reboot |
| `1` | Restore failed (invalid file, corrupted) |

### Response Handling

```javascript
function restoreConfiguration(fileInput) {
    $(fileInput.form).ajaxSubmit({
        url: "/cgi-bin/upload_config.cgi",
        type: "POST",
        dataType: "text",
        success: function(data) {
            if (data === "0") {
                show_message("Configuration restored successfully");
                // Device will reboot
                setTimeout(function() {
                    window.location.href = "login.html";
                }, 30000);
            } else {
                show_message("Restore failed. Please use a valid .dat file.");
            }
        },
        error: function() {
            show_message("Upload failed");
        }
    });
}
```

---

## upload_ovpn.cgi

### Overview

**Endpoint:** `/cgi-bin/upload_ovpn.cgi`

**Purpose:** Upload OpenVPN client configuration file

**HTTP Method:** POST

**Content-Type:** `multipart/form-data`

**Source File:** `js/openvpn_client.js` (Line 161)

---

### Request Schema

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `ovpn_file` | file | Yes | OpenVPN config file (`.ovpn`) |

### Request Example

```javascript
$('#ovpnForm').ajaxSubmit({
    url: "/cgi-bin/upload_ovpn.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data === "SUCCESS") {
            show_message("OpenVPN config uploaded");
            // Refresh config display
            loadOpenVPNConfig();
        } else {
            show_message("Upload failed: " + data);
        }
    }
});
```

### HTML Form Example

```html
<form id="ovpnForm" enctype="multipart/form-data">
    <input type="file" name="ovpn_file" accept=".ovpn" />
    <button type="submit">Import OpenVPN Config</button>
</form>
```

---

### Response Schema

| Response | Meaning |
|----------|---------|
| `SUCCESS` | Config uploaded and parsed successfully |
| `ERROR` | Upload failed (invalid format, parse error) |

### Response Handling

```javascript
function uploadOpenVPNConfig(fileInput) {
    $(fileInput.form).ajaxSubmit({
        url: "/cgi-bin/upload_ovpn.cgi",
        type: "POST",
        dataType: "text",
        success: function(data) {
            if (data === "SUCCESS") {
                show_message("OpenVPN configuration imported");
                // Reload the configuration page
                location.reload();
            } else {
                show_message("Failed to import configuration");
            }
        },
        error: function() {
            show_message("Upload error");
        }
    });
}
```

---

## Common Upload Patterns

### Progress Handling

```javascript
// Using XMLHttpRequest for progress
function uploadWithProgress(file, url) {
    var xhr = new XMLHttpRequest();
    var formData = new FormData();
    formData.append('file', file);
    
    xhr.upload.addEventListener('progress', function(e) {
        if (e.lengthComputable) {
            var percent = (e.loaded / e.total) * 100;
            updateProgressBar(percent);
        }
    });
    
    xhr.addEventListener('load', function(e) {
        handleResponse(xhr.responseText);
    });
    
    xhr.addEventListener('error', function() {
        show_message("Upload failed");
    });
    
    xhr.open('POST', url);
    xhr.send(formData);
}
```

### File Validation

```javascript
function validateFile(file, allowedExtensions, maxSize) {
    // Check extension
    var ext = file.name.split('.').pop().toLowerCase();
    if (allowedExtensions.indexOf(ext) === -1) {
        return {
            valid: false,
            message: "Invalid file type. Allowed: " + allowedExtensions.join(', ')
        };
    }
    
    // Check size
    if (file.size > maxSize) {
        return {
            valid: false,
            message: "File too large. Max size: " + (maxSize / 1024 / 1024) + "MB"
        };
    }
    
    return { valid: true };
}
```

---

## Security Considerations

### Vulnerabilities

| Issue | Severity | Description |
|-------|----------|-------------|
| No File Content Validation | **HIGH** | Server may not validate file contents |
| No File Size Limits | **MEDIUM** | Potential DoS via large files |
| No Authentication Check | **MEDIUM** | Depends on session validation |
| No CSRF Protection | **MEDIUM** | No CSRF tokens |
| Firmware Signing | **CRITICAL** | Unsigned firmware can be uploaded |

### Recommendations

1. **Validate File Contents**: Check magic bytes, not just extension
2. **Enforce Size Limits**: Reject oversized files
3. **Firmware Signing**: Only accept signed firmware
4. **CSRF Protection**: Add tokens to upload forms
5. **Rate Limiting**: Limit upload attempts
6. **Audit Logging**: Log all upload operations

---

## Upload Flow Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Server    │
│   Browser   │     │   (JS)      │     │   (CGI)     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       │  1. Select file   │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  2. Validate       │
       │                   │  (client-side)     │
       │                   │                    │
       │                   │  3. POST file      │
       │                   │  (multipart)       │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  4. Validate       │
       │                   │  (server-side)     │
       │                   │                    │
       │                   │  5. Process file   │
       │                   │  (flash/restore)   │
       │                   │                    │
       │                   │  6. Response       │
       │                   │<───────────────────│
       │                   │                    │
       │  7. Show result   │                    │
       │<──────────────────│                    │
       │                   │                    │
```

---

## Code References

### upgrade.js

```javascript
// Line 123 - Firmware upload
$("#updatefileForm").ajaxSubmit({
    url: "/cgi-bin/upload_fw.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data == "SUCCESS") {
            show_message("Upgrading...");
        }
    }
});
```

### backup.js

```javascript
// Line 47 - Config restore
$("#restorefileForm").ajaxSubmit({
    url: "/cgi-bin/upload_config.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data == "0") {
            show_message("Restoring...");
        }
    }
});
```

### openvpn_client.js

```javascript
// Line 161 - OpenVPN config upload
$("#ovpnfileForm").ajaxSubmit({
    url: "/cgi-bin/upload_ovpn.cgi",
    type: "POST",
    dataType: "text",
    success: function(data) {
        if (data == "SUCCESS") {
            show_message("Imported");
        }
    }
});
```
