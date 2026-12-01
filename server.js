/*
Server-side server logic code
(c) Schrottii, d0ktorek
*/

// server version corresponding to game version -- change on update!!
// this is also why live client needs a seperate server backend running from local/online indev testing
const serverVersion = "4.7.2";

// imports & setup
const http = require('http');
const WebSocket = require('ws');
const url = require('url');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const PORT = 3000;

const wss = new WebSocket.Server({ noServer: true });

const server = http.createServer((req, res) => {
    // handles accidental visits to localhost
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Game Socket Server Running');
});

const allowedOrigins = [
    'https://balnoom.com',
    'https://schrottii.github.io',
    'http://localhost',
    'http://127.0.0.1'
];

const MAX_LENGTH = Math.pow(2, 17); // 131k

async function sendBrevoEmail(toEmail, subject, textContent, htmlContent) {
    try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: process.env.SENDER_NAME || "Balnoom",
                    email: process.env.SENDER_EMAIL || "noreply@balnoom.com"
                },
                to: [{ email: toEmail }],
                subject: subject,
                textContent: textContent,
                htmlContent: htmlContent
            })
        });

        const resText = await response.text();
        console.log("\x1b[36m[BREVO] Status: " + response.status + ", Response: " + resText + "\x1b[0m");
        return response.ok;
    } catch (e) {
        console.error("\x1b[31m[BREVO] Request error: " + e.message + "\x1b[0m");
        return false;
    }
}

// for e mail verification
function generate6DigitCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

const emailCooldowns = new Map();
const clientCooldowns = new Map();

function checkEmailCooldown(email, clientIP) {
    let now = Date.now();
    let normalizedEmail = (email || "").toLowerCase().trim();

    if (normalizedEmail && emailCooldowns.has(normalizedEmail)) {
        let lastSent = emailCooldowns.get(normalizedEmail);
        if (now - lastSent < 120000) {
            let secondsLeft = Math.ceil((120000 - (now - lastSent)) / 1000);
            return { allowed: false, secondsLeft: secondsLeft };
        }
    }

    if (clientIP && clientCooldowns.has(clientIP)) {
        let lastSent = clientCooldowns.get(clientIP);
        if (now - lastSent < 120000) {
            let secondsLeft = Math.ceil((120000 - (now - lastSent)) / 1000);
            return { allowed: false, secondsLeft: secondsLeft };
        }
    }

    return { allowed: true, secondsLeft: 0 };
}

function recordEmailSent(email, clientIP) {
    let now = Date.now();
    let normalizedEmail = (email || "").toLowerCase().trim();

    if (normalizedEmail) {
        emailCooldowns.set(normalizedEmail, now);
    }
    if (clientIP) {
        clientCooldowns.set(clientIP, now);
    }
}

async function hashPW(password) {
    let salt = await bcrypt.genSalt(9);
    let hash = await bcrypt.hash(password, salt);
    return hash;
}

const server_commands = {
    playercount: (ws, data) => server_playercount(ws, data),
    logincheck: (ws, data) => server_logincheck(ws, data),
    register: (ws, data) => server_register(ws, data),
    verify_email: (ws, data) => server_verify_email(ws, data),
    resend_verification: (ws, data) => server_resend_verification(ws, data),
    request_password_reset: (ws, data) => server_request_password_reset(ws, data),
    confirm_password_reset: (ws, data) => server_confirm_password_reset(ws, data),
    login: (ws, data) => server_login(ws, data),
    cloud_upload: (ws, data) => server_cloud_upload(ws, data),
    cloud_download: (ws, data) => server_cloud_download(ws, data),
    logout: (ws, data) => server_account_logout(ws, data),
    redeem_reward_code: (ws, data) => server_redeem_reward_code(ws, data),
    report_crash: (ws, data) => server_report_crash(ws, data)
};



// connection handler
server.on('upgrade', (request, socket, head) => {
    let origin = request.headers.origin;
    let isAllowed = allowedOrigins.some(allowed => origin && origin.startsWith(allowed));

    if (!isAllowed) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
    });
});

wss.on('connection', async (ws, req) => {
    // set alive on initial connection
    ws.isAlive = true;
    ws.on('pong', () => {
        ws.isAlive = true;
    });
    ws.refer = "???"; // displaying the user in logs, set below

    // get info from url header: 
    // username, user email, ingame ID (for guests), client game version
    let queryObject = url.parse(req.url, true).query;

    let clientName = queryObject.name || "";
    let clientPW = queryObject.pw || "";
    let clientEmail = queryObject.email || "";
    let clientIngameID = queryObject.id || "";

    if (clientIngameID === "" || clientIngameID == undefined) clientIngameID = Math.random().toString(16).slice(2);
    ws.clientIngameID = clientIngameID;
    let clientVer = (queryObject.gamever || "").trim(); // without v, i.e. 4.7 , and we *want* to compare them as strings (i.e. "4.7.1" > "4.7")

    // get IP (just in case) and the in-DB ID
    let realPlayerIP = req.headers["cf-connecting-ip"] || req.socket.remoteAddress;
    ws.clientIP = realPlayerIP;
    let loadingPlayerID = await database_command("getID", { name: clientName, password: clientPW, email: clientEmail }); // the server MUST handle this, do not give the user the power to check any ID

    if (serverVersion > clientVer) {
        // client has outdated version
        ws.refer = "(old_version)";
        callClient("old_version", ws, { clientVer: clientVer, serverVer: serverVersion });

        setTimeout(() => {
            ws.terminate();
        }, 100);
    }
    else if (loadingPlayerID && loadingPlayerID[0] && loadingPlayerID[0].id && parseInt(loadingPlayerID[0].is_verified) === 1 && clientName !== "" && clientPW !== ""/* && clientEmail !== ""*/) {
        // registered player with ID in database
        ws.playerID = loadingPlayerID[0].id;

        ws.isGuest = false;
        ws.refer = clientName + " (" + ws.playerID + ")";
        console.log("\x1b[0m[USR] New client connected: " + realPlayerIP + ", " + clientName + ", " + clientEmail);
    }
    else {
        // a guest - allowed to partially participate

        //console.log("[USR] WARNING: no player ID found");
        //ws.terminate();

        ws.isGuest = true;
        ws.refer = ws.clientIngameID + " (Guest)";
        console.log("\x1b[0m[USR] New guest connected: " + clientIngameID);
    }

    // logic when a message is received from the client
    ws.on('message', (data) => {
        let message = data.toString();
        if (message.length > 250) message = message.substr(0, 50) + "... (Too long)";

        // extra step so nobody can see a password, hashed or not
        try {
            let parsedMessage = JSON.parse(message);
            if (parsedMessage.body != undefined && (parsedMessage.body["password"] != undefined)) {
                parsedMessage.body.password = "REDACTED";
                message = JSON.stringify(parsedMessage); // refresh
            }
        }
        catch(e){
        }

        ws.isAlive = true;
        console.log(`\x1b[0m[CMD] Received: ${message} from ${ws.refer}`); // shown on server

        try {
            data = JSON.parse(data); // command, body
            data.playerID = ws.playerID;

            if (data.command !== undefined && server_commands[data.command] !== undefined) {
                // message contains command and we offer that one
                //if (ws.isGuest === false || data.command === "register")
                server_commands[data.command](ws, data); // provide current ws connection and parsed data (possible here)
                console.log("\x1b[0m  [CMD] Executing command: " + data.command + ", " + ws.refer);
            }
            else {
                if (server_commands[data.command] == undefined) console.log("  [CMD] Command does not exist: " + data.command);
                else console.log("\x1b[31m  [CMD] Failed to start command: " + data.command + ", " + ws.refer);
            }
        }
        catch (e) {
            console.log("\x1b[31m  [CMD] Failed to parse or execute command: " + data.command + ", " + ws.refer);
        }
    });

    // logic when client disconnects
    ws.on('close', (ws) => {
        console.log("\x1b[0m[USR] Client " + (ws.refer ? ws.refer : "") + " disconnected");
    });
});

const serverLoop = setInterval(() => {
    if (db_connection) {
        db_connection.query("SELECT 1").catch(() => {});
    }

    wss.clients.forEach((ws) => {
        if (ws.isAlive === false) {
            console.log("\x1b[31m[USR] inactive or broken connection: " + ws.refer + "; terminating...");
            return ws.terminate();
        }

        if (!ws.isGuest && ws.playerID != undefined) database_command("ping", { playerID: ws.playerID });

        ws.isAlive = false;
        ws.ping();
    });
}, 30000);

function callClient(command, ws, payload) {
    // send a result back to the client
    // payload format: {}, includes stuff like: onlineLast30Days: visitors.size
    payload.type = command; // adds the command bit to payload

    payload = JSON.stringify(payload);
    let payloadText = payload.length > 250 ? "(Too long)" : payload;
    console.log("\x1b[0m  [CMD] Returning to client " + ws.refer + ": " + payloadText);
    ws.send(payload); // sends to client
}

wss.on('close', () => clearInterval(serverLoop));

server.listen(PORT, () => {
    console.log(`\x1b[32m[INF] Server running on port ${PORT}`);
    console.log(`\x1b[32m[INF] Server game version: v${serverVersion}`);
    console.log(`\x1b[35m[INF] Brevo Sender: ${process.env.SENDER_EMAIL || "none"}, API Key set: ${Boolean(process.env.BREVO_API_KEY)}\x1b[0m`);
});



// 1. server function: playercount
// tracks how many have been online
// /playercount is basically the function, the interface, to communicate between client and server. 
async function server_playercount(ws, data) {
    // ws = connection,
    // data is what the client sends

    let ID = ws.isGuest ? ws.clientIngameID : ws.playerID;

    if (ID == undefined) {
        return ws.send(JSON.stringify({ type: "error", message: "Invalid ID provided by client" }));
    }

    if (!ws.isGuest) database_command("ping", { playerID: ID });

    let playercount = await database_command("playercount");
    if (playercount) {
        callClient("playercount", ws, { onlineLast30Days: playercount[0].pcount });
    }
    else {
        callClient("playercount", ws, { onlineLast30Days: 0 });
    }
}

// 2. logincheck
// simply tells the player if they are logged in to their cloud save acc
// after registering or logging in
function server_logincheck(ws, data) {
    let isLoggedIn = ws.playerID != undefined;

    callClient("logincheck", ws, { isLoggedIn: isLoggedIn });
}

// swear words, slurs, sexual terms, etc.
// based on the list from Idle Bar, but with some (like "gay") removed
// checks against these words have to be run on the server, of course
const forbiddenWords = ["fuck", "shit", "bitch", "nigg", "fag", "nibb", "hitler", "nazi", "trump", "niglet", "scrotum", "penis", "cock", "hentai", "futa", "porn", "sex", "nude", "naked", "NSFW", "boob", "breast", "dick", "anus", "cbt", "retard",
    //"ilf", "ass", "tit",
    "ahegao", "cunt", "genital", "dick", "prick", "ddos", "racis", "hack", "swastika", "hentia", "pussy", "kys",
    "eval", "function"];

// 3. register
async function server_register(ws, data) {
    let name = typeof data.body.username === "string" ? data.body.username.trim() : "";
    let pw = typeof data.body.password === "string" ? data.body.password : "";
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";

    let nameValid = true;
    let pwValid = true;
    let emailValid = true;
    let hasEmail = email.length > 0;

    let success = false;

    // if we are registering with an email, check if it's valid
    if (hasEmail) {
        if (!email.includes("@")) {
            emailValid = false;
        }
        else {
            // already existing email validation
            let emailExists = await database_command("getEmailExistence", { email: email });
            if (emailExists && emailExists.length > 0) {
                emailValid = false;
            }
        }
    }

    // password validation (requirements: 6 length)
    if (typeof(pw) !== "string" || pw.length <= 5) {
        pwValid = false;
    }

    // bad word validation for username only
    for (let word of forbiddenWords) {
        /*
        if (pw.toLowerCase().includes(word)) {
            pwValid = false;
            break;
        }*/
        if (name.toLowerCase().includes(word)) {
            nameValid = false;
            break;
        }
    }

    let requiresVerification = false;
    let linkingEmail = false;

    // name validation (must have a name)
    if (typeof name !== "string" || name.trim().length === 0) {
        nameValid = false;
    }
    else {
        // already existing username validation
        let nameExists = await database_command("getUserNameExistence", { name: name });
        if (nameExists && nameExists.length > 0) {
            // name already exists
            if (hasEmail && emailValid && pwValid) {
                let passwordIsMine = await database_command("getUserPassword", { name: name, password: pw });
                let users = await database_command("getUserByName", { name: name });

                if (passwordIsMine && passwordIsMine.length > 0 && users && users.length > 0 && !users[0].acc_email) {
                    // oh it's you! welcome back
                    // (if not, jump to else below -> name is invalid. faker!)
                    let cooldown = checkEmailCooldown(email, ws.clientIP);

                    if (!cooldown.allowed) {
                        return callClient("register", ws, {
                            success: false,
                            linkingEmail: false,
                            nameValid: true,
                            pwValid: true,
                            emailValid: true,
                            message: "Please wait " + cooldown.secondsLeft + "s before requesting another email.",
                            name: name,
                            pw: pw,
                            email: email,
                            requiresVerification: false
                        });
                    }

                    let code = generate6DigitCode();
                    let expires = new Date(Date.now() + 15 * 60 * 1000);

                    await database_command("setPendingEmail", { id: users[0].id, email: email, code: code, expires: expires });
                    await server_register_send(email, code);

                    recordEmailSent(email, ws.clientIP);
                    linkingEmail = true;
                    requiresVerification = true;
                }
                else {
                    nameValid = false;
                }
            }
            else {
                nameValid = false;
            }
        }
    }

    // email validation
    if (!linkingEmail && nameValid && pwValid && emailValid) {
        if (hasEmail) {
            let cooldown = checkEmailCooldown(email, ws.clientIP);
            if (!cooldown.allowed) {
                return callClient("register", ws, {
                    success: false,
                    linkingEmail: false,
                    nameValid: true,
                    pwValid: true,
                    emailValid: true,
                    message: "Please wait " + cooldown.secondsLeft + "s before requesting another email.",
                    name: name,
                    pw: pw,
                    email: email,
                    requiresVerification: false
                });
            }
            let code = generate6DigitCode();
            let expires = new Date(Date.now() + 15 * 60 * 1000);

            pw = await hashPW(pw);
            success = await database_command("register_pending", {
                name: name,
                pw: pw,
                email: email,
                code: code,
                expires: expires,
                is_verified: 0
            });

            if (success) {
                await server_register_send(email, code);
                recordEmailSent(email, ws.clientIP);
                requiresVerification = true;
            }
        } else {
            pw = await hashPW(pw);
            success = await database_command("register_pending", {
                name: name,
                pw: pw,
                email: null,
                code: null,
                expires: null,
                is_verified: 1
            });
            requiresVerification = false;
        }
    }

    callClient("register", ws, {
        success: success,
        linkingEmail: linkingEmail,
        nameValid: nameValid,
        pwValid: pwValid,
        emailValid: emailValid,
        name: name,
        pw: pw,
        email: email,
        requiresVerification: requiresVerification
    });
}

async function server_register_send(email, code) {
    let subject = "Verification Code | Balnoom Account";
    let text = `
Thank you for showing interest in creating a Balnoom-wide account!

Your verification code is: ${code}

If you didn't create an account, you can safely ignore this E-mail.`;

    let html = `
<div style='background-color: #2B1B26; color: violet; font-size: 14px;'>
<p style='text-align: center;'>Thank you for showing interest in creating a Balnoom-wide account! Your account can be used across all of the games and sites that support it. <br /> <br />

Your verification code is: <br />
<span style='font-size: 32px; letter-spacing: 8px;'>${code}</span>

</p><hr />
<span style='color: gray;'>If you did not request an account, you can safely ignore this E-mail.</span>
</div>`;

    let success = await sendBrevoEmail(email, subject, text, html);
    return success; // bool
}

// 4. verify email
async function server_verify_email(ws, data) {
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";
    let code = String(data.body.code || "").trim();

    let check = await database_command("getVerificationData", { email: email });
    let success = false;
    let message = "";

    if (!check || check.length === 0) {
        message = "Account not found.";
    } else if (parseInt(check[0].is_verified) === 1 && !check[0].pending_email) {
        success = true;
        message = "Account is already verified.";
    } else if (!check[0].verify_code || String(check[0].verify_code).trim() !== code) {
        message = "Invalid verification code.";
    } else if (check[0].verify_expires && new Date(check[0].verify_expires).getTime() < Date.now()) {
        message = "Verification code has expired.";
    } else {
        if (check[0].pending_email) {
            await database_command("linkUserEmail", { id: check[0].id, email: check[0].pending_email });
            success = true;
            message = "Email successfully linked and verified.";
        } else {
            await database_command("markUserVerified", { email: email });
            success = true;
            message = "Email successfully verified.";
        }
        ws.playerID = check[0].id;
        ws.isGuest = false;
        ws.refer = check[0].acc_name;
    }

    callClient("verify_email", ws, { success: success, message: message, email: email });
}

// 5. resend verification
async function server_resend_verification(ws, data) {
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";
    let user = await database_command("getUserByEmail", { email: email });

    let success = false;
    let message = "";

    if (!user || user.length === 0) {
        message = "Account with this email does not exist.";
    } else if (user[0].is_verified === 1 && !user[0].pending_email) {
        message = "Account is already verified.";
    } else {
        let cooldown = checkEmailCooldown(email, ws.clientIP);
        if (!cooldown.allowed) {
            message = "Please wait " + cooldown.secondsLeft + "s before requesting another email.";
            return callClient("resend_verification", ws, { success: false, message: message });
        }
        if (user[0].verify_expires) {
            let diff = new Date(user[0].verify_expires).getTime() - Date.now();
            if (diff > 13 * 60 * 1000) {
                let secondsLeft = Math.ceil((diff - 13 * 60 * 1000) / 1000);
                message = "Please wait " + secondsLeft + "s before requesting another email.";
                return callClient("resend_verification", ws, { success: false, message: message });
            }
        }
        let code = generate6DigitCode();
        let expires = new Date(Date.now() + 15 * 60 * 1000);

        await database_command("setNewVerificationCode", { email: email, code: code, expires: expires });

        success = await server_register_send(email, code);
        recordEmailSent(email, ws.clientIP);
        message = "Verification code resent.";
    }

    callClient("resend_verification", ws, { success: success, message: message });
}

// 6. request password reset
async function server_request_password_reset(ws, data) {
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";
    let user = await database_command("getUserByEmail", { email: email });

    let success = false;
    let message = "";

    if (!user || user.length === 0) {
        message = "No account found with this email.";
    } else {
        let cooldown = checkEmailCooldown(email, ws.clientIP);

        // on cooldown?
        if (!cooldown.allowed) {
            message = "Please wait " + cooldown.secondsLeft + "s before requesting another email.";
            return callClient("request_password_reset", ws, { success: false, message: message });
        }
        if (user[0].reset_expires) {
            let diff = new Date(user[0].reset_expires).getTime() - Date.now();
            if (diff > 13 * 60 * 1000) {
                let secondsLeft = Math.ceil((diff - 13 * 60 * 1000) / 1000);
                message = "Please wait " + secondsLeft + "s before requesting another email.";
                return callClient("request_password_reset", ws, { success: false, message: message });
            }
        }

        // not on cooldown, we can send
        let code = generate6DigitCode();
        let expires = new Date(Date.now() + 15 * 60 * 1000);

        let updateResult = await database_command("setPasswordResetCode", { email: email, code: code, expires: expires });
        if (!updateResult) {
            message = "Failed to create reset code. Please try again.";
        } else {
            let subject = "Reset Password | Balnoom Account";

            let text = `
A password reset was requested for your account. Use this code to then change it.

Your verification code is: ${code}

If you did not request a password reset, you can safely ignore this E-mail.`;

            let html = `
<div style='background-color: #2B1B26; color: violet; font-size: 14px;'>
<p style='text-align: center;'>A password reset was requested for your account. Use this code to then change it. <br /> <br />

Your password reset code is: <br />
<span style='font-size: 32px; letter-spacing: 8px;'>${code}</span>

</p><hr />
<span style='color: gray;'>If you did not request a password reset, you can safely ignore this E-mail.</span>
</div>`;

            await sendBrevoEmail(email, subject, text, html);
            recordEmailSent(email, ws.clientIP);
            success = true;
            message = "Password reset code sent.";
        }
    }

    callClient("request_password_reset", ws, { success: success, message: message });
}

// 7. confirm password reset
async function server_confirm_password_reset(ws, data) {
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";
    let code = String(data.body.code || "").trim();
    let newPassword = (data.body && data.body.newPassword) ? String(data.body.newPassword) : "";

    let user = await database_command("getPasswordResetData", { email: email });
    let success = false;
    let message = "";

    if (!user || user.length === 0) message = "Account not found.";
    else if (!user[0].reset_code || String(user[0].reset_code).trim() !== code) message = "Invalid reset code.";
    else if (user[0].reset_expires && new Date(user[0].reset_expires).getTime() < Date.now()) message = "Reset code has expired.";
    else if (newPassword && newPassword.length <= 5) message = "Password must be at least 6 characters.";
    else {
        if (newPassword) {
            newPassword = await hashPW(newPassword);
            await database_command("updateUserPassword", { email: email, password: newPassword });
            success = true;
            message = "Password updated successfully.";
        } else {
            success = true;
            message = "Reset code verified.";
        }
    }

    callClient("confirm_password_reset", ws, { success: success, message: message });
}

// 8. login
async function server_login(ws, data) {
    let name = typeof data.body.username === "string" ? data.body.username.trim() : "";
    let pw = typeof data.body.password === "string" ? data.body.password : "";
    let email = typeof data.body.email === "string" ? data.body.email.trim() : "";

    let nameValid = true;
    let pwValid = true;
    let emailValid = true;
    let linkingEmail = false;

    // existing username validation
    let nameExists = await database_command("getUserNameExistence", { name: name });
    if (!nameExists || nameExists.length == 0) {
        nameValid = false;
    }

    // existing password for that user validation
    let passwordHash = await database_command("getUserPassword", { email: email, password: pw, name: name });
    if (passwordHash != undefined && passwordHash.length != 0) {
        passwordHash = passwordHash[0]["acc_password"];
        let passwordIsMine = await bcrypt.compare(pw, passwordHash);
        if (passwordIsMine == false) {
            pwValid = false;
        }
    }
    else pwValid = false;

    let existingUser = null;
    if (nameValid && pwValid) {
        let users = await database_command("getUserByName", { name: name });
        if (users && users.length > 0) {
            existingUser = users[0];
        }
    }

    if (existingUser && email.length > 0) {
        if (!existingUser.acc_email) {
            if (!email.includes("@")) {
                emailValid = false;
            } else {
                let emailExists = await database_command("getEmailExistence", { email: email });
                if (emailExists && emailExists.length > 0) {
                    emailValid = false;
                } else {
                    let cooldown = checkEmailCooldown(email, ws.clientIP);
                    if (!cooldown.allowed) {
                        return callClient("login", ws, {
                            success: false,
                            linkingEmail: false,
                            nameValid: true,
                            pwValid: true,
                            emailValid: true,
                            message: "Please wait " + cooldown.secondsLeft + "s before requesting another email.",
                            name: name,
                            pw: pw,
                            email: email,
                            isVerified: true
                        });
                    }
                    let code = generate6DigitCode();
                    let expires = new Date(Date.now() + 15 * 60 * 1000);
                    await database_command("setPendingEmail", { id: existingUser.id, email: email, code: code, expires: expires });
                    await server_register_send(email, code);
                    recordEmailSent(email, ws.clientIP);
                    linkingEmail = true;
                }
            }
        } else if (existingUser.acc_email.toLowerCase() !== email.toLowerCase()) {
            emailValid = false;
        }
    }

    /*
    let isVerified = false;
    let userData = await database_command("getUserByEmail", { email: email });
    if (userData && userData.length > 0 && userData[0].is_verified === 1) {
        isVerified = true;
    }*/

    let isVerified = await database_command("getUserVerified", { email: email })
    //console.log(isVerified);
    if (isVerified == undefined || isVerified.length == 0) isVerified = false;
    else isVerified = isVerified["is_verified"]; // things to not say at a party

    let success = nameValid && pwValid && emailValid && !linkingEmail;

    if (success) {
        let loadingPlayerID = await database_command("getID", { name: name, password: pw, email: email });
        //console.log("loadingPlayerID: " + loadingPlayerID);

        if (loadingPlayerID && loadingPlayerID.length > 0) {
            if (parseInt(loadingPlayerID[0].is_verified) !== 1) {
                isVerified = false;
                success = false;
            }
            else {
                ws.playerID = loadingPlayerID[0].id;
                server_logincheck(ws);
            }
        }
        else {
            success = false;
        }
    }

    callClient("login", ws, {
        success: success,
        linkingEmail: linkingEmail,
        nameValid: nameValid,
        pwValid: pwValid,
        emailValid: emailValid,
        isVerified: isVerified,
        name: name,
        pw: pw,
        email: email
    });
}

// 10. cloud upload
async function server_cloud_upload(ws, data) {
    let success = false;

    if (typeof(data.body.saveData) != "string") {
        // invalid format, not a string
        end();
        return;
    }
    if (data.body.saveData.length > MAX_LENGTH) {
        // too long, likely not a real save
        end();
        return;
    }

    let filename = ws.playerID + ".txt"; // having this and the ID separate might seem irrelevant but if we have multiple saves later it might not be

    async function createFile() {
        // file only contains the stringified JSON of the savefile
        console.log("writing into: " + filename);

        try {
            fs.writeFileSync("./savefiles/" + filename, data.body.saveData, "utf8");

            let saveData = JSON.parse(data.body.saveData);
            let hms = saveData.stats.hms;
            let name = saveData.profile.name;

            let exists = await database_command("downloadCloudSave", { id: ws.playerID });
            let suc = undefined;

            if (exists.length > 0) {
                // already exists
                if (exists.length > 1) {
                    // base v4.7 had a niche SQL error allowing duplicates of the same save slot, sooo here a script to clear
                    let dumptruck = await database_command("wipeCloudSave", { id: ws.playerID, saveslot: exists[0]["save_slot"] });
                    //console.log(dumptruck);
                    suc = await database_command("uploadCloudSave", { filename: filename, hms: hms, name: name, id: ws.playerID });
                }
                else {
                    // replace existing one
                    suc = await database_command("updateCloudSave", { filename: filename, hms: hms, name: name, id: ws.playerID, saveslot: exists[0]["save_slot"] });
                }
            }
            else {
                // what is this place?
                suc = await database_command("uploadCloudSave", { filename: filename, hms: hms, name: name, id: ws.playerID });
            }

            //console.log(suc);
            if (suc != undefined && suc.warningStatus != undefined && suc.warningStatus == 0) success = true;
        }
        catch (e) {
            console.log(e);
            success = false;
        }

        end();
    }

    function end() {
        callClient("cloud_upload", ws, { success: success });
    }

    if (!ws.isGuest && ws.playerID != undefined) {
        // writes into /savefiles/ dir
        fs.exists("savefiles", (e) => {
            if (e == false) {
                console.log("savefiles dir does not exist");
                fs.mkdir("savefiles", (e) => {
                    if (e) {
                        console.log("error creating savefiles dir");
                        end();
                    }
                    else {
                        console.log("created savefiles dir");
                        createFile();
                    }
                });
            }
            else {
                //console.log("savefiles dir exists");
                createFile();
            }
        });
    }
}

// 11. cloud download
async function server_cloud_download(ws, data) {
    let savedata = "";

    let dbData = await database_command("downloadCloudSave", { id: ws.playerID });
    if (dbData != undefined && dbData.length > 0) dbData = dbData[dbData.length - 1];
    else return false;
    //console.log(ws.playerID, dbData);

    let filename = dbData.filename;
    let name = dbData.save_name;
    let hms = dbData.save_hms;
    let updated = dbData.updated;

    if (!ws.isGuest && ws.playerID != undefined) {
        fs.exists("savefiles/" + filename, (e) => {
            if (e) {
                // file exists, load it
                savedata = fs.readFileSync("savefiles/" + filename, "utf-8");
            }

            callClient("cloud_download", ws, { success: e, savedata: savedata, name: name, hms: hms, updated: updated });
        });
    }
}

// 12. logout
async function server_account_logout(ws, data) {
    ws.playerID = undefined;
    ws.isGuest = true;
    callClient("logout", ws, {});
}

// 13. redeem reward code
async function server_redeem_reward_code(ws, data) {
    let playerID = ws.playerID;

    // guests can not redeem
    if (ws.isGuest) {
        callClient("redeem_reward_code", ws, { message: "You need to be logged in to redeem", success: false });
        return;
    }

    // is this a real code?
    let codeExists = await database_command("rewardCodeCheckExistence", { code: data.body.code });
    if (codeExists.length == 0) {
        callClient("redeem_reward_code", ws, { message: "This code does not exist", success: false });
        return;
    }
    let codeID = codeExists[0]["reward_id"];
    let rewardType = codeExists[0]["reward_type"];
    let rewardValue = codeExists[0]["reward_value"];
    let valmessage = codeExists[0]["message"];
    let expires = codeExists[0]["expires"];
    expires = new Date(expires);
    //expires = expires.toLowerCase().split("t")[0].replaceAll("-", "");
    expires = (expires.getUTCFullYear()) + "" + ((expires.getUTCMonth() + 1).toString().length == 1 ? "0" + (expires.getUTCMonth() + 1) : (expires.getUTCMonth() + 1)) + (expires.getUTCDate().toString().length == 1 ? "0" + expires.getUTCDate() : expires.getUTCDate());
    //console.log(expires);

    // expired?
    let today = new Date();
    today = (today.getUTCFullYear()) + "" + ((today.getUTCMonth() + 1).toString().length == 1 ? "0" + (today.getUTCMonth() + 1) : (today.getUTCMonth() + 1)) + (today.getUTCDate().toString().length == 1 ? "0" + today.getUTCDate() : today.getUTCDate());
    if (today >= expires) {
        callClient("redeem_reward_code", ws, { message: "This code is expired", success: false });
        return;
    }

    // have we already used it?
    let codeUsed = await database_command("rewardCodeCheckUsed", { code: codeID, userID: playerID });
    //console.log(codeUsed);
    if (codeUsed.length > 0) {
        callClient("redeem_reward_code", ws, { message: "You already used this code", success: false });
        return;
    }

    // seems legit
    let success = await database_command("rewardCodeRedeem", { code: codeID, userID: playerID });
    success = success != undefined && success != false;
    if (success == false) {
        callClient("redeem_reward_code", ws, { message: "An unknown error occured", success: false });
        return;
    }

    callClient("redeem_reward_code", ws, { message: "Reward Code redeemed successfully", success: success, valtype: rewardType, value: rewardValue, code: data.body.code, expires: expires, valmessage: valmessage });
}

// 14. report crash
async function server_report_crash(ws, data) {
    // user clicked report button after game crashed during loading OR on error
    // guest -> log into console + write into file
    // user -> discord webhook + write into file
    let success = true;
    let message = "";

    // guest?
    if (ws.isGuest || ws.playerID == undefined) {
        success = false;
        // guests have no ID so we can't confirm anti-spam
        // however, we can at least log it into the server...
        console.log("[!] Crash report from Guest: " + ws.refer + " type " + data.body.type);
        console.log("[!] " + data.body.e + " " + data.body.stack);
        console.log("[!] " + data.body.playerInfo + " " + data.body.progress);
        message += "Logged report into server console successfully<br />";
    }

    // for both guests and proper users: write into file
    let fileExists = fs.existsSync("crash_reports.txt");
    if (!fileExists) {
        console.log("Creating crash_reports.txt");
        fs.writeFileSync("crash_reports.txt", "", "utf8");
        message += "You are the first in the crash reports file, congratulations!<br />";
    }

    let writingData = "\n\n" + "[!] Crash report from Guest: " + ws.refer + " type " + data.body.type
        + "\n" + data.body.e + " " + data.body.stack
        + "\n" + data.body.playerInfo + " " + data.body.progress
        + "\n" + new Date().toString();
    writingData.replaceAll("<br />", "\n");
    writingData.replaceAll("<br>", "\n");
    let writingSuccess = true;

    try {
        fs.appendFileSync("crash_reports.txt", writingData);
    }
    catch (e) {
        console.log("Error: couldn't write into crash_reports.txt");
        message += "Something went wrong with the crash report file!<br />";
        writingSuccess = false;
    }
    if (writingSuccess) {
        message += "Logged report into crash report file successfully<br />";
    }

    // everything below is for anti-spam and sending into discord webhook

    // has the player already submitted in the past 24h? ignore then
    if (success) {
        let reportedRecently = await database_command("getReportCrash", { id: ws.playerID });
        if (reportedRecently && reportedRecently.length > 0) {
            // already reported in last 24h ...
            message += "Anti-spam: max. 1 report every 24h gets sent directly!<br />";
            success = false;
        }
    }

    // put into db
    if (success) {
        let reportIt = await database_command("updateReportCrash", { id: ws.playerID });
        if (reportIt == false) success = false; // update needs to be successful
    }

    // let's send it!
    if (success) {
        let webhookUrl = process.env.REPORT_WEBHOOK;

        try {
            let discordData = new FormData();

            discordData.append('payload_json', JSON.stringify({
                embeds: [{
                    title: "Shgabb Clicker v" + data.body.gameVersion + " crashed (" + data.body.type + "):",
                    fields: [
                        { name: 'Info: ', value: data.body.e + " " + data.body.stack || '' },
                        { name: 'Loading progress: ', value: data.body.progress || '' },
                        { name: 'Player: ', value: data.body.playerInfo || '' },
                        { name: 'User: ', value: ws.refer || '' },
                    ],
                    timestamp: new Date().toISOString()
                }]
            }));

            await fetch(webhookUrl, {
                method: 'POST',
                body: discordData
            });

            message += "Sent report into webhook successfully!<br />";

        } catch (error) {
            console.error('Error:', error);
        }
    }

    if (message.substr(message.length - 6) == "<br />") message = message.substr(0, message.length - 6);
    callClient("report_crash", ws, { success: success, message: message });
}



// database fun
var db_connection;
var db_connected = false;

async function database_connect() {
    try {
        if (!db_connection) {
            db_connection = mysql.createPool({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 10000
            });
        }

        const testConnection = await db_connection.getConnection();
        testConnection.release();

        // add missing columns to the database, if needed
        await db_connection.query("ALTER TABLE tbl_users MODIFY COLUMN reset_expires DATETIME DEFAULT NULL").catch(() => {});
        await db_connection.query("ALTER TABLE tbl_users MODIFY COLUMN acc_email VARCHAR(255) NULL DEFAULT NULL").catch(() => {});
        const [userCols] = await db_connection.query(
            "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tbl_users'"
        ).catch(() => [[]]);
        const userColSet = new Set((userCols || []).map(c => c.COLUMN_NAME));
        if (!userColSet.has('pending_email')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN pending_email VARCHAR(255) DEFAULT NULL").catch(() => {});
        }
        if (!userColSet.has('is_verified')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN is_verified TINYINT(1) DEFAULT 0").catch(() => {});
        }
        if (!userColSet.has('verify_code')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN verify_code VARCHAR(6) DEFAULT NULL").catch(() => {});
        }
        if (!userColSet.has('verify_expires')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN verify_expires DATETIME DEFAULT NULL").catch(() => {});
        }
        if (!userColSet.has('reset_code')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN reset_code VARCHAR(6) DEFAULT NULL").catch(() => {});
        }
        if (!userColSet.has('reset_expires')) {
            await db_connection.query("ALTER TABLE tbl_users ADD COLUMN reset_expires DATETIME DEFAULT NULL").catch(() => {});
        }

        console.log("\x1b[32m[INF] Connection to DB successful");
        db_connected = true;

        //database_command("test");

    } catch (error) {
        console.error("\x1b[31m[INF] Connection to DB failed: " + error.message);
        db_connected = false;
    }
}

async function database_command(cmdname = "", data = {}) {
    if (!db_connection) {
        await database_connect();
    }
    if (db_connected == false) {
        console.log("\x1b[31m  [DBC] command " + cmdname + " cannot be executed: no DB connection");
    }

    try {
        let results;
        switch (cmdname) {
            case "test":
                [results] = await db_connection.query(
                    "SELECT CURRENT_TIMESTAMP"
                    //'SELECT * FROM `tbl_users` WHERE `name` = ? AND `age` > ?',
                    //['Olaf', 45]
                );
                break;



            case "getID":
                [results] = await db_connection.query(
                    "SELECT tbl_users.id, tbl_users.is_verified FROM tbl_users WHERE tbl_users.acc_name = ? LIMIT 1",
                    [data.name]
                );
                break;

            case "register_pending":
                [results] = await db_connection.query(
                    "INSERT INTO tbl_users (acc_email, acc_name, acc_password, is_verified, verify_code, verify_expires) VALUES (?, ?, ?, ?, ?, ?)",
                    [data.email || null, data.name, data.pw, data.is_verified !== undefined ? data.is_verified : 0, data.code || null, data.expires || null]
                );
                break;

            case "getUserNameExistence":
                [results] = await db_connection.query(
                    "SELECT tbl_users.acc_name FROM tbl_users WHERE tbl_users.acc_name = ? LIMIT 1;",
                    [data.name]
                );
                break;

            case "getEmailExistence":
                //console.log(data.email, JSON.stringify(data));
                [results] = await db_connection.query(
                    "SELECT tbl_users.acc_email FROM tbl_users WHERE tbl_users.acc_email = ? LIMIT 1;",
                    [data.email]
                );
                //console.log(results, results[0]);
                break;

            case "getUserByEmail":
                [results] = await db_connection.query(
                    "SELECT * FROM tbl_users WHERE tbl_users.acc_email = ? OR tbl_users.pending_email = ? LIMIT 1;",
                    [data.email, data.email]
                );
                break;

            case "getUserByName":
                [results] = await db_connection.query(
                    "SELECT * FROM tbl_users WHERE tbl_users.acc_name = ? LIMIT 1;",
                    [data.name]
                );
                break;

            case "getUserPassword":
                [results] = await db_connection.query(
                    "SELECT tbl_users.acc_password FROM tbl_users WHERE tbl_users.acc_name = ? LIMIT 1;",
                    [data.name]
                );
                break;

            case "getVerificationData":
                [results] = await db_connection.query(
                    "SELECT tbl_users.id, tbl_users.acc_name, tbl_users.acc_email, tbl_users.pending_email, tbl_users.is_verified, tbl_users.verify_code, tbl_users.verify_expires FROM tbl_users WHERE tbl_users.acc_email = ? OR tbl_users.pending_email = ? LIMIT 1;",
                    [data.email, data.email]
                );
                break;

            case "markUserVerified":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET is_verified = 1, verify_code = NULL, verify_expires = NULL WHERE acc_email = ?",
                    [data.email]
                );
                break;

            case "getUserVerified":
                [results] = await db_connection.query(
                    "SELECT is_verified FROM tbl_users WHERE acc_email = ?",
                    [data.email]
                );
                break;

            case "setPendingEmail":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET pending_email = ?, verify_code = ?, verify_expires = ? WHERE id = ?",
                    [data.email, data.code, data.expires, data.id]
                );
                break;

            case "linkUserEmail":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET acc_email = ?, pending_email = NULL, is_verified = 1, verify_code = NULL, verify_expires = NULL WHERE id = ?",
                    [data.email, data.id]
                );
                break;

            case "setNewVerificationCode":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET verify_code = ?, verify_expires = ? WHERE acc_email = ? OR pending_email = ?",
                    [data.code, data.expires, data.email, data.email]
                );
                break;

            case "setPasswordResetCode":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET reset_code = ?, reset_expires = ? WHERE acc_email = ?",
                    [data.code, data.expires, data.email]
                );
                break;

            case "getPasswordResetData":
                [results] = await db_connection.query(
                    "SELECT tbl_users.reset_code, tbl_users.reset_expires FROM tbl_users WHERE tbl_users.acc_email = ? LIMIT 1;",
                    [data.email]
                );
                break;

            case "updateUserPassword":
                [results] = await db_connection.query(
                    "UPDATE tbl_users SET acc_password = ?, reset_code = NULL, reset_expires = NULL WHERE acc_email = ?",
                    [data.password, data.email]
                );
                break;

            case "ping":
                [results] = await db_connection.query(
                    "INSERT INTO shg_user_activity (user_id) VALUES (?) ON DUPLICATE KEY UPDATE shg_user_activity.last_activity = CURRENT_TIMESTAMP",
                    [data.playerID]
                );
                break;

            case "playercount":
                [results] = await db_connection.query(
                    "SELECT COUNT(shg_user_activity.user_id) AS 'pcount' FROM shg_user_activity WHERE last_activity > NOW() - INTERVAL 30 DAY;",
                    []
                );
                break;

            case "uploadCloudSave":
                [results] = await db_connection.query(
                    "INSERT INTO shg_user_saves (user_id, save_slot, file_ref, save_name, save_hms, updated) VALUES (?, 1, ?, ?, ?, CURRENT_TIMESTAMP);",
                    [data.id, data.filename, data.name, data.hms, data.id]
                );
                break;

            case "updateCloudSave":
                [results] = await db_connection.query(
                    "UPDATE shg_user_saves SET file_ref = ?, save_name = ?, save_hms = ?, updated = CURRENT_TIMESTAMP WHERE save_slot = ? AND user_id = ?;",
                    [data.filename, data.name, data.hms, data.saveslot, data.id]
                );
                break;

            case "wipeCloudSave":
                [results] = await db_connection.query(
                    "DELETE FROM shg_user_saves WHERE save_slot = ? AND user_id = ?;",
                    [data.saveslot, data.id]
                );
                break;

            case "downloadCloudSave":
                [results] = await db_connection.query(
                    "SELECT file_ref AS filename, save_name, save_hms, updated, save_slot FROM shg_user_saves WHERE user_id = ?;",
                    [data.id]
                );
                break;

            case "rewardCodeCheckExistence":
                [results] = await db_connection.query(
                    "SELECT reward_id, reward_type, reward_value, expires, message FROM shg_reward_codes WHERE code = ? LIMIT 1;",
                    [data.code]
                );
                break;

            case "rewardCodeCheckUsed":
                [results] = await db_connection.query(
                    "SELECT created FROM shg_reward_redeemed WHERE reward_id = ? AND user_id = ? LIMIT 1;",
                    [data.code, data.userID]
                );
                break;

            case "rewardCodeRedeem":
                [results] = await db_connection.query(
                    "INSERT INTO shg_reward_redeemed (reward_id, user_id) VALUES (?, ?);",
                    [data.code, data.userID]
                );
                break;

            case "updateReportCrash":
                [results] = await db_connection.query(
                    "INSERT INTO shg_report_crashes (user_id, reports) VALUES (?, reports + 1) ON DUPLICATE KEY UPDATE reports = reports + 1;",
                    [data.id]
                );
                break;

            case "getReportCrash":
                [results] = await db_connection.query(
                    "SELECT * FROM `shg_report_crashes` WHERE user_id = ? AND last_activity < now() + INTERVAL 1 DAY LIMIT 1;",
                    [data.id]
                );
                break;
        }

        if (results && results.warningStatus === undefined) console.log("\x1b[0m  [DBC] command " + cmdname + " success: " + JSON.stringify(results));
        else if (results && results.warningStatus !== undefined && results.warningStatus !== 0) console.log("\x1b[31m  [DBC] command " + cmdname + " warning: " + results.warningStatus);
        return results;
    } catch (err) {
        console.log("\x1b[31m  [DBC] command " + cmdname + " error: " + err);
        return false;
    }
}

database_connect();
