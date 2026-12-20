// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-analytics.js";
import { getDatabase, ref, get, push, remove, onValue, update, onDisconnect } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
  
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyALwServrhQRUQZ-ph0CMPU6C2v5gRJieA",
  authDomain: "guess-game-e5e79.firebaseapp.com",
  databaseURL: "https://guess-game-e5e79-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "guess-game-e5e79",
  storageBucket: "guess-game-e5e79.firebasestorage.app",
  messagingSenderId: "451983593354",
  appId: "1:451983593354:web:6afa3aedb44aff32ccc273",
  measurementId: "G-XVHJQ0ZR3M"
};
  
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getDatabase(app);

const gameRef = ref(db, 'game_session');
let newRoomRef = '', roomId = '', gameLink = '';

function onDisc() {
    // update(newRoomRef, {
    //     last: ""
    // });
    // deleteRoom(roomId);
    // sendRestart();
}

function createRoom() {
    newRoomRef = push(gameRef);
    roomId = newRoomRef.key;
    update(newRoomRef, {
        col: "none",
        groups: 0,
        last: "",
        cur: "",
        newRound: false,
        restart: false,
        score1: 1,
        score2: 1,
        score3: 1,
        score4: 1,
        team: "player-red",
        timer: false,
        curTime: 60,
        win: "none",
        status: "waiting"
    });

    onDisconnect(newRoomRef).remove().catch((err) => {
        console.error("שגיאה בהגדרת onDisconnect:", err);
    });

    localStorage.setItem("~lastRoomID", roomId);

    gameLink = `${window.location.origin}/gg/controller.html?room=${roomId}`; // http://127.0.0.1:5500/controller.html https://flyingtechguy.github.io/gg/controller.html ${window.location.pathname}
    // console.log("Controller Link: ", gameLink);
    // const cardsScreenLink = `${window.location.origin}/cards.html?room=${roomId}`;

    new QRCode(document.getElementById("qrCodeImgBox"), {
        text: gameLink,
        width: 256,
        height: 256
    });
    // document.getElementById("qrCodeUrl").innerHTML = gameLink;
    document.getElementById("qrCodeUrl").addEventListener("click", function() {
        jsMes();
        navigator.clipboard.writeText(gameLink);
    });
    
    new QRCode(document.getElementById("qrCodeImgBoxRe"), {
        text: gameLink,
        width: 256,
        height: 256
    });
    // document.getElementById("qrCodeUrl").innerHTML = gameLink;
    document.getElementById("qrCodeUrlRe").addEventListener("click", function() {
        jsMes();
        navigator.clipboard.writeText(gameLink);
    });
}

createRoom();

function startPlaying(gnum) {
    document.getElementById("startScreenCont").classList.add("hide");
    console.log(gnum);
    update(newRoomRef, {
        groups: gnum
    });
}

let groupNum = 0;
// window.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("startScreenBtn2").addEventListener("click", function() {
        groupNum = 2;
        startPlaying(groupNum);
        document.getElementById("player-orange").style.display = "none";
        document.getElementById("player-blue").style.display = "none";
    });
    document.getElementById("startScreenBtn3").addEventListener("click", function() {
        groupNum = 3;
        startPlaying(groupNum);
        document.getElementById("player-blue").style.display = "none";
    });
    document.getElementById("startScreenBtn4").addEventListener("click", function() {
        groupNum = 4;
        startPlaying(groupNum);
    });
// });

let jsMesBool = true;
function jsMes() {
    const jsMes = document.getElementById("snackbar-cs");
    if (jsMesBool == true) {
        jsMesBool = false;
        jsMes.classList.add("show");
        setTimeout(function(){ jsMes.classList.remove("show"); jsMesBool = true; }, 3000);
    }
}

async function deleteRoom(roomIdX) {
    if (!roomIdX) {
        console.error("שגיאה: ניסיון למחוק חדר אך ה-roomIdX ריק!");
        return;
    }
    const roomRef = ref(db, `game_session/${roomIdX}`);
    try {
        await remove(roomRef);
        console.log(`החדר ${roomIdX} נמחק בהצלחה מ-Firebase!`);
    } catch (error) {
        console.error("שגיאה במחיקת החדר:", error);
    }
}

// update(newRoomRef, {
//     score: 0,
//     team: "player-red",
//     last: ""
// });

let statusBool = true;
onValue(newRoomRef, (snapshot) => {
    const data = snapshot.val();

    if (data && data.status !== undefined && data.status === "Connected" && statusBool == true) {
        document.getElementById("qrCodeCont").classList.add("hide");
        document.getElementById("startScreenCont").classList.remove("hide");
        statusBool = false;
        // update(newRoomRef, {
        //     status: "waiting"
        // });
        console.log("if1");
    }
    
    else if (data && data.status !== undefined && data.status === "Disconnected" && statusBool == false) {
        // document.getElementById("qrCodeCont").classList.remove("hide");
        // document.getElementById("startScreenCont").classList.add("hide");
        // statusBool = true;
        document.getElementById("qrCodeContRe").classList.remove("hide");
        console.log("if2");
    }

    else if (data && data.status !== undefined && data.status === "Connected" && statusBool == false) {
        document.getElementById("qrCodeContRe").classList.add("hide");
        console.log("if3");
    }

    if (data && data.score1 !== undefined && data.score2 !== undefined && data.score3 !== undefined && data.score4 !== undefined && data.team !== undefined) {
        // console.log("הניקוד התעדכן ל:", data.score, "עבור הקבוצה:", data.team);
        switch (data.team) {
            case "player-red":
                // כאן אנחנו קוראים לפונקציה שכתבנו קודם כדי להזיז את החייל!
                // console.log("red");
                movePlayer(data.team, data.score1-1, 0); // Steps => 'player-red'
                break;
            case "player-green":
                // כאן אנחנו קוראים לפונקציה שכתבנו קודם כדי להזיז את החייל!
                // console.log("green");
                movePlayer(data.team, data.score2-1, 0); // Steps => 'player-red'
                break;
            case "player-orange":
                // כאן אנחנו קוראים לפונקציה שכתבנו קודם כדי להזיז את החייל!
                // console.log("orange");
                movePlayer(data.team, data.score3-1, 0); // Steps => 'player-red'
                break;
            case "player-blue":
                // כאן אנחנו קוראים לפונקציה שכתבנו קודם כדי להזיז את החייל!
                // console.log("blue");
                movePlayer(data.team, data.score4-1, 0); // Steps => 'player-red'
                break;
        }

    }
    
    if (data && data.win !== undefined && data.win !== "none" && data.col !== undefined && data.col !== "none") {
        document.getElementById("winningMessageColor").innerHTML = data.win;
        document.getElementById("winningMessageColor").style.color = data.col;
        document.getElementById("winningMessageCont").classList.add("show");
        update(newRoomRef, {
            win: "none",
            col: "none"
        });
    }

    if (data && data.last !== undefined && data.last !== "none") {
        document.getElementById("lastWordTxt").innerHTML = data.last;
    }
    
    if (data && data.timer !== undefined && data.timer === true) {
        // startTimer();
        // update(newRoomRef, {
        //     timer: false
        // });
    }
    
    if (data && data.newRound !== undefined && data.newRound === true) {
        // teamTime = 60;
        // document.getElementById("topTimerTxt").innerHTML = teamTime;
        // update(newRoomRef, {
        //     newRound: false
        // });
    }
    
    if (data && data.status !== undefined && data.status === "Disconnected") {
        // 
    }
});

// let teamTime = 60;
// let timer;
// function startTimer() {
//     timer = setInterval(function() {
//         teamTime-=1;
//         if (teamTime <= 0) {
//             teamTime = 0;
//             clearInterval(timer);
//         }
//         document.getElementById("topTimerTxt").innerHTML = teamTime.toString().padStart(2, '0');
//     }, 1000);
// }

let teamTime;
const timerRef = ref(db, `game_session/${roomId}/curTime`);
onValue(timerRef, (snapshot) => {
    const timerData = snapshot.val();
    console.log(timerData + " start");
    if (timerData !== undefined) {
        console.log(timerData);
        teamTime = timerData;
        document.getElementById("topTimerTxt").innerHTML = teamTime.toString().padStart(2, '0');
    }
});

function sendRestart() {
    update(newRoomRef, {
        restart: true
    });
}

document.getElementById("restartBtn").addEventListener("click", function() {
    if (confirm("האם ברצונכם להתחיל את המשחק מחדש? פעולה זאת תאתחל את ניקוד כל הקבוצות")) {
        update(newRoomRef, {
            last: ""
        });
        deleteRoom(roomId);
        sendRestart();
        window.location.reload();
    }
});

document.getElementById("winningMessageBtn").addEventListener("click", function() {
    window.location.reload();
    sendRestart();
});

const board = document.getElementById('boardStation');
const stations = [];
const rows = 6;       // מספר שורות
const cols = 8;       // מספר עמודות בכל שורה
const spacingX = 100; // מרחק אופקי בין עיגולים
const spacingY = 100; // מרחק אנכי בין שורות

// פונקציה ליצירת הלוח
function createBoard() {
    let count = 0;
    let top = 0, bottom = rows - 1;
    let left = 0, right = cols - 1;

    // אנחנו ממשיכים כל עוד לא סגרנו את כל הריבועים
    while (top <= bottom && left <= right) {

        // 1. הולכים שמאלה -> ימינה (על השורה העליונה)
        for (let i = left; i <= right; i++) {
            addStation(top, i, count++);
        }
        top++; // סיימנו את השורה העליונה, הגבול העליון יורד
      
        // 2. הולכים למעלה -> למטה (על העמודה הימנית)
        for (let i = top; i <= bottom; i++) {
            addStation(i, right, count++);
        }
        right--; // סיימנו את העמודה הימנית, הגבול הימני זז שמאלה
      
        // 3. הולכים מימין -> משמאל (על השורה התחתונה)
        if (top <= bottom) {
            for (let i = right; i >= left; i--) {
                addStation(bottom, i, count++);
            }
            bottom--; // סיימנו את התחתונה, הגבול התחתון עולה
        }
      
        // 4. הולכים מלמטה -> למעלה (על העמודה השמאלית)
        if (left <= right) {
            for (let i = bottom; i >= top; i--) {
                addStation(i, left, count++);
            }
            left++; // סיימנו את השמאלית, הגבול השמאלי זז ימינה
        }
    }
}

function addStation(row, col, index) {
    const station = document.createElement('div');
    station.className = 'station';
    if (index == 9 || index == 20 || index == 31 || index == 42) {
      station.className = "station stationInvert";
    }
    
    // מספר מ-1 עד 8
    station.innerHTML = `<span>${(index % 8) + 1}</span>`;
    
    // חישוב מיקום פיזי
    const xPos = col * spacingX + 40;
    const yPos = row * spacingY + 40;
    
    station.style.left = xPos + 'px';
    station.style.top = yPos + 'px';
    
    board.appendChild(station);
    stations.push({ x: xPos, y: yPos });
}

// פונקציה להזזת חייל לציון מסוים
function movePlayer(playerId, score) {
    const piece = document.getElementById(playerId);
    // אם הציון גבוה ממספר התחנות, נעצור בתחנה האחרונה
    if (score < 0) {score = 0}
    const targetIndex = Math.min(score, stations.length - 1);
    const targetPos = stations[targetIndex];

    // הזזה עם היסט קטן כדי שהחיילים לא יסתירו אחד את השני לגמרי
    // const offset = playerId === 'player-red' ? 0 : 10;
    let pieceX, pieceY;
    switch (playerId) {
      case 'player-red':
        pieceX = 22;
        pieceY = -22;
        break;
      case 'player-blue':
        pieceX = 22;
        pieceY = 22;
        break;
      case 'player-green':
        pieceX = -22;
        pieceY = -22;
        break;
      case 'player-orange':
        pieceX = -22;
        pieceY = 22;
        break;
    }
    // piece.style.left = (targetPos.x + 10 + offset) + 'px';
    // piece.style.top = (targetPos.y + 10 + offset) + 'px';
    piece.style.left = (targetPos.x + 16 + pieceX) + 'px';
    piece.style.top = (targetPos.y + 16 + pieceY) + 'px';
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function movePlayerSteps(playerId, score, curentScore) {
  for (let i = curentScore; i <= score; i++) {
    movePlayer(playerId, i);
    await sleep(1000);
  }
}

function drawPath() {
    const svg = document.getElementById('path-svg');
    let pathData = "M " + (stations[0].x + 30) + " " + (stations[0].y + 30); // נקודת התחלה (מרכז העיגול הראשון)

    for (let i = 1; i < stations.length; i++) {
        pathData += " L " + (stations[i].x + 30) + " " + (stations[i].y + 30); // קו לתחנה הבאה
    }
  
    const pathElement = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathElement.setAttribute("d", pathData);
    pathElement.setAttribute("id", "main-path");
    svg.appendChild(pathElement);
}

// קרא לפונקציה הזו מיד אחרי createBoard()
createBoard();
drawPath();

// אתחול הלוח
createBoard();

// הדמיה של תחילת המשחק (החיילים מתחילים בתחנה 0)
movePlayer('player-red', 0);
movePlayer('player-blue', 0);
movePlayer('player-green', 0);
movePlayer('player-orange', 0);

// setTimeout(function() {
//   movePlayerSteps("player-green", 24, 0);
// }, 2000);
// setTimeout(function() {
//   movePlayerSteps("player-orange", 8, 0);
// }, 3000);

/* כאן בהמשך תוסיף את הקוד של Firebase:
   onValue(gameRef, (snapshot) => {
       const data = snapshot.val();
       movePlayer('player-red', data.scoreA);
       movePlayer('player-blue', data.scoreB);
   });
*/