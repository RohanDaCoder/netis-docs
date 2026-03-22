# Authentication Endpoints

## Overview

The web interface uses two CGI endpoints for session management:

| Endpoint                  | Method | Purpose             |
| ------------------------- | ------ | ------------------- |
| `/cgi-bin/login.cgi`      | POST   | User authentication |
| `/cgi-bin/login_exit.cgi` | POST   | User logout         |

![Login Background](/images/login_bg.png){.hero-image}

---

## login.cgi

### Overview

**Endpoint:** `/cgi-bin/login.cgi`

**Purpose:** Authenticate user and establish session

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/login.js` (Line 25)

---

### Request Schema

| Parameter  | Type   | Required | Description             |
| ---------- | ------ | -------- | ----------------------- |
| `password` | string | Yes      | Base64-encoded password |

### Request Example

```javascript
// Encode password in Base64
var encodedPassword = btoa("admin");

$.ajax({
  url: "/cgi-bin/login.cgi",
  method: "POST",
  dataType: "text",
  data: {
    password: encodedPassword,
  },
});
```

### Raw Request Example

```http
POST /cgi-bin/login.cgi HTTP/1.1
Host: 192.168.1.1
Content-Type: application/x-www-form-urlencoded
Content-Length: 28

password=YWRtaW4=
```

---

### Response Schema

| Response  | Meaning          | Action                   |
| --------- | ---------------- | ------------------------ |
| `SUCCESS` | Login successful | Redirect to `index.html` |
| `ERROR`   | Login failed     | Show error message       |

### Response Example

```http
HTTP/1.1 200 OK
Content-Type: text/plain

SUCCESS
```

---

### Response Handling

```javascript
function login(password) {
  // Encode password in Base64
  var encodedPassword = btoa(password);

  $.ajax({
    url: "/cgi-bin/login.cgi",
    method: "POST",
    dataType: "text",
    data: {
      password: encodedPassword,
    },
  })
    .done(function (data) {
      if (data === "SUCCESS") {
        // Login successful
        window.location.href = "index.html";
      } else {
        // Login failed
        show_message("Login failed. Please check your password.");
      }
    })
    .fail(function (xhr, status, error) {
      show_message("Connection error: " + error);
    });
}
```

---

### Password Encoding

The password is encoded using Base64 before transmission:

```javascript
// JavaScript
var encoded = btoa("admin"); // Returns "YWRtaW4="

// Note: This is encoding, NOT encryption
// The password can be easily decoded
```

**Security Warning:** Base64 encoding provides no security. Passwords are transmitted in a trivially decodable format.

---

## login_exit.cgi

### Overview

**Endpoint:** `/cgi-bin/login_exit.cgi`

**Purpose:** Terminate user session and logout

**HTTP Method:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Source File:** `js/publicPlugin/header.js` (Line 124)

---

### Request Schema

| Parameter | Type    | Required | Description                        |
| --------- | ------- | -------- | ---------------------------------- |
| `app`     | string  | Yes      | Must be `"exit"`                   |
| `wl_link` | integer | Yes      | Wireless link index, typically `0` |

### Request Example

```javascript
$.ajax({
  url: "/cgi-bin/login_exit.cgi",
  method: "POST",
  dataType: "text",
  data: {
    app: "exit",
    wl_link: 0,
  },
});
```

### Raw Request Example

```http
POST /cgi-bin/login_exit.cgi HTTP/1.1
Host: 192.168.1.1
Content-Type: application/x-www-form-urlencoded
Content-Length: 18

app=exit&wl_link=0
```

---

### Response Schema

| Response  | Meaning           | Action                   |
| --------- | ----------------- | ------------------------ |
| `SUCCESS` | Logout successful | Redirect to `login.html` |

### Response Example

```http
HTTP/1.1 200 OK
Content-Type: text/plain

SUCCESS
```

---

### Response Handling

```javascript
function logout() {
  $.ajax({
    url: "/cgi-bin/login_exit.cgi",
    method: "POST",
    dataType: "text",
    data: {
      app: "exit",
      wl_link: 0,
    },
  })
    .done(function (data) {
      if (data === "SUCCESS") {
        // Logout successful
        window.location.href = "login.html";
      }
    })
    .fail(function (xhr, status, error) {
      // Even on error, redirect to login
      window.location.href = "login.html";
    });
}
```

---

## Session Management

### Session Establishment

1. User enters password on `login.html`
2. Password is Base64-encoded
3. POST request sent to `/cgi-bin/login.cgi`
4. On `SUCCESS`, server sets session cookie
5. Client redirects to `index.html`

### Session Validation

All other CGI endpoints check for valid session:

- Missing/invalid session returns `ERROR`
- Client should redirect to `login.html` on auth errors

### Session Termination

1. User clicks logout
2. POST request sent to `/cgi-bin/login_exit.cgi`
3. Server invalidates session
4. Client redirects to `login.html`

---

## Security Considerations

### Vulnerabilities

| Issue                    | Severity   | Description                             |
| ------------------------ | ---------- | --------------------------------------- |
| Base64 Password Encoding | **HIGH**   | Passwords are trivially decodable       |
| No HTTPS Requirement     | **HIGH**   | Credentials sent in plaintext over HTTP |
| No CSRF Protection       | **MEDIUM** | No CSRF tokens in requests              |
| No Rate Limiting         | **MEDIUM** | Brute force attacks possible            |
| No Account Lockout       | **MEDIUM** | No lockout after failed attempts        |
| Single Password Auth     | **LOW**    | No 2FA support                          |

### Recommendations

1. **Use HTTPS**: Always access the web interface over HTTPS
2. **Change Default Password**: Default credentials are well-known
3. **Disable Remote Access**: Unless explicitly needed
4. **Session Timeout**: Sessions should timeout after inactivity
5. **CSRF Tokens**: Implement CSRF protection for state-changing operations

---

## Complete Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │   Client    │     │   Server    │
│   Browser   │     │   (JS)      │     │   (CGI)     │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                    │
       │  1. Visit login   │                    │
       │──────────────────>│                    │
       │                   │                    │
       │  2. Enter password│                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  3. POST login.cgi │
       │                   │  (password=b64)    │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  4. SUCCESS + cookie
       │                   │<───────────────────│
       │                   │                    │
       │  5. Redirect to   │                    │
       │  index.html       │                    │
       │<──────────────────│                    │
       │                   │                    │
       │  6. Access pages  │                    │
       │  (with cookie)    │                    │
       │──────────────────>│                    │
       │                   │  7. API calls      │
       │                   │  (with cookie)     │
       │                   │───────────────────>│
       │                   │                    │
       │  8. Click logout  │                    │
       │──────────────────>│                    │
       │                   │                    │
       │                   │  9. POST exit      │
       │                   │───────────────────>│
       │                   │                    │
       │                   │  10. SUCCESS       │
       │                   │<───────────────────│
       │                   │                    │
       │  11. Redirect to  │                    │
       │  login.html       │                    │
       │<──────────────────│                    │
       │                   │                    │
```

---

## Code Reference

### login.js

```javascript
// Line 25 - Login function
request({
  url: "/cgi-bin/login.cgi",
  dataType: "text",
  data: {
    password: Base64.encode(password),
  },
}).done(function (data) {
  if (data == "SUCCESS") {
    window.location.href = "index.html";
  } else {
    show_message("Login failed");
  }
});
```

### header.js

```javascript
// Line 124 - Logout function
request({
  url: "/cgi-bin/login_exit.cgi",
  dataType: "text",
  data: {
    app: "exit",
    wl_link: 0,
  },
}).done(function (data) {
  window.location.href = "login.html";
});
```
