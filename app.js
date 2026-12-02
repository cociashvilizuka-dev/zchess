
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const chess = new Chess();

const board = document.getElementById("board");
const historyElement = document.getElementById("history");

const turnText = document.getElementById("turnText");
const statusElement = document.getElementById("status");

const whiteTurn = document.getElementById("whiteTurn");
const blackTurn = document.getElementById("blackTurn");

let selectedSquare = null;
let legalMoves = [];
let flipped = false;

const pieces = {
    wk: "♔",
    wq: "♕",
    wr: "♖",
    wb: "♗",
    wn: "♘",
    wp: "♙",

    bk: "♚",
    bq: "♛",
    br: "♜",
    bb: "♝",
    bn: "♞",
    bp: "♟"
};

function renderBoard() {
    board.innerHTML = "";

    const files = flipped
        ? ["h", "g", "f", "e", "d", "c", "b", "a"]
        : ["a", "b", "c", "d", "e", "f", "g", "h"];

    const ranks = flipped
        ? ["1", "2", "3", "4", "5", "6", "7", "8"]
        : ["8", "7", "6", "5", "4", "3", "2", "1"];

    const lastMove = chess.history({ verbose: true }).at(-1);

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {

            const file = files[col];
            const rank = ranks[row];
            const squareName = file + rank;

            const square = document.createElement("div");

            const isLight = (row + col) % 2 === 0;

            square.className = "square " +
                (isLight ? "light" : "dark");

            if (selectedSquare === squareName) {
                square.classList.add("selected");
            }

            if (lastMove &&
                (lastMove.from === squareName ||
                 lastMove.to === squareName)) {
                square.classList.add("last-move");
            }

            const piece = chess.get(squareName);

            if (piece) {
                const pieceElement = document.createElement("span");

                pieceElement.className =
                    "piece " +
                    (piece.color === "w"
                        ? "white-piece"
                        : "black-piece");

                pieceElement.textContent =
                    pieces[piece.color + piece.type];

                square.appendChild(pieceElement);
            }

            if (legalMoves.some(move => move.to === squareName)) {
                const isCapture = legalMoves.some(
                    move => move.to === squareName && move.captured
                );

                square.classList.add(
                    isCapture ? "capture" : "legal"
                );
            }

            if (squareName === "a8" || squareName === "h1" ||
                squareName === "a1" || squareName === "h8") {
                // Coordinates are shown separately below.
            }

            if (file === "a") {
                const coordinate = document.createElement("span");
                coordinate.className = "coordinates";
                coordinate.textContent = rank;
                square.appendChild(coordinate);
            }

            if (rank === (flipped ? "1" : "1")) {
                const coordinate = document.createElement("span");
                coordinate.className = "coordinates";
                coordinate.style.left = "auto";
                coordinate.style.right = "4px";
                coordinate.style.top = "auto";
                coordinate.style.bottom = "2px";
                coordinate.textContent = file;
                square.appendChild(coordinate);
            }

            if (piece && piece.type === "k" &&
                piece.color === chess.turn() &&
                chess.isCheck()) {
                square.classList.add("in-check");
            }

            square.addEventListener("click", () => {
                handleSquareClick(squareName);
            });

            board.appendChild(square);
        }
    }

    updateInfo();
    renderHistory();
}

function handleSquareClick(squareName) {

    if (chess.isGameOver()) return;

    const piece = chess.get(squareName);

    if (selectedSquare) {

        const move = legalMoves.find(
            item => item.to === squareName
        );

        if (move) {
            try {
                chess.move({
                    from: selectedSquare,
                    to: squareName,
                    promotion: "q"
                });

                selectedSquare = null;
                legalMoves = [];

                renderBoard();
                return;

            } catch (error) {
                console.log(error);
            }
        }
    }

    if (piece && piece.color === chess.turn()) {
        selectedSquare = squareName;

        legalMoves = chess.moves({
            square: squareName,
            verbose: true
        });

    } else {
        selectedSquare = null;
        legalMoves = [];
    }

    renderBoard();
}

function updateInfo() {

    const isWhiteTurn = chess.turn() === "w";

    turnText.textContent = isWhiteTurn
        ? "თეთრები"
        : "შავები";

    whiteTurn.textContent = isWhiteTurn ? "სვლა" : "";
    blackTurn.textContent = isWhiteTurn ? "" : "სვლა";

    if (chess.isCheckmate()) {
        statusElement.textContent =
            "შამათი! " +
            (isWhiteTurn ? "შავებმა მოიგეს" : "თეთრებმა მოიგეს");
    }

    else if (chess.isDraw()) {
        statusElement.textContent = "ფრე!";
    }

    else if (chess.isCheck()) {
        statusElement.textContent = "შამი!";
    }

    else {
        statusElement.textContent = "მიმდინარეობს";
    }
}

function renderHistory() {

    const moves = chess.history();

    historyElement.innerHTML = "";

    if (moves.length === 0) {
        historyElement.innerHTML =
            '<p class="empty-history">ჯერ სვლები არ შესრულებულა</p>';
        return;
    }

    for (let i = 0; i < moves.length; i += 2) {

        const row = document.createElement("div");
        row.className = "move-row";

        const number = document.createElement("span");
        number.textContent = (Math.floor(i / 2) + 1) + ".";

        const whiteMove = document.createElement("span");
        whiteMove.textContent = moves[i];

        const blackMove = document.createElement("span");
        blackMove.textContent = moves[i + 1] || "";

        row.append(number, whiteMove, blackMove);
        historyElement.appendChild(row);
    }

    historyElement.scrollTop = historyElement.scrollHeight;
}

function newGame() {
    chess.reset();

    selectedSquare = null;
    legalMoves = [];

    renderBoard();
}

function undoMove() {
    chess.undo();

    selectedSquare = null;
    legalMoves = [];

    renderBoard();
}

function flipBoard() {
    flipped = !flipped;
    renderBoard();
}

document.getElementById("newGameBtn")
    .addEventListener("click", newGame);

document.getElementById("newGameTop")
    .addEventListener("click", newGame);

document.getElementById("undoBtn")
    .addEventListener("click", undoMove);

document.getElementById("flipBtn")
    .addEventListener("click", flipBoard);

// Initial board
renderBoard();
