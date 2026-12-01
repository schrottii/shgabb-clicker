/*
client-side code that talks to the server-side
*/

var socket;
var timeOutIntervals = [3000, 3000, 5000, 10000, 15000, 30000];
var timeOutProgress = 0;
var timeOutSecondsSince = 0;

var isLoggedIn = false;

// generalized functions
function isConnectedToServer() {
    return socket && socket.readyState === WebSocket.OPEN;
}

async function callServer(command, body = "") {
    if (isConnectedToServer()) {
        let payload = {
            command: command,
            body: body
        };
        socket.send(JSON.stringify(payload));
    }
    else {
        console.log("Can't communicate with server: socket not ready");
        document.getElementById("serverStatusImage").src = "images/server/done.png";
    }
}

function onServerConnect() {
    client_playercount(game.profile.id);
    client_account_logincheck();
    //client_account_logincheck();

    timeOutProgress = 0; // reset

    document.getElementById("serverStatusImage").src = "images/server/active.png";
}

function connectToServer() {
    let socketURL = (window.location.href.includes("localhost") || window.location.href.includes("127.0.0.1")) ? 'ws://localhost:3000' : 'wss://api-shgabb-clicker.balnoom.com';

    let savedName = "";
    let savedPassword = "";
    let savedEmail = "";

    // get cached login & auto-login with that
    let cachedLogin = localStorage.getItem("balnoomLogin");
    if (cachedLogin != null) {
        cachedLogin = JSON.parse(cachedLogin);
        if (cachedLogin.name && cachedLogin.pw) {
            savedName = cachedLogin.name;
            savedPassword = cachedLogin.pw;
            savedEmail = cachedLogin.email || "";
            console.log("Found cached login, using that");
        }
    }

    socketURL += `?name=${encodeURIComponent(savedName)}&email=${encodeURIComponent(savedEmail)}&pw=${encodeURIComponent(savedPassword)}&id=${encodeURIComponent(game.profile.id)}&gamever=${gameVersion}`;

    socket = new WebSocket(socketURL);

    socket.onopen = () => {
        console.log("Server: connection successful");
        onServerConnect();
    };

    socket.onmessage = (event) => {
        document.getElementById("serverStatusImage").src = "images/server/active.png";

        try {
            let data = JSON.parse(event.data);

            switch (data.type) {
                // request + reply
                case "playercount":
                    client_playercount_reply(data);
                    break;
                case "logincheck":
                    client_account_logincheck_reply(data);
                    break;
                case "register":
                    client_account_register_reply(data);
                    break;
                case "verify_email":
                    client_verify_email_reply(data);
                    break;
                case "resend_verification":
                    client_resend_verification_reply(data);
                    break;
                case "request_password_reset":
                    client_request_password_reset_reply(data);
                    break;
                case "confirm_password_reset":
                    client_confirm_password_reset_reply(data);
                    break;
                case "login":
                    client_account_login_reply(data);
                    break;
                case "cloud_upload":
                    client_cloud_upload_reply(data);
                    break;
                case "cloud_download":
                    client_cloud_download_reply(data);
                    break;
                case "logout":
                    client_account_logout_reply(data);
                    break;
                case "redeem_reward_code":
                    client_redeem_reward_code_reply(data);
                    break;
                case "report_crash":
                    client_report_crash_reply(data);
                    break;

                // reply only
                case "old_version":
                    client_old_version_reply(data);
                    break;

                default:
                    console.error("Server error: " + data.message);
                    break;
            }
        } catch (e) {
            console.log("Invalid JSON: " + event.data);
        }
    };

    socket.onclose = () => {
        // we got disconnected!
        // figure out timeout length, go to next step
        let timeOutLength = timeOutIntervals[timeOutProgress];
        if (timeOutProgress < timeOutIntervals.length - 1) timeOutProgress++;
        timeOutSecondsSince = 0;

        // try again then...
        console.log(renderServerReconnectText());
        setTimeout(connectToServer, timeOutLength);
    };

    socket.onerror = (error) => {
        console.error("WebSocket Error: " + error);
    };
}

function disconnectFromServer() {
    //socket.close();
    isLoggedIn = false;
    client_account_logout();
    document.getElementById("serverStatusImage").src = "images/server/done.png";
}

function renderServerReconnectText(time) {
    if (time) timeOutSecondsSince += time;

    let timeOutLength = timeOutIntervals[timeOutProgress];
    let retryingIn = Math.max(0, Math.round(timeOutLength / 1000) - timeOutSecondsSince).toFixed(0);

    if (retryingIn == "0") return "Disconnected from server. Retrying right now" + ".".repeat(Math.floor(timeOutSecondsSince) % 4);
    return "Disconnected from server. Retrying in " + retryingIn + " seconds...";
}

// extra code by d0ktorek
async function reportAntiCheatViolation(reason = 'console-activity', source = 'client-console') {
    try {
        /*
        if (antiCheatReportedThisSession) return;
        if (!isBackendAvailable()) return;
        antiCheatReportedThisSession = true;
        const stored = getStoredNick();
        const resolved = resolveActiveUsername({ allowAuto: true });
        const username = (resolved && resolved.username) || stored || `unknown-${String(getClientId()).slice(0, 8)}`;
        const payload = {
            username,
            clientId: getClientId(),
            reason: String(reason || 'console-activity').slice(0, 120),
            source: String(source || 'client-console').slice(0, 64),
            detectedAt: new Date().toISOString()
        };
        await fetch('/api/player/anticheat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        */
        console.log("no no no");
        report("eval", 10);

        // something to block online access here
    } catch { }
}

// extra code by d0ktorek
function initConsoleAntiCheatDetector() {
    try {
        if (window.__SM_AC_INIT) return;
        window.__SM_AC_INIT = true;

        const originalEval = window.eval;
        if (typeof originalEval === 'function') {
            window.eval = function (...args) {
                // Trigger only when executable code is evaluated, not when DevTools is merely opened.
                reportAntiCheatViolation('console-command-eval', 'runtime-hook');
                return originalEval.apply(this, args);
            };
        }

        const OriginalFunction = window.Function;
        if (typeof OriginalFunction === 'function') {
            const WrappedFunction = function (...args) {
                reportAntiCheatViolation('console-command-function', 'runtime-hook');
                return OriginalFunction(...args);
            };
            WrappedFunction.prototype = OriginalFunction.prototype;
            window.Function = WrappedFunction;
        }
    } catch { }
}
initConsoleAntiCheatDetector();

/*
what to run: 
node server.js
npx serve -l 5000

(possibly) 
npm install ws
npm install dotenv mysql2
*/