---
name: Lame
os: Linux
tags: SMB, CVE, Root Shell
summary: Enumerated exposed SMB service and gained direct root access.
---

## Enumeration
```bash
nmap -sC -sV 10.10.10.3
```

## Foothold
- Found vulnerable Samba version on port 445.
- Executed payload to obtain root shell.
