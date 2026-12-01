var modals = {};
var currentModal = "";
var modalContainer = document.getElementById("modals");
var modalContentContainer = document.getElementById("modalsContent");

var loadedCloudSave = "";

function toggleModal(name, forcemode = "") {
    if (modals[name] == undefined && name != "") return false;

    if ((name == currentModal || forcemode == "close") && forcemode != "open") {
        // CLOSE
        // is already current
        currentModal = "";
        modalContainer.style.display = "none";
    }
    else {
        // OPEN
        // open it and set as current
        modalContentContainer.innerHTML = modals[name].render();

        modals[name].open();

        currentModal = name;
        modalContainer.style.opacity = "0%";
        modalContainer.style.display = "block";
    }
}

class Modal {
    constructor(title, content, tickFunction) {
        this.title = title;
        this.content = content;
        this.tickFunction = tickFunction != undefined ? tickFunction : "() => {}";

        let uiElements = content.split("id=");
        for (let e = 0; e < uiElements.length; e++) {
            if (uiElements[e][0] !== "'" && uiElements[e][0] !== '"') {
                uiElements.splice(e, 1);
                e--;
            }
            else {
                //if (uiElements[e][0] === '"') console.log(uiElements[e].split('"')[1]);
                if (uiElements[e][0] === "'") uiElements[e] = uiElements[e].split("'")[1];
                if (uiElements[e][0] === '"') uiElements[e] = uiElements[e].split('"')[1];
            }
        }
        this.uiElementsNames = uiElements;
        this.writeCache = {};
    }

    render() {
        return `<span class="modal-close" onclick="toggleModal('', 'close');">&times;</span>
        <h2 style='margin-left: 60px;'>${this.title}</h2>
        <hr style='clear: both;' />
        ${this.content}`;
    }

    open() {
        let uiElements = {};

        for (let e of this.uiElementsNames) {
            uiElements[e] = document.getElementById(e);
        }
        this.uiElements = uiElements;
    }

    write(element, text) {
        if (this.uiElements[element] == undefined || this.uiElements[element].innerHTML == undefined) return false;
        if (this.uiElements[element].innerHTML == this.writeCache[element]) return true;
        this.uiElements[element].innerHTML = this.writeCache[element] = text;
        return true;
    }
}

modals = {
    "default": new Modal("This is an example modal",
        ` 
        My favorite food is: <span id="modal-text1"></span> <br />
        Shgabb amount: <span id='shgabbAmount69'>0</span> <br />
        <img src='images/arti/sosnog.png' style='height: 50%;' />
        `,
        (m, tick) => {
            if (Math.random() >= 0.99) m.write("modal-text1", ["cheese", "pizza", "casserole"][Math.floor(Math.random() * 3)]);
            m.write("shgabbAmount69", game.shgabb);
        }
    ),
    "welcomeback": new Modal("Welcome back to Shgabb Clicker v" + gameVersion,
        ` 
        <h3>Welcome back, <span id="modal-playername"></span></h3>
        <br />
        
        <canvas style="display: none;" id="profileCanvas2" class="playerProfile"></canvas><br />

        <br /> <br />

        <button class="shbookButton modalButton" onclick="toggleModal('welcomeback', 'close'); toggleModal('welcomenew');">Not you? / Wrong savefile?</button>
        <br /><br />

        <button class="shbookButton modalButton" onclick="startMusic(); toggleModal('welcomeback', 'close');">Start</button>
        <button class="shbookButton modalButton" onclick="startMusic(true); toggleModal('welcomeback', 'close');">Start muted</button>

        <br /><br /><br style='clear: both;' />
        <span style='float: right;'><sub>${legalOwner}</sub></span><br style='clear: both;' />
        <span style='float: center;'><sub>${legalLinks}</sub></span><br style='clear: both; margin-bottom: 48px;' />
        <span style='float: left; margin-top: -48px;'><img src='images/features/bananatree.png' /></span>
        `,
        (m, tick) => {
            m.write("modal-playername", game.profile.name + "<br />HMS: " + game.stats.hms + "<br />Play time: " + (game.stats.playTime > 18000 ? (statLoader("playTime", false) / 3600).toFixed(1) + " hours" : statLoader("playTime")));

            if (game.stats.hms >= 100) {
                profileCanvas = document.getElementById("profileCanvas2");
                pctx = profileCanvas.getContext("2d");

                profileCanvas.style.display = "";
                renderPlayerProfile();
            }
        }
    ),
    "welcomenew": new Modal("Welcome to Shgabb Clicker",
        ` 
        <h3>Returning player?</h3>
        If you are a returning player: <br />
        
        <button class="shbookButton modalButton" onclick="let result = importButton(); if (result === true) { toggleModal('welcomenew', 'close'); toggleModal('welcomeback'); }">Import save code</button>
        <button class="shbookButton modalButton" onclick="toggleModal('welcomenew', 'close'); toggleModal('cloudsave');">Import from cloud save</button>
        ` + (isSaveExisting() ? `<button class="shbookButton" style="vertical-align: middle; width: 20%; height: 64px;" onclick="toggleModal('welcomenew', 'close'); toggleModal('welcomeback');">Go to "Welcome back" screen</button>` : "")
        //<button class="shbookButton" style="width: 20%; height: 64px;" onclick="deleteGame();">Delete existing save</button>
        + `
        <br /><br />

        <h3>New player?</h3>
        <span id="modal-newsavetext" /></span> <br />
        <button class="shbookButton modalButton" onclick="createNewSaveFromModal();">Create new save</button>

        <br /><br /><br style='clear: both;' />
        <span style='float: right;'><sub>${legalOwner}</sub></span><br style='clear: both;' />
        <span style='float: center;'><sub>${legalLinks}</sub></span><br style='clear: both; margin-bottom: 48px;' />
        <span style='float: left; margin-top: -48px;'><img src='images/server/welcome.png' /></span>
        `,
        (m, tick) => {
            m.write("modal-newsavetext", !isSaveExisting() ? "If you are ready to start your journey:" : "Pressing this will create a new save and DELETE the one you currently have. (" + game.stats.hms + " HMS)")
        }
    ),
    "welcomenewsave": new Modal("Welcome: creating new save",
        ` 
        <h3>Start settings</h3>
        All of these are optional and can be changed later. In the game you will have a lot more settings! <br />
        <table align='center' style="background-color: rgb(150, 150, 255);">
        <tr><td><input style='transform: scaleX(400%) scaleY(150%)' type="checkbox" id="welcomenewsave-sound"></td><td>Start with sound</td></tr>
        <tr><td><input style='transform: scaleX(400%) scaleY(150%)' type="checkbox" id="welcomenewsave-tutorial"></td><td>Start tutorial</td></tr>
        <tr><td><input type="text" maxlength="16" size="16" id="welcomenewsave-username"></td><td>Username</td></tr>
        </table>

        <h3>Your start data</h3>
        <ul style="margin-left: 30%; width: 40%; text-align: left;">
        <li>Game version: v${gameVersion}</li>
        <li>Start date: ${formatDate(today())}</li>
        </ul>
        <br />

        <h3>Create the new save</h3>
        <button class="shbookButton modalButton" onclick="createNewSave();">Start</button>
        `,
        (m, tick) => {
        }
    ),
    "accountmanagement": new Modal("Account management",
        `
        <span id="accountLoginStatus"></span><br /><br />

        <div id="loginArea" style="display: none;">
            <table align='center' style="background-color: rgb(150, 150, 255); font-size: 24px;">
            <tr><td><input id="cloudSave-username" type="text" inputmode="text" maxlength="32" size="32" style="font-size: 24px;"></td><td>Username</td></tr>
            <tr><td><input id="cloudSave-password" type="password" inputmode="text" maxlength="64" size="32" style="font-size: 24px;"></td><td><img onclick="eyePassword('cloudSave-password');" style='float: left;' src='images/server/eye.png' />Password</td></tr>
            <tr><td><input id="cloudSave-email" type="email" inputmode="email" maxlength="64" size="32" style="font-size: 24px;"></td><td>E-Mail (optional)</td></tr>
            </table>

            <button class="shbookButton modalButton" onclick="client_account_register();">Register</button>
            <button class="shbookButton modalButton" onclick="client_account_login();">Login</button>
            <br /><br />
        </div>

        <div id="cloudsaveArea" style="display: none;">
            <h3>Open cloud save</h3>
            <button class="shbookButton modalButton" onclick="toggleModal('accountmanagement', 'close'); toggleModal('cloudsave');"><img src="images/server/cloudsave.png" class="currency" /> Cloud Save</button><br />
            <br /><br />
        </div>
        <span id="cloudsaveloggedout"></span>

        <div id="verifyCodeArea" style="display: none;">
            <h3>Verify e-mail</h3>
            <input id="verify-code" type="text" maxlength="6" size="6" inputmode="numeric" style="font-size: 24px;"></td><td>6 digit verify code
            <button class="shbookButton modalButton" onclick="client_verify_email();">Verify</button>
            <br />
            <button class="shbookButton modalButton" onclick="client_resend_verification();">Resend Verification</button>
            <br /><br />
        </div>

        <div id="resetPasswordArea">
            <h3>Reset password</h3>
            Can't access your account? Click here to recover: <br />
            <button class="shbookButton modalButton" onclick="toggleModal('accountmanagement', 'close'); toggleModal('resetpassword');">Request password reset</button>
            <br /><br />
        </div>

        <div id="logoutArea" style="display: none;">
            <button class="shbookButton modalButton" onclick="disconnectFromServer();">Log out</button>
            <br /><br />
        </div>
        `,
        (m, tick) => {
            if (!isConnectedToServer()) {
                toggleModal("accountmanagement", "close");
                toggleModal("serverdisconnect");
                return;
            }

            document.getElementById("loginArea").style.display = isLoggedIn ? "none" : "";
            document.getElementById("logoutArea").style.display = !isLoggedIn ? "none" : "";

            if (isLoggedIn) {
                //m.write("verifyCodeArea", `

                m.write("cloudsaveloggedout", "");
                document.getElementById("cloudsaveArea").style.display = "";

                document.getElementById("verifyCodeArea").style.display = "none";
                document.getElementById("resetPasswordArea").style.display = "";
            }
            else {
                m.write("cloudsaveloggedout", "Log in to access cloud save<br /><br />");
                document.getElementById("cloudsaveArea").style.display = "none";
            }
        }
    ),
    "cloudsave": new Modal("<img src='images/server/cloudsave.png' class='currency' /> Cloud Save",
        `
        <span id="cloudSaveStatus"></span><br /><br />

        <table align='center' style="background-color: rgb(150, 150, 255); font-size: 24px;">
        <button class="shbookButton modalButton" onclick="client_cloud_upload();">Upload save</button>
        <button class="shbookButton modalButton" onclick="client_cloud_download();">Download save</button>
        </table>
        <br />

        <div id="loadedcloudsaveArea" style="display: none;">
            <span id="cloudSaveStatus2"></span> <br />

            <button class="shbookButton modalButton" onclick="importGame(loadedCloudSave, false);">Load this save</button>
            <button class="shbookButton modalButton" onclick="importGame(loadedCloudSave, true);">Load this save + settings</button>
            <button class="shbookButton modalButton" onclick="copyCloudSave();">Copy to clipboard</button>
            <br /><br />
        </div>
        `,
        (m, tick) => {
            if (!isConnectedToServer()) {
                toggleModal("accountmanagement", "close");
                toggleModal("serverdisconnect");
                return;
            }
            if (!isLoggedIn) {
                toggleModal("cloudsave", "close");
                toggleModal("accountmanagement");
            }
        }
    ),
    "resetpassword": new Modal("Reset Password",
        `
        <span id="accountLoginStatus"></span><br /><br />

        Enter your address here, then press the button. An E-Mail will be sent to confirm it is your account. <br />
        <input id="cloudSave-email" type="text" maxlength="64" size="32" style="font-size: 24px;"> E-Mail <br />
        <button class="shbookButton modalButton" onclick="sendPasswordResetEmail();">Send E-Mail</button>
        <br /><br />

        <div id="verifyCodeArea" style="display: none;">
            Enter your received six digit code here: <br />
            <input id="verify-code" type="text" maxlength="6" size="6" style="font-size: 24px;"> <br />
            <button class="shbookButton modalButton" onclick="client_confirm_password_reset();">Verify</button>
        </div>
        `,
        (m, tick) => {
            /*if (isLoggedIn) {
                toggleModal("resetpassword", "close");
                toggleModal("accountmanagement");
            }*/
        }
    ),
    "resetpassword2": new Modal("Reset Password",
        `
        <span id="accountLoginStatus"></span><br /><br />

        Enter your new password here. <br />
        <table align='center' style="background-color: rgb(150, 150, 255); font-size: 24px;">
            <tr><td><input id="newpassword" type="password" maxlength="64" size="32" style="font-size: 24px;"></td><td><img onclick="eyePassword('newpassword');" src='images/server/eye.png' /></td><td>New password</td></tr>
            <tr><td><input id="newpassword2" type="password" maxlength="64" size="32" style="font-size: 24px;"></td><td><img onclick="eyePassword('newpassword2');" src='images/server/eye.png' /></td><td>Repeat new password</td></tr>
        </table>

        <button class="shbookButton modalButton" onclick="client_submit_new_password();">Change</button>
        `,
        (m, tick) => {
            /*if (isLoggedIn) {
                toggleModal("resetpassword2", "close");
                toggleModal("accountmanagement");
            }*/
        }
    ),
    "importfromfile": new Modal("Import from file",
        `
        Select your file here and then press the button below. It will load the save that is inside. <br /> <br />

        <input id="myFile" type="file">
        <br style='clear: both' /><br />

        <button class="shbookButton modalButton" onclick="importFromFile();">Import from this file</button>
        `,
        (m, tick) => {

        }
    ),
    "serverdisconnect": new Modal("Server Disconnect",
        `
        Could not connect to server. Likely causes: <br />
        <ul>
            <li>Server is temporarily down</li>
            <li>No internet connection</li>
            <li>Accessing via HTTP (not HTTPS)</li>
            <li>Not connected yet (right after opening the game)</li>
        </ul>
        <br />

        <span id="disconnectStatus"></span>
        
        `,
        (m, tick) => {
            if (isConnectedToServer()) {
                toggleModal("serverdisconnect", "close");
                return;
            }

            m.write("disconnectStatus", "Disconnected<br />" + renderServerReconnectText(time));
        }
    )
};

function createNewSaveFromModal() {
    let weAreReallyDoingThis = false;

    if (game.stats.hms > 0) {
        weAreReallyDoingThis = deleteGame();
    }
    else weAreReallyDoingThis = true;

    if (weAreReallyDoingThis) {
        toggleModal('welcomeback', 'close');
        toggleModal('welcomenewsave');
    }
}

function sendPasswordResetEmail() {
    let email = document.getElementById("cloudSave-email") != null ? document.getElementById("cloudSave-email").value.trim() : "";
    if (email == "") return;
    client_request_password_reset(email);

    if (document.getElementById("verifyCodeArea") != null) {
        document.getElementById("verifyCodeArea").style.display = "";
    }

    //if (document.getElementById('accountLoginStatus')) document.getElementById('accountLoginStatus').innerHTML = 
}

function copyCloudSave() {
    //navigator.clipboard.writeText(loadedCloudSave);
    //createNotification("Game exported to clipboard");

    exportGame("gimme", JSON.parse(loadedCloudSave));
    document.getElementById("cloudSaveStatus").innerHTML = "Copied save to clipboard";
}

function eyePassword(element) {
    let el = document.getElementById(element);
    if (el == undefined) return false;

    if (el.type == "password") el.type = "text";
    else el.type = "password";
    return true;
}