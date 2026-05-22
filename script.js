const board = document.getElementById("board");

const turnText =
document.getElementById("turnText");

const whiteCount =
document.getElementById("whiteCount");

const blackCount =
document.getElementById("blackCount");

const whiteCaptured =
document.getElementById("whiteCaptured");

const blackCaptured =
document.getElementById("blackCaptured");

/*
SOUNDS
*/

const moveSound = new Audio(
"https://actions.google.com/sounds/v1/cartoon/pop.ogg"
);

const captureSound = new Audio(
"https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"
);

const winSound = new Audio(
"https://actions.google.com/sounds/v1/crowds/large_crowd_cheer.ogg"
);

let currentPlayer = "white";

let selectedPiece = null;

let gameMode = "ai";

let gameBoard = [];

/*
MODE
*/

function setMode(mode){

    gameMode = mode;

    restartGame();

    if(mode==="ai"){

        alert("VS AI MODE");
    }

    else{

        alert("MULTIPLAYER MODE");
    }
}

/*
INITIALIZE
*/

function initializeBoard(){

    board.innerHTML = "";

    gameBoard = [];

    for(let row=0; row<8; row++){

        gameBoard[row] = [];

        for(let col=0; col<8; col++){

            const square =
            document.createElement("div");

            square.classList.add("square");

            if((row+col)%2===0){

                square.classList.add("light");
            }

            else{

                square.classList.add("dark");
            }

            square.dataset.row = row;

            square.dataset.col = col;

            let piece = null;

            if(
            row<3 &&
            (row+col)%2!==0
            ){

                piece =
                createPiece("black");

                gameBoard[row][col] = {

                    color:"black",
                    king:false
                };
            }

            else if(
            row>4 &&
            (row+col)%2!==0
            ){

                piece =
                createPiece("white");

                gameBoard[row][col] = {

                    color:"white",
                    king:false
                };
            }

            else{

                gameBoard[row][col]
                = null;
            }

            if(piece){

                square.appendChild(piece);
            }

            square.addEventListener(
            "click",
            handleMove
            );

            board.appendChild(square);
        }
    }

    updateCounts();
}

/*
CREATE PIECE
*/

function createPiece(color){

    const piece =
    document.createElement("div");

    piece.classList.add(
    "piece",
    color
    );

    return piece;
}

/*
HANDLE MOVE
*/

function handleMove(e){

    if(
    gameMode==="ai" &&
    currentPlayer==="black"
    ){
        return;
    }

    const square =
    e.currentTarget;

    const row =
    parseInt(square.dataset.row);

    const col =
    parseInt(square.dataset.col);

    if(!selectedPiece){

        const piece =
        gameBoard[row][col];

        if(
        piece &&
        piece.color===currentPlayer
        ){

            selectedPiece = {
                row,
                col
            };

            highlightPiece(row,col);
        }

        return;
    }

    movePiece(

        selectedPiece.row,
        selectedPiece.col,

        row,
        col
    );

    removeHighlight();

    selectedPiece = null;
}

/*
HIGHLIGHT
*/

function highlightPiece(row,col){

    removeHighlight();

    const squares =
    document.querySelectorAll(".square");

    squares.forEach(square=>{

        if(

            parseInt(square.dataset.row)
            === row &&

            parseInt(square.dataset.col)
            === col
        ){

            if(square.firstChild){

                square.firstChild
                .classList
                .add("selected");
            }
        }
    });
}

function removeHighlight(){

    document
    .querySelectorAll(".piece")
    .forEach(piece=>{

        piece.classList
        .remove("selected");
    });
}

/*
MOVE PIECE
*/

function movePiece(
fromRow,
fromCol,
toRow,
toCol
){

    if(
    gameBoard[toRow][toCol]
    !== null
    ){
        return;
    }

    const piece =
    gameBoard[fromRow][fromCol];

    if(!piece){
        return;
    }

    const color =
    piece.color;

    const isKing =
    piece.king;

    const enemy =
    color==="white"
    ? "black"
    : "white";

    const direction =
    color==="white"
    ? -1
    : 1;

    const rowDiff =
    toRow-fromRow;

    const colDiff =
    toCol-fromCol;

    let valid = false;

    let captured = false;

    /*
    NORMAL MOVE
    */

    if(isKing){

        if(
        Math.abs(rowDiff)===1 &&
        Math.abs(colDiff)===1
        ){

            valid = true;
        }
    }

    else{

        if(
        rowDiff===direction &&
        Math.abs(colDiff)===1
        ){

            valid = true;
        }
    }

    /*
    CAPTURE
    */

    if(isKing){

        if(
        Math.abs(rowDiff)===2 &&
        Math.abs(colDiff)===2
        ){

            const middleRow =
            (fromRow+toRow)/2;

            const middleCol =
            (fromCol+toCol)/2;

            const middlePiece =
            gameBoard[middleRow][middleCol];

            if(
            middlePiece &&
            middlePiece.color===enemy
            ){

                addCaptured(enemy);

                gameBoard[middleRow][middleCol]
                = null;

                valid = true;

                captured = true;
            }
        }
    }

    else{

        if(
        rowDiff===direction*2 &&
        Math.abs(colDiff)===2
        ){

            const middleRow =
            (fromRow+toRow)/2;

            const middleCol =
            (fromCol+toCol)/2;

            const middlePiece =
            gameBoard[middleRow][middleCol];

            if(
            middlePiece &&
            middlePiece.color===enemy
            ){

                addCaptured(enemy);

                gameBoard[middleRow][middleCol]
                = null;

                valid = true;

                captured = true;
            }
        }
    }

    if(!valid){
        return;
    }

    /*
    PLAY SOUND
    */

    if(captured){

        captureSound.play();
    }

    else{

        moveSound.play();
    }

    /*
    MOVE
    */

    gameBoard[toRow][toCol]
    = piece;

    gameBoard[fromRow][fromCol]
    = null;

    /*
    KING
    */

    if(
    color==="white" &&
    toRow===0
    ){

        piece.king = true;
    }

    if(
    color==="black" &&
    toRow===7
    ){

        piece.king = true;
    }

    renderBoard();

    updateCounts();

    checkWinner();

    currentPlayer =
    currentPlayer==="white"
    ? "black"
    : "white";

    turnText.innerText =
    currentPlayer.toUpperCase();

    /*
    AI
    */

    if(
    gameMode==="ai" &&
    currentPlayer==="black"
    ){

        setTimeout(()=>{

            aiMove();

        },600);
    }
}

/*
RENDER
*/

function renderBoard(){

    const squares =
    document.querySelectorAll(".square");

    squares.forEach(square=>{

        const row =
        parseInt(square.dataset.row);

        const col =
        parseInt(square.dataset.col);

        square.innerHTML = "";

        const pieceData =
        gameBoard[row][col];

        if(pieceData){

            const piece =
            createPiece(pieceData.color);

            if(pieceData.king){

                piece.classList.add("king");
            }

            square.appendChild(piece);
        }
    });
}

/*
AI
*/

function aiMove(){

    if(currentPlayer!=="black"){
        return;
    }

    let captureMoves = [];

    let normalMoves = [];

    for(let row=0; row<8; row++){

        for(let col=0; col<8; col++){

            const piece =
            gameBoard[row][col];

            if(
            piece &&
            piece.color==="black"
            ){

                const dirs =
                piece.king
                ? [1,-1]
                : [1];

                dirs.forEach(dir=>{

                    if(

                        row+dir>=0 &&
                        row+dir<8 &&

                        col-1>=0 &&

                        gameBoard[row+dir][col-1]
                        === null
                    ){

                        normalMoves.push([

                            row,
                            col,

                            row+dir,
                            col-1
                        ]);
                    }

                    if(

                        row+dir>=0 &&
                        row+dir<8 &&

                        col+1<8 &&

                        gameBoard[row+dir][col+1]
                        === null
                    ){

                        normalMoves.push([

                            row,
                            col,

                            row+dir,
                            col+1
                        ]);
                    }

                    if(

                        row+dir*2>=0 &&
                        row+dir*2<8 &&

                        col-2>=0
                    ){

                        const middle =
                        gameBoard[row+dir][col-1];

                        if(

                            middle &&
                            middle.color==="white" &&

                            gameBoard[row+dir*2][col-2]
                            === null
                        ){

                            captureMoves.push([

                                row,
                                col,

                                row+dir*2,
                                col-2
                            ]);
                        }
                    }

                    if(

                        row+dir*2>=0 &&
                        row+dir*2<8 &&

                        col+2<8
                    ){

                        const middle =
                        gameBoard[row+dir][col+1];

                        if(

                            middle &&
                            middle.color==="white" &&

                            gameBoard[row+dir*2][col+2]
                            === null
                        ){

                            captureMoves.push([

                                row,
                                col,

                                row+dir*2,
                                col+2
                            ]);
                        }
                    }
                });
            }
        }
    }

    let bestMove = null;

    if(captureMoves.length>0){

        bestMove =
        captureMoves[
        Math.floor(
        Math.random()*captureMoves.length
        )
        ];
    }

    else if(normalMoves.length>0){

        bestMove =
        normalMoves[
        Math.floor(
        Math.random()*normalMoves.length
        )
        ];
    }

    if(bestMove){

        movePiece(

            bestMove[0],
            bestMove[1],

            bestMove[2],
            bestMove[3]
        );
    }
}

/*
CAPTURED
*/

function addCaptured(color){

    const piece =
    document.createElement("div");

    piece.classList.add("small-piece");

    if(color==="white"){

        piece.classList.add("small-white");

        whiteCaptured.appendChild(piece);
    }

    else{

        piece.classList.add("small-black");

        blackCaptured.appendChild(piece);
    }
}

/*
COUNTS
*/

function updateCounts(){

    let white = 0;

    let black = 0;

    for(let row=0; row<8; row++){

        for(let col=0; col<8; col++){

            const piece =
            gameBoard[row][col];

            if(piece){

                if(piece.color==="white"){
                    white++;
                }

                if(piece.color==="black"){
                    black++;
                }
            }
        }
    }

    whiteCount.innerText =
    white + " Pieces";

    blackCount.innerText =
    black + " Pieces";
}

/*
WINNER
*/

function checkWinner(){

    let white = 0;

    let black = 0;

    for(let row=0; row<8; row++){

        for(let col=0; col<8; col++){

            const piece =
            gameBoard[row][col];

            if(piece){

                if(piece.color==="white"){
                    white++;
                }

                if(piece.color==="black"){
                    black++;
                }
            }
        }
    }

    if(white===0){

        showWinner("BLACK");
    }

    if(black===0){

        showWinner("WHITE");
    }
}

/*
WIN POPUP
*/

function showWinner(player){

    winSound.play();

    const popup =
    document.createElement("div");

    popup.style.position = "fixed";

    popup.style.top = "0";

    popup.style.left = "0";

    popup.style.width = "100%";

    popup.style.height = "100%";

    popup.style.background =
    "rgba(0,0,0,0.8)";

    popup.style.display = "flex";

    popup.style.flexDirection =
    "column";

    popup.style.justifyContent =
    "center";

    popup.style.alignItems =
    "center";

    popup.style.zIndex = "9999";

    popup.innerHTML = `

    <h1 style="
    color:gold;
    font-size:80px;
    text-shadow:0 0 30px yellow;
    ">
    🎉 ${player} WINS 🎉
    </h1>

    <div style="
    font-size:100px;
    animation:fire 1s infinite;
    ">
    🎆 🎇 ✨ 🎆
    </div>

    <button
    onclick="location.reload()"
    style="
    padding:20px 40px;
    font-size:25px;
    border:none;
    border-radius:15px;
    cursor:pointer;
    background:gold;
    ">
    PLAY AGAIN
    </button>
    `;

    document.body.appendChild(popup);
}

/*
RESTART
*/

function restartGame(){

    currentPlayer = "white";

    selectedPiece = null;

    turnText.innerText =
    "WHITE";

    whiteCaptured.innerHTML = "";

    blackCaptured.innerHTML = "";

    initializeBoard();
}

/*
START
*/

initializeBoard();