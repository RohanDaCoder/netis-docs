# SMS Endpoints

## Overview

SMS functionality is available on LTE-enabled devices (e.g., MW5360 model). The SMS module uses a separate set of CGI endpoints under the `NETIS_PUBLIC_WEB/NETIS_PUBLIC/` path.

**Source File:** `js/sms.js`

| Endpoint               | Method | Purpose                 |
| ---------------------- | ------ | ----------------------- |
| `lte_sendDraftMsg.cgi` | POST   | Send draft message      |
| `lte_delmsg.cgi`       | POST   | Delete received message |
| `lte_delsendmsg.cgi`   | POST   | Delete sent message     |
| `lte_sendmsg.cgi`      | POST   | Send SMS message        |
| `lte_SetMsgState.cgi`  | POST   | Set message read status |
| `lte_delallmsg.cgi`    | POST   | Delete all messages     |

![SMS](/images/sms.png){.hero-image}

---

## Base Path

All SMS endpoints are relative to:

```
/NETIS_PUBLIC_WEB/NETIS_PUBLIC/
```

Full example:

```
/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendmsg.cgi
```

---

## lte_sendmsg.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendmsg.cgi`

**Purpose:** Send an SMS message

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Lines 590, 595, 607)

---

### Request Schema

| Parameter         | Type    | Required | Description                          |
| ----------------- | ------- | -------- | ------------------------------------ |
| `phone_number`    | string  | Yes      | Recipient phone number               |
| `message_content` | string  | Yes      | SMS message text                     |
| `send_type`       | integer | No       | Send type: `0` = normal, `1` = flash |

### Request Example

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    phone_number: "+861234567890",
    message_content: "Hello, this is a test message",
    send_type: 0,
  },
});
```

---

### Response Schema

| Response  | Meaning                   |
| --------- | ------------------------- |
| `SUCCESS` | Message sent successfully |
| `ERROR`   | Send failed               |
| `FAILED`  | Send failed (alternative) |

### Response Handling

```javascript
function sendSMS(phoneNumber, message) {
  $.ajax({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendmsg.cgi",
    method: "POST",
    dataType: "text",
    data: {
      phone_number: phoneNumber,
      message_content: message,
      send_type: 0,
    },
  })
    .done(function (data) {
      if (data === "SUCCESS") {
        show_message("Message sent successfully");
        refreshMessageList();
      } else {
        show_message("Failed to send message");
      }
    })
    .fail(function () {
      show_message("Send failed - connection error");
    });
}
```

---

## lte_sendDraftMsg.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendDraftMsg.cgi`

**Purpose:** Send a previously saved draft message

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Line 282)

---

### Request Schema

| Parameter  | Type    | Required | Description      |
| ---------- | ------- | -------- | ---------------- |
| `draft_id` | integer | Yes      | Draft message ID |

### Request Example

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendDraftMsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    draft_id: 123,
  },
});
```

---

### Response Schema

| Response  | Meaning                 |
| --------- | ----------------------- |
| `SUCCESS` | Draft sent successfully |
| `ERROR`   | Send failed             |

---

## lte_delmsg.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delmsg.cgi`

**Purpose:** Delete received message(s)

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Lines 312, 548)

---

### Request Schema

| Parameter  | Type    | Required | Description                                 |
| ---------- | ------- | -------- | ------------------------------------------- |
| `msg_id`   | string  | Yes      | Message ID(s), comma-separated for multiple |
| `msg_type` | integer | Yes      | Message type: `0` = inbox                   |

### Request Example

#### Delete Single Message

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_id: "456",
    msg_type: 0,
  },
});
```

#### Delete Multiple Messages

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_id: "456,457,458",
    msg_type: 0,
  },
});
```

---

### Response Schema

| Response  | Meaning            |
| --------- | ------------------ |
| `SUCCESS` | Message(s) deleted |
| `ERROR`   | Delete failed      |

---

## lte_delsendmsg.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delsendmsg.cgi`

**Purpose:** Delete sent message(s)

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Line 417)

---

### Request Schema

| Parameter  | Type    | Required | Description                    |
| ---------- | ------- | -------- | ------------------------------ |
| `msg_id`   | string  | Yes      | Message ID(s), comma-separated |
| `msg_type` | integer | Yes      | Message type: `1` = sent items |

### Request Example

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delsendmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_id: "789",
    msg_type: 1,
  },
});
```

---

### Response Schema

| Response  | Meaning                 |
| --------- | ----------------------- |
| `SUCCESS` | Sent message(s) deleted |
| `ERROR`   | Delete failed           |

---

## lte_SetMsgState.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_SetMsgState.cgi`

**Purpose:** Set message read/unread status

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Line 706)

---

### Request Schema

| Parameter   | Type    | Required | Description                     |
| ----------- | ------- | -------- | ------------------------------- |
| `msg_id`    | string  | Yes      | Message ID                      |
| `msg_state` | integer | Yes      | State: `0` = unread, `1` = read |

### Request Example

#### Mark as Read

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_SetMsgState.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_id: "123",
    msg_state: 1,
  },
});
```

#### Mark as Unread

```javascript
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_SetMsgState.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_id: "123",
    msg_state: 0,
  },
});
```

---

### Response Schema

| Response  | Meaning        |
| --------- | -------------- |
| `SUCCESS` | Status updated |
| `ERROR`   | Update failed  |

---

## lte_delallmsg.cgi

### Overview

**Endpoint:** `NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delallmsg.cgi`

**Purpose:** Delete all messages

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/sms.js` (Line 870)

---

### Request Schema

| Parameter  | Type    | Required | Description                                        |
| ---------- | ------- | -------- | -------------------------------------------------- |
| `msg_type` | integer | Yes      | Type: `0` = all, `1` = inbox only, `2` = sent only |

### Request Example

```javascript
// Delete all messages
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delallmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_type: 0,
  },
});

// Delete inbox only
$.ajax({
  url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delallmsg.cgi",
  method: "POST",
  dataType: "text",
  data: {
    msg_type: 1,
  },
});
```

---

### Response Schema

| Response  | Meaning              |
| --------- | -------------------- |
| `SUCCESS` | All messages deleted |
| `ERROR`   | Delete failed        |

---

## Get Messages (via skk_get.cgi)

### Overview

Messages are retrieved via the standard `skk_get.cgi` endpoint.

**Source File:** `js/sms.js` (Line 138)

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
  },
});
```

---

### Response Schema

```
sms_list=id1|number1|content1|time1|state1;id2|number2|content2|time2|state2
sms_count=10
unread_count=3
```

### Response Fields

| Field          | Description                          |
| -------------- | ------------------------------------ |
| `sms_list`     | Semicolon-separated list of messages |
| `sms_count`    | Total message count                  |
| `unread_count` | Number of unread messages            |

### Message Format

Each message in `sms_list`:

```
id|phone_number|content|timestamp|state
```

| Field          | Description                      |
| -------------- | -------------------------------- |
| `id`           | Unique message ID                |
| `phone_number` | Sender/recipient number          |
| `content`      | Message text                     |
| `timestamp`    | Unix timestamp or formatted date |
| `state`        | 0 = unread, 1 = read, 2 = sent   |

---

### Response Parsing

```javascript
function parseSMSList(data) {
  var lines = data.trim().split("\n");
  var result = {
    messages: [],
    totalCount: 0,
    unreadCount: 0,
  };

  lines.forEach(function (line) {
    var parts = line.split("=");
    if (parts[0] === "sms_list") {
      var messages = parts[1].split(";");
      messages.forEach(function (msg) {
        var fields = msg.split("|");
        if (fields.length >= 5) {
          result.messages.push({
            id: fields[0],
            phoneNumber: fields[1],
            content: fields[2],
            timestamp: fields[3],
            state: parseInt(fields[4]),
          });
        }
      });
    } else if (parts[0] === "sms_count") {
      result.totalCount = parseInt(parts[1]);
    } else if (parts[0] === "unread_count") {
      result.unreadCount = parseInt(parts[1]);
    }
  });

  return result;
}
```

---

## SMS Management Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Server    │
│   Browser   │     │   (JS)      │     │   (CGI)     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       │  1. Open SMS page │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  2. skk_get.cgi    │
       │                   │  (get messages)    │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  3. Message list   │
       │                   │<───────────────────│
       │                   │                    │
       │  4. Display list  │                    │
       │<──────────────────│                    │
       │                   │                    │
       │  5. Compose SMS   │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  6. lte_sendmsg    │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  7. SUCCESS        │
       │                   │<───────────────────│
       │                   │                    │
       │  8. Show success  │                    │
       │<──────────────────│                    │
       │                   │                    │
       │  9. Delete msg    │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  10. lte_delmsg    │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  11. SUCCESS       │
       │                   │<───────────────────│
       │                   │                    │
       │  12. Refresh list │                    │
       │<──────────────────│                    │
       │                   │                    │
```

---

## Complete SMS Module API Reference

| Function                     | Endpoint               | Purpose               |
| ---------------------------- | ---------------------- | --------------------- |
| `getMessages()`              | `skk_get.cgi`          | Retrieve all messages |
| `sendSMS(number, content)`   | `lte_sendmsg.cgi`      | Send new message      |
| `sendDraft(id)`              | `lte_sendDraftMsg.cgi` | Send draft            |
| `deleteMessage(id)`          | `lte_delmsg.cgi`       | Delete received       |
| `deleteSent(id)`             | `lte_delsendmsg.cgi`   | Delete sent           |
| `deleteAll(type)`            | `lte_delallmsg.cgi`    | Delete all            |
| `setMessageState(id, state)` | `lte_SetMsgState.cgi`  | Set read status       |

---

## Error Handling

| Error             | Cause              | Resolution                 |
| ----------------- | ------------------ | -------------------------- |
| `ERROR` on send   | No SIM / No signal | Check modem status         |
| `ERROR` on send   | Invalid number     | Verify phone number format |
| `ERROR` on send   | Message too long   | Split into multiple SMS    |
| `ERROR` on delete | Message not found  | Refresh list first         |
| Timeout           | Modem busy         | Retry after delay          |

---

## Message Length Limits

| Type         | Max Length     |
| ------------ | -------------- |
| GSM 7-bit    | 160 characters |
| Unicode      | 70 characters  |
| Concatenated | Up to 10 parts |

---

## Code References

### sms.js

```javascript
// Line 138 - Get messages
function getMessageList() {
  request({
    url: "/cgi-bin/skk_get.cgi",
    dataType: "text",
  }).done(function (data) {
    parseMessageData(data);
  });
}

// Line 282 - Send draft
function sendDraftMessage(draftId) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendDraftMsg.cgi",
    dataType: "text",
    data: {
      draft_id: draftId,
    },
  }).done(function (data) {
    handleSendResponse(data);
  });
}

// Line 312 - Delete message
function deleteMessage(msgId) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delmsg.cgi",
    dataType: "text",
    data: {
      msg_id: msgId,
      msg_type: 0,
    },
  }).done(function (data) {
    handleDeleteResponse(data);
  });
}

// Line 417 - Delete sent message
function deleteSentMessage(msgId) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delsendmsg.cgi",
    dataType: "text",
    data: {
      msg_id: msgId,
      msg_type: 1,
    },
  }).done(function (data) {
    handleDeleteResponse(data);
  });
}

// Line 590/595/607 - Send message
function sendMessage(phoneNumber, content) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_sendmsg.cgi",
    dataType: "text",
    data: {
      phone_number: phoneNumber,
      message_content: content,
      send_type: 0,
    },
  }).done(function (data) {
    handleSendResponse(data);
  });
}

// Line 706 - Set message state
function setMessageReadStatus(msgId, isRead) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_SetMsgState.cgi",
    dataType: "text",
    data: {
      msg_id: msgId,
      msg_state: isRead ? 1 : 0,
    },
  }).done(function (data) {
    handleStateResponse(data);
  });
}

// Line 870 - Delete all messages
function deleteAllMessages(type) {
  request({
    url: "/NETIS_PUBLIC_WEB/NETIS_PUBLIC/lte_delallmsg.cgi",
    dataType: "text",
    data: {
      msg_type: type,
    },
  }).done(function (data) {
    handleDeleteAllResponse(data);
  });
}
```

---

## Notes

1. **LTE Required**: SMS functionality requires LTE modem support
2. **SIM Required**: Valid SIM card with SMS capability needed
3. **Character Encoding**: Unicode messages have shorter limits
4. **Delivery Reports**: Not supported in this API
5. **Message Storage**: Limited by device storage capacity
6. **International Format**: Use +CountryCode format for numbers
